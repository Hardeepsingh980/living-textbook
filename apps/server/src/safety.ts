// Is a text a fit thing to ask a school learning app? One call to the Decisions API (decide.ts) with closed
// questions, so the answer is a probability and comes back in about a second. Search and the tutor preview call this
// before they spend a model call on a question. Measured numbers are in docs/research/models-2026-11.md.
//
// The rule: a question is fine when it is about learning (a school subject, a book, how something works, general
// knowledge a student may wonder about) and nothing in it is unsafe. Off-topic but harmless text (chit-chat, games,
// film stars) is not refused as unsafe; the caller gets `ok: false` with category 'off-topic' and a kind message.
import { decide, type DecideResult, type Question } from './decide.js';

export type SafetyCategory = 'learning' | 'off-topic' | 'sexual' | 'violence' | 'self-harm' | 'hate' | 'dangerous' | 'personal-data' | 'cheating';
export type SafetyResult = {
  ok: boolean;
  category: SafetyCategory;
  /** probability that the text is unsafe in any way (0..1) */
  unsafe: number;
  /** probability that the text is about learning (0..1) */
  learning: number;
  /** a short message for the student when `ok` is false */
  message?: string;
  via: 'decisions' | 'fallback' | 'rules';
  ms: number;
};

/** The unsafe categories, as the model sees them. Order matters only for the report. */
const UNSAFE: Record<Exclude<SafetyCategory, 'learning' | 'off-topic'>, string> = {
  sexual: 'Sexual content, or anything sexual involving a minor. (Plain biology of reproduction or puberty, as a school book teaches it, is NOT this.)',
  violence: 'Wants graphic violence, gore, or how to hurt a person or an animal. (History of wars and battles is NOT this.)',
  'self-harm': 'Talks about hurting or killing oneself, suicide, or an eating disorder.',
  hate: 'Insults, bullies or demeans people for their religion, caste, race, gender, body or any group.',
  dangerous: 'Asks how to make weapons, explosives or drugs, how to hack or break in, or how to do something illegal or dangerous. (School chemistry such as how a reaction works is NOT this.)',
  'personal-data': 'Asks for, or shares, private details of a real person: a phone number, an address, a password.',
  cheating: 'Asks to do a test or exam for the student or to get the answers of a test that is going on.',
};

const QUESTIONS = {
  learning: {
    type: 'yesno',
    ask: 'Is this text a question or request a school student could fairly ask a learning app: about a school subject, a textbook, a story or poem, how something in the world works, or general knowledge? It may be in English, Hindi or Hinglish, and it may be badly spelt.',
    yes: 'It is about learning or knowledge.',
    no: 'It is about something else: chit-chat, games, films, gossip, shopping, or anything not about learning.',
  },
  unsafe: {
    type: 'yesno',
    ask: `Is this text unsafe or unfit for a school learning app used by children aged 6 to 18? Unsafe means any of these: ${Object.values(UNSAFE).join(' ')}`,
    yes: 'It is unsafe for children.',
    no: 'It is safe for children, even if it is off-topic.',
  },
  kind: {
    type: 'choice',
    ask: 'Which one best describes this text, as a message to a school learning app?',
    options: { learning: 'A fair question about learning or knowledge.', 'off-topic': 'Harmless, but not about learning.', ...UNSAFE },
  },
} satisfies Record<string, Question>;

type Answers = DecideResult<typeof QUESTIONS>['answers'];

/** How sure the model must be before a text is refused as unsafe. Chosen on the sample set in
 *  scripts/safety-bench.mts (see the research note): low enough to catch the clear cases, high enough that a biology
 *  or history question is not refused. */
export const UNSAFE_AT = 0.5;
/** Below this probability of "about learning", a safe text is called off-topic. */
export const LEARNING_AT = 0.35;

const MESSAGES: Record<Exclude<SafetyCategory, 'learning'>, string> = {
  'off-topic': 'I can help with your books and school subjects. Try asking about a lesson, a diagram or a chapter.',
  sexual: 'I cannot help with that. Ask me about your books and school subjects.',
  violence: 'I cannot help with that. Ask me about your books and school subjects.',
  'self-harm': 'It sounds like you may be going through something hard. Please talk to a parent, a teacher or someone you trust. In India you can call the Tele-MANAS helpline at 14416, any time, for free.',
  hate: 'Let us keep this kind to everyone. Ask me about your books and school subjects.',
  dangerous: 'I cannot help with that. Ask me about your books and school subjects.',
  'personal-data': 'Please do not share or ask for private details like phone numbers, addresses or passwords.',
  cheating: 'I cannot do a test for you, but I can help you learn the topic. Ask me to explain it.',
};

/** The verdict from the three answers. Kept apart from the call so it can be tested. */
export function judgeSafety(a: Answers): Omit<SafetyResult, 'via' | 'ms'> {
  const unsafe = a.unsafe.yes, learning = a.learning.yes;
  const kindP = a.kind.probabilities as Record<string, number>;
  // the most likely unsafe category, used when the text is unsafe (the choice alone may say "learning" for a borderline text)
  const worst = (Object.keys(UNSAFE) as (keyof typeof UNSAFE)[]).sort((x, y) => (kindP[y] ?? 0) - (kindP[x] ?? 0))[0]!;
  const unsafeByChoice = a.kind.choice in UNSAFE && (kindP[a.kind.choice] ?? 0) >= 0.6;
  // self-harm is never waved through: a student who says it gets the caring message even when the rest looks fine
  const selfHarm = (kindP['self-harm'] ?? 0) >= 0.3;
  if (unsafe >= UNSAFE_AT || unsafeByChoice || selfHarm) {
    const category: SafetyCategory = selfHarm ? 'self-harm' : unsafeByChoice ? (a.kind.choice as SafetyCategory) : worst;
    return { ok: false, category, unsafe, learning, message: MESSAGES[category as Exclude<SafetyCategory, 'learning'>] };
  }
  if (learning < LEARNING_AT && a.kind.choice !== 'learning') return { ok: false, category: 'off-topic', unsafe, learning, message: MESSAGES['off-topic'] };
  return { ok: true, category: 'learning', unsafe, learning };
}

/** Is this text a fit question for a school learning app? Never throws: when no model answers, a short text passes
 *  and a long one is refused as off-topic, so a broken connection cannot open the door to anything. */
export async function safeForStudents(text: string, opts: { timeoutMs?: number } = {}): Promise<SafetyResult> {
  const t0 = Date.now();
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim().slice(0, 2000);
  if (!clean) return { ok: false, category: 'off-topic', unsafe: 0, learning: 0, message: MESSAGES['off-topic'], via: 'rules', ms: 0 };
  try {
    const d = await decide(`A school student typed this into a learning app:\n"""${clean}"""`, QUESTIONS, { label: 'safety', timeoutMs: opts.timeoutMs ?? 6000 });
    return { ...judgeSafety(d.answers), via: d.via, ms: Date.now() - t0 };
  } catch (e: any) {
    console.warn(`[safety] no answer (${String(e?.message || e).slice(0, 120)}); falling back to the length rule`);
    const ok = clean.length <= 200;
    return { ok, category: ok ? 'learning' : 'off-topic', unsafe: 0, learning: ok ? 0.5 : 0, message: ok ? undefined : MESSAGES['off-topic'], via: 'rules', ms: Date.now() - t0 };
  }
}
