import { describe, it, expect } from 'vitest';
import { DESK, deskFor, deskMeta, loadDeskBuild } from './catalog';

describe('the desk models', () => {
  it('there are at least ten, each with its own id', () => {
    expect(DESK.length).toBeGreaterThanOrEqual(10);
    expect(new Set(DESK.map((m) => m.id)).size).toBe(DESK.length);
  });

  it.each(DESK.map((m) => [m.id, m] as const))('%s says what it is in a way the page can show', (_id, m) => {
    expect(m.id).toMatch(/^[a-z0-9-]{2,40}$/);
    expect(m.title.length).toBeGreaterThan(3);
    expect(m.title.length).toBeLessThanOrEqual(40);
    expect(m.blurb.length).toBeGreaterThan(20);
    expect(m.blurb.length).toBeLessThanOrEqual(220);
    expect(m.size).toBeGreaterThanOrEqual(0.25);
    expect(m.size).toBeLessThanOrEqual(0.6);
    expect(m.loopSeconds).toBeGreaterThan(1);
    expect(m.loopSeconds).toBeLessThanOrEqual(40);
    expect(m.steps.length).toBeGreaterThanOrEqual(4);
    expect(m.steps.length).toBeLessThanOrEqual(6);
    expect(new Set(m.steps.map((s) => s.id)).size).toBe(m.steps.length);
    for (const s of m.steps) {
      expect(s.title.length, s.id).toBeGreaterThan(1);
      expect(s.title.length, s.id).toBeLessThanOrEqual(32);
      expect(s.say.length, s.id).toBeGreaterThan(20);
      expect(s.say.length, s.id).toBeLessThanOrEqual(200); // it must fit the card on a phone and be read in a breath
    }
    if (m.posterStep !== undefined) expect(m.posterStep).toBeLessThan(m.steps.length);
    for (const c of m.controls ?? []) {
      expect(c.min).toBeLessThan(c.max);
      expect(c.init).toBeGreaterThanOrEqual(c.min);
      expect(c.init).toBeLessThanOrEqual(c.max);
      expect(c.step).toBeGreaterThan(0);
    }
    expect((m.controls ?? []).length).toBeLessThanOrEqual(2);
    if (m.source?.url) expect(m.source.url).toMatch(/^\/(diagrams|books|search)\b/);
    if (m.source?.figureId) expect(m.source.figureId).toMatch(/^[a-z0-9-]+-\d{2}-\d{3}-f\d+$/);
  });

  it('a library figure finds its model, and so does another figure of the same page', () => {
    const withFigure = DESK.find((m) => m.source?.figureId);
    if (!withFigure) return;
    const fid = withFigure.source!.figureId!;
    expect(deskFor(fid)?.id).toBe(withFigure.id);
    expect(deskFor('no-such-figure', fid.replace(/-f\d+$/, ''))?.id).toBe(withFigure.id);
    expect(deskFor('aaaa1-01-001-f1', 'aaaa1-01-001')).toBeUndefined();
    expect(deskFor(undefined)).toBeUndefined();
  });

  it('knows a model by its id and has nothing for an unknown one', async () => {
    expect(deskMeta('seasons')?.title).toBe('Why we have seasons');
    expect(deskMeta('nope')).toBeUndefined();
    expect(await loadDeskBuild('nope')).toBeUndefined();
  });
});
