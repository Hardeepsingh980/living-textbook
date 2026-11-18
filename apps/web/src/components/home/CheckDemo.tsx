// Step four of the journey: the quiz as a reader meets it, marked the way a teacher marks a page. When it comes into
// view, a cross goes through the first wrong pick, a ring and a tick find the right answer, then the score drops in.
// The question is a real one from the pendulum page's quiz.
import { useRef } from 'react';
import { Icon } from '../Icon';
import { MarkerRing, Tick, Cross } from './Doodles';
import { useInView } from './motion';

const OPTIONS = ['The bob', 'The timer', 'The stand', 'The thread'];
const RIGHT = 0, PICKED = 1;
const WEEK = [2, 0, 5, 8, 3, 0, 6];

export function CheckDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, threshold: 0.4 });
  return (
    <div ref={ref} className={`hm-card hm-check ${seen ? 'is-in' : ''}`}>
      <span className="tack" aria-hidden="true" />
      <p className="hm-check-head"><span className="postit">Quiz</span><span className="muted">Question 2 of 4</span></p>
      <h4 className="hm-check-q">What is the small metal ball of a simple pendulum called?</h4>
      <ul className="hm-check-options" aria-label="Answers. The bob is right; the timer was picked first and is wrong.">
        {OPTIONS.map((o, k) => (
          <li key={o} className={`hm-opt ${k === RIGHT ? 'is-right' : ''} ${k === PICKED ? 'is-wrong' : ''}`}>
            <span className="hm-opt-letter" aria-hidden="true">{'ABCD'[k]}</span>
            <span className="hm-opt-word">{o}{k === RIGHT && <MarkerRing />}</span>
            {k === RIGHT && <><Tick className="hm-opt-mark" /><span className="hm-sr"> (right)</span></>}
            {k === PICKED && <><Cross className="hm-opt-mark" /><span className="hm-sr"> (wrong)</span></>}
          </li>
        ))}
      </ul>
      <p className="hm-check-why"><b>Not quite.</b> The bob is the small metal ball at the end of the thread. <span className="hm-check-explain"><Icon name="mic" size={16} /> Explain it</span></p>
      <div className="hm-check-foot">
        <span className="postit hm-check-score">3 of 4 right</span>
        <span className="hm-week" aria-label="Pages learned each day this week">
          {WEEK.map((b, k) => <i key={k} className={b === 0 ? 'zero' : k === WEEK.length - 1 ? 'today' : ''} style={{ '--h': Math.max(0.12, b / 8) } as React.CSSProperties} />)}
        </span>
      </div>
    </div>
  );
}
