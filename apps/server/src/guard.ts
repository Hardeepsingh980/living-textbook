// The child-safe check on a reader's own words, in one place. Every route where a reader's words reach a model or the
// search asks `guardWords` first: the homepage "ask the page" preview, a question typed to the tutor, the search box.
//
// The real check (safety.ts, `safeForStudents`, built on the Decisions API) is being written by another part of the
// team. Until it lands, the check passes everything; when it lands, `setGuard` (or the import below) is the only change.
// The check never blocks a normal request when it fails or is slow: it "fails open", and the failure is logged.

export type GuardPlace = 'ask' | 'tutor' | 'search';
export type GuardVerdict =
  | { ok: true; via: 'pass' | 'check' | 'timeout' | 'error' }
  | { ok: false; reason: 'unsafe' | 'off-topic'; message: string };
export type GuardCheck = (text: string, place: GuardPlace) => Promise<{ ok: boolean; reason?: 'unsafe' | 'off-topic' }>;

/** What the reader reads when a question is not answered. Kind, short, and with something they can do instead. */
export const GUARD_MESSAGES: Record<GuardPlace, Record<'unsafe' | 'off-topic', string>> = {
  ask: {
    unsafe: 'I can only talk about this page, and that question is not one I can answer here. Try asking what the page shows.',
    'off-topic': 'That question is not about this page. Try asking about what you see on it.',
  },
  tutor: {
    unsafe: 'I cannot answer that one. Let us keep to the page. What would you like to know about it?',
    'off-topic': 'That is not about this page. Ask me something about what is on it.',
  },
  search: {
    unsafe: 'We cannot search for that here. Try the name of a lesson, a chapter or a diagram from your books.',
    'off-topic': 'This search only finds things in school books. Try the name of a lesson, a chapter or a diagram.',
  },
};

// No check yet: everything passes. Replace with the real one through setGuard (see the note at the top).
let check: GuardCheck | null = null;

/** Plug in the real check (and, in tests, a fake one). `null` goes back to passing everything. */
export function setGuard(fn: GuardCheck | null) { check = fn; }
export const guardActive = () => check !== null;

/** Is this reader's text fine to send on? Resolves within `timeoutMs`; a slow or failing check lets the text through. */
export async function guardWords(text: string, place: GuardPlace, timeoutMs = 1500): Promise<GuardVerdict> {
  const words = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!check || words.length < 2) return { ok: true, via: 'pass' };
  let timer: NodeJS.Timeout | undefined;
  try {
    const r = await Promise.race([
      check(words.slice(0, 500), place),
      new Promise<'timeout'>((res) => { timer = setTimeout(() => res('timeout'), timeoutMs); }),
    ]);
    if (r === 'timeout') { console.warn(`[guard] ${place} check took longer than ${timeoutMs} ms; let through`); return { ok: true, via: 'timeout' }; }
    if (r.ok) return { ok: true, via: 'check' };
    const reason = r.reason === 'off-topic' ? 'off-topic' : 'unsafe';
    console.log(`[guard] ${place}: held back (${reason})`); // never the words themselves
    return { ok: false, reason, message: GUARD_MESSAGES[place][reason] };
  } catch (e: any) {
    console.warn(`[guard] ${place} check failed; let through:`, String(e?.message || e).slice(0, 120));
    return { ok: true, via: 'error' };
  } finally { if (timer) clearTimeout(timer); }
}
