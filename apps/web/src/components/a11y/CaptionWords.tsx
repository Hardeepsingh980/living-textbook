// Caption text with the word being spoken lit up (when the reader asked for it). The time of each word is estimated
// from the sound (audio/words.ts): `clock` says how far the speech has played. Hindi text is marked as Hindi so a
// screen reader reads it in a Hindi voice.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useA11y } from '../../lib/a11y';
import { timeWords, wordAtStream } from '../../audio/words';

export type SpeechClock = () => { played: number; total: number; done: boolean } | null;
const HINDI = /[ऀ-ॿ]/;
export const langOf = (text: string) => (HINDI.test(text) ? 'hi' : undefined);

export function CaptionWords({ text, clock, demo = false }: { text: string; clock?: SpeechClock | null; demo?: boolean }) {
  const on = useA11y((s) => s.profile.wordHighlight);
  const ruler = useA11y((s) => s.profile.readingRuler);
  const words = useMemo(() => timeWords(text), [text]);
  const [idx, setIdx] = useState(-1);
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!on || (!clock && !demo)) { setIdx(-1); return; }
    let raf = 0, last = -2;
    const t0 = performance.now(), demoSec = Math.max(2, words.length * 0.38);
    const tick = () => {
      const c = demo ? { played: ((performance.now() - t0) / 1000) % (demoSec + 1.2), total: demoSec, done: true } : clock!();
      const i = c ? wordAtStream(words, c.played, c.total, c.done) : -1;
      const shown = c && c.done && c.played > c.total + 0.8 ? -1 : i; // the speech is over: no word stays lit
      if (shown !== last) {
        last = shown; setIdx(shown);
        if (ruler && shown >= 0) {
          const el = box.current?.querySelector<HTMLElement>(`[data-w="${shown}"]`);
          const r = el?.getBoundingClientRect();
          if (r) dispatchEvent(new CustomEvent('lt:spoken', { detail: { y: r.top + r.height / 2 } }));
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [on, clock, demo, words, ruler]);
  const lang = langOf(text);
  if (!on) return <span lang={lang}>{text}</span>;
  return (
    <span ref={box} lang={lang}>
      {words.map((w, i) => (
        <span key={i}>
          <span data-w={i} className={`cap-word ${i === idx ? 'now' : idx >= 0 && i < idx ? 'spoken' : idx >= 0 ? 'ahead' : ''}`}>{w.text}</span>{i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </span>
  );
}
