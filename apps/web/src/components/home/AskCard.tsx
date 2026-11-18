// Step three of the journey: ask the sample page something. The quick model answers from the page's own text
// (POST /api/showcase/ask); the tutor with a voice is one tap away, in the lesson itself. The card opens with one
// real exchange already on it, so a visitor sees what an answer looks like before asking anything.
import { useEffect, useRef, useState } from 'react';
import { Icon } from '../Icon';
import { GeminiSpark } from '../GeminiSpark';
import { Link } from '../../lib/nav';
import { useInView, useMotionOK } from './motion';
import type { Sample } from './data';

const QUESTIONS = ['What is one oscillation?', 'How is the time period measured?', 'Where is the mean position?'];
// what the tutor answered to the first question about the pendulum page (kept word for word)
const FIRST = {
  page: '9aee2e9b-606b-4086-bb15-1f872b687149',
  question: 'What is one oscillation?',
  answer: 'One oscillation is completed when the bob moves from its mean position to one extreme, then to the other, and back to the mean position. It can also be measured as moving from one extreme position to the other and back again.',
};

export function AskCard({ sample }: { sample: Sample }) {
  const ref = useRef<HTMLDivElement>(null);
  const motionOK = useMotionOK();
  const seen = useInView(ref, { once: true, threshold: 0.35 });
  const seeded = sample.id === FIRST.page;
  const [text, setText] = useState('');
  const [asked, setAsked] = useState(seeded ? FIRST.question : '');
  const [answer, setAnswer] = useState(seeded ? FIRST.answer : '');
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // the answer writes itself out once the card is on screen; with motion off it is simply there
  useEffect(() => {
    if (!answer) { setTyped(''); return; }
    if (!motionOK) { setTyped(answer); return; }
    if (!seen) { setTyped(''); return; }
    let i = 0; setTyped('');
    const t = window.setInterval(() => { i += 2; setTyped(answer.slice(0, i)); if (i >= answer.length) clearInterval(t); }, 28);
    return () => clearInterval(t);
  }, [answer, seen, motionOK]);

  async function ask(q: string) {
    const question = q.trim(); if (!question || busy) return;
    setBusy(true); setError(''); setAnswer(''); setAsked(question); setText('');
    try {
      const r = await fetch('/api/showcase/ask', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: sample.id, question }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'The tutor is busy. Try again in a moment.');
      setAnswer(String(j.answer || ''));
    } catch (e: any) { setError(String(e?.message || e)); }
    finally { setBusy(false); }
  }
  const writing = !!answer && typed.length < answer.length;
  const state = busy ? 'thinking' : writing ? 'speaking' : 'idle';
  return (
    <div ref={ref} className="hm-card hm-ask">
      <span className="tape" aria-hidden="true" />
      <p className="hm-ask-head"><GeminiSpark state={state} size={26} /><b>Ask the page</b><span className="muted">Sample page: {sample.title}</span></p>
      {/* a screen reader hears the whole answer once (the hidden copy), not the letters as they are written */}
      <div className={`hm-ask-talk ${asked ? 'has-talk' : ''}`} aria-live="polite">
        {!asked && <p className="hm-ask-hint muted">The tutor answers here, using only the page.</p>}
        {asked && <p className="hm-bubble you"><span className="hm-sr">You asked: </span>{asked}</p>}
        {busy && <p className="hm-bubble tutor wait"><span className="hm-sr">The tutor is </span>thinking</p>}
        {error && <p className="hm-bubble tutor error">{error}</p>}
        {answer && !busy && (
          <p className="hm-bubble tutor">
            <span className="hm-sr">The tutor answered: {answer}</span>
            {/* the full answer holds the bubble's size from the start, so nothing moves while it is written */}
            <span className="hm-typed" aria-hidden="true">
              <span className="hm-typed-room">{answer}</span>
              <span className="hm-typed-ink">{typed}{writing && <span className="caret" />}</span>
            </span>
          </p>
        )}
      </div>
      <div className="hm-ask-chips" role="group" aria-label="Questions to try">
        {QUESTIONS.map((q) => <button key={q} type="button" className="hm-q-chip" onClick={() => ask(q)} disabled={busy}>{q}</button>)}
      </div>
      <form className="hm-ask-form" onSubmit={(e) => { e.preventDefault(); void ask(text); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Or type your own question" maxLength={200} aria-label="Your question about this page" enterKeyHint="send" />
        <button className="round" type="submit" aria-label="Ask" disabled={busy || !text.trim()}><Icon name="send" /></button>
      </form>
      <Link to={`/x/${sample.id}`} className="primary hm-ask-open"><Icon name="mic" size={22} /> Talk to the tutor</Link>
      <p className="fineprint muted">Here you type. In the lesson you speak, and the tutor answers in a voice.</p>
    </div>
  );
}
