// Search, shown by doing it: the box types the way students really search (English, Hinglish, a whole question)
// until the reader types their own. It is a real search box: Enter opens /search with the words.
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, navigate } from '../../lib/nav';
import { Icon } from '../Icon';
import { useInView, useMotionOK } from './motion';
import { SEARCH_EXAMPLES } from './data';

const CHIPS = ['hawa ka diagram', 'distance-time graph', 'series circuit', 'parts of a flower'];
const KIND = ['a concept', 'a diagram', 'a graph', 'a chapter'];

export function SearchDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const motionOK = useMotionOK();
  const onScreen = useInView(ref, { threshold: 0.3 });
  const [q, setQ] = useState('');
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(motionOK ? '' : SEARCH_EXAMPLES[0]!);
  const [which, setWhich] = useState(0);
  const typing = motionOK && onScreen && !focused && !q;

  // type an example, hold it, rub it out, the next one; only while the box is on screen and nobody is typing
  useEffect(() => {
    if (!motionOK) { setShown(SEARCH_EXAMPLES[which % SEARCH_EXAMPLES.length]!); return; }
    if (!typing) return;
    const word = SEARCH_EXAMPLES[which % SEARCH_EXAMPLES.length]!;
    let i = 0, phase: 'type' | 'hold' | 'erase' = 'type', timer = 0;
    const tick = () => {
      if (phase === 'type') { i++; setShown(word.slice(0, i)); if (i >= word.length) { phase = 'hold'; timer = window.setTimeout(tick, 1600); return; } timer = window.setTimeout(tick, 70 + Math.random() * 60); }
      else if (phase === 'hold') { phase = 'erase'; timer = window.setTimeout(tick, 30); }
      else { i -= 2; setShown(word.slice(0, Math.max(0, i))); if (i <= 0) { setWhich((w) => w + 1); return; } timer = window.setTimeout(tick, 28); }
    };
    timer = window.setTimeout(tick, 400);
    return () => clearTimeout(timer);
  }, [typing, which, motionOK]);

  const go = (e: FormEvent) => { e.preventDefault(); const text = (q || shown).trim(); if (text) navigate(`/search?q=${encodeURIComponent(text)}`); };
  const hinglish = SEARCH_EXAMPLES[which % SEARCH_EXAMPLES.length]!.startsWith('hawa');
  return (
    <section className="hm-section hm-search" id="search" aria-labelledby="hm-search-title">
      <header className="hm-head">
        <span className="postit hm-kicker">Search</span>
        <h2 id="hm-search-title">Ask for it the way you say it<span className="marker-dot">.</span></h2>
        <p className="hm-head-line">One box finds {KIND.join(', ').replace(/, ([^,]*)$/, ' or $1')}. Type in English, Hindi or Hinglish.</p>
      </header>
      <div ref={ref} className="hm-search-card">
        <span className="tape" aria-hidden="true" />
        <form className="hm-search-form" role="search" onSubmit={go}>
          <Icon name="search" size={26} />
          <span className="hm-search-field">
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
              aria-label="Search a concept, a diagram, a graph or a chapter" enterKeyHint="search" />
            {!q && <span className="hm-search-ghost" aria-hidden="true">{shown}{typing && <span className="caret" />}</span>}
          </span>
          <button type="submit" className="primary hm-search-go">Search</button>
        </form>
        <p className={`hm-search-heard ${hinglish && shown.length > 6 ? 'is-on' : ''}`} aria-hidden="true">
          <Icon name="globe" size={18} /> Hinglish is fine: <b>hawa</b> means air, <b>ka</b> means of
        </p>
        <div className="hm-search-chips" role="group" aria-label="Searches to try">
          {CHIPS.map((c) => <Link key={c} to={`/search?q=${encodeURIComponent(c)}`} className="hm-q-chip">{c}</Link>)}
        </div>
        <Link to="/diagrams" className="hm-diagrams">
          <DiagramDoodle />
          <span><b>The diagrams gallery</b><span className="muted">Figures, graphs and charts from the books. Each one opens its lesson.</span></span>
          <Icon name="next" size={22} />
        </Link>
      </div>
    </section>
  );
}

/** Three small figures, drawn: a graph, a circuit and an arrow of wind. */
function DiagramDoodle() {
  return (
    <svg className="hm-diagram-doodle" viewBox="0 0 120 60" fill="none" aria-hidden="true">
      <path d="M6 54 V 8 M6 54 H 40" />
      <path className="hm-dd-line" pathLength={1} d="M8 50 C 16 44, 22 30, 38 14" />
      <path d="M50 16 h 24 v 30 h -24 z" />
      <path d="M58 16 v -5 M66 16 v -5" />
      <path className="hm-dd-line" pathLength={1} d="M84 22 C 92 14, 104 30, 114 20 M84 38 C 92 30, 104 46, 114 36" />
    </svg>
  );
}
