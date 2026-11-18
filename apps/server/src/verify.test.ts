import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

process.env.GEMINI_API_KEY = 'test-key-not-real';
delete process.env.SPEND_LEDGER;
const { gradeItems, gradeLesson, gradeChecks, doubtedUnits, statusOf, GRADE_AT } = await import('./verify.js');

// a small scene: enough of the shape for the grading helpers (the runtime is not needed: labels have no templates)
const scene: any = {
  vars: [], derived: [],
  elements: [
    { id: 'lbl1', type: 'label', text: 'Current I = 3 A' },
    { id: 'arrow', type: 'arrow' },
    { id: 'b1', type: 'bubble', text: 'Caw!' },
    { id: 'dot', type: 'label', text: '•' },
  ],
  steps: [
    { id: 's1', narration: 'The battery gives 12 V. The resistor is 4 ohms!', say: [{ speaker: 'crow', text: 'Look at me.' }] },
    { id: 's2', narration: '' },
  ],
  audio: { lines: [{ id: 'l1', speaker: 'fox', text: 'What a lovely voice.' }], speakers: {} },
};

let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => { fetchMock = vi.fn(); vi.stubGlobal('fetch', fetchMock); });
afterEach(() => vi.unstubAllGlobals());

describe('gradeItems', () => {
  it('splits narration into sentences and keeps every label, bubble and line that says something', () => {
    const items = gradeItems(scene);
    expect(items.map((i) => [i.unit, i.kind, i.text])).toEqual([
      ['step:s1', 'narration', 'The battery gives 12 V.'],
      ['step:s1', 'narration', 'The resistor is 4 ohms!'],
      ['el:lbl1', 'label', 'Current I = 3 A'],
      ['el:b1', 'label', 'Caw!'],
      ['line:l1', 'line', 'fox: What a lovely voice.'],
      ['step:s1', 'line', 'crow: Look at me.'],
    ]);
    // keys are valid question ids for the Decisions API, and unique
    for (const i of items) expect(i.key).toMatch(/^[A-Za-z0-9_-]{1,64}$/);
    expect(new Set(items.map((i) => i.key)).size).toBe(items.length);
  });
});

describe('gradeLesson', () => {
  it('asks one question per item in one call, with the page, and keeps each probability', async () => {
    const items = gradeItems(scene);
    fetchMock.mockImplementation(async (_u: string, init: any) => {
      const body = JSON.parse(init.body);
      expect(body.input[0]).toMatchObject({ type: 'text' });
      expect(body.input[0].text).toContain('Ohm');
      expect(Object.keys(body.questions)).toEqual(items.map((i) => i.key));
      // the second sentence is the doubtful one
      return new Response(JSON.stringify({ answers: Object.fromEntries(items.map((it, i) => [it.key, { noul: i === 1 ? 0.08 : 0.9, confidence: 0.9 }])), usage: { total_input_tokens: 900 } }));
    });
    const g = await gradeLesson(scene, { text: "Ohm's law. 12 V across 4 ohms." });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(g.grades).toHaveLength(items.length);
    expect(g.grades[1]!.supported).toBeCloseTo(0.08);
    const doubted = doubtedUnits(g.grades, GRADE_AT);
    expect([...doubted.keys()]).toEqual(['step:s1']);
    expect(doubted.get('step:s1')!.item.text).toBe('The resistor is 4 ohms!');
    const checks = gradeChecks(g.grades, GRADE_AT);
    expect(checks.filter((c) => !c.pass)).toHaveLength(1);
    expect(checks.every((c) => typeof c.confidence === 'number' && c.method === 'faithfulness')).toBe(true);
    expect(statusOf(checks)).toBe('failed');
    expect(statusOf(checks.filter((c) => c.pass))).toBe('faithful');
  });
  it('needs a page', async () => {
    await expect(gradeLesson(scene, {})).rejects.toThrow(/no page/);
  });
});
