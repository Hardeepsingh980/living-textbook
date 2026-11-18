// For teachers and schools: a film of a whole chapter to show the class, a short video from one page, each
// student's progress, and Living Textbook inside the school's own app. In teacher mode this comes right after the
// hero; for students it sits lower and says the same things in fewer words.
import { useRef } from 'react';
import { Link } from '../../lib/nav';
import { Icon } from '../Icon';
import { GeminiSpark } from '../GeminiSpark';
import { LoopClip, SoundClip } from './Clips';
import { useInView } from './motion';
import type { Audience } from './data';

export function Teachers({ audience }: { audience: Audience }) {
  const lead = audience === 'teacher';
  return (
    <section className={`hm-section hm-teachers ${lead ? 'is-lead' : ''}`} id="teachers" aria-labelledby="hm-teachers-title">
      <header className="hm-head">
        <span className="postit hm-kicker is-pen">For teachers and schools</span>
        <h2 id="hm-teachers-title">{lead ? 'Teach the chapter with a film' : 'Teachers make a film of the chapter'}<span className="marker-dot">.</span></h2>
        <p className="hm-head-line">Give it a chapter. It makes a film that teaches each part beside its key ideas, with a voice. Show it to the class, then let students explore the pages themselves.</p>
      </header>

      <div className="hm-teach-grid">
        <figure className="hm-card hm-board">
          <span className="tape" aria-hidden="true" />
          <div className="hm-board-screen">
            <LoopClip src="/home/chapter.mp4" poster="/home/chapter.jpg" label="A chapter film: a title card, then each part's lesson beside its key ideas" className="hm-board-clip" />
          </div>
          <figcaption>
            <span className="postit">A class film from a chapter</span>
            <Link to="/app/new/chapter" className="primary"><Icon name="film" size={22} /> Make a class film</Link>
          </figcaption>
        </figure>

        <figure className="hm-card hm-reel">
          <span className="tack" aria-hidden="true" />
          <SoundClip src="/home/reel.mp4#t=1.2" poster="/home/reel.jpg" label="A thirty-second video of the pendulum page, explained by the tutor" />
          <figcaption>
            <span className="postit">One page, a 30 second video</span>
            <Link to="/app/new/short" className="secondary"><Icon name="film" size={20} /> Make a short video</Link>
          </figcaption>
        </figure>

        <Progress />

        <div className="hm-card hm-embed">
          <span className="tape" aria-hidden="true" />
          <h3><Icon name="code" size={24} /> In your school's own app</h3>
          <p>Your school's app or website can show living pages inside its own screens. Students stay where they already are.</p>
          <Link to="/developers" className="link">How to add it <Icon name="next" size={18} /></Link>
        </div>
      </div>
    </section>
  );
}

/** One student's progress page, small: tiles, two weeks of bars that grow when they arrive, and a suggestion. */
function Progress() {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, threshold: 0.4 });
  const bars = [2, 0, 5, 8, 3, 0, 6, 9, 4, 7, 0, 5, 10, 6];
  return (
    <div ref={ref} className={`hm-card hm-progress ${seen ? 'is-in' : ''}`}>
      <span className="tack" aria-hidden="true" />
      <h3><Icon name="chart" size={24} /> Each student's progress</h3>
      <div className="hm-tiles"><div><b>12</b>pages</div><div><b>47</b>minutes</div><div><b>83%</b>quiz answers right</div><div className="hot"><b>4</b>days in a row</div></div>
      <div className="hm-bars" role="img" aria-label="Pages learned each day for two weeks">
        {bars.map((b, k) => <i key={k} className={`${b === 0 ? 'zero' : ''} ${k === bars.length - 1 ? 'today' : ''}`} style={{ '--h': Math.max(0.06, b / 10), '--i': k } as React.CSSProperties} />)}
      </div>
      <p className="hm-suggest"><GeminiSpark size={18} /> Look at Ohm's law again. Ask the tutor what happens if the resistance doubles.</p>
    </div>
  );
}
