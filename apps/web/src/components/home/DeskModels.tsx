// "On your desk": ideas from the books as 3D models that stand on a real desk and move. The tiles are real models on
// the site; a tap opens one.
import type { CSSProperties } from 'react';
import { Icon } from '../Icon';
import { DESK, deskPoster } from '../../desk/catalog';

export function DeskModels() {
  const shown = DESK.slice(0, 5);
  if (!shown.length) return null;
  return (
    <section className="hm-section hm-stories" id="on-your-desk" aria-labelledby="hm-desk-title">
      <header className="hm-head">
        <span className="postit hm-kicker">New: in 3D</span>
        <h2 id="hm-desk-title">Put an idea on your desk<span className="marker-dot">.</span></h2>
        <p className="hm-head-line">Some ideas need all three dimensions. Open a model, point your phone at your desk or the floor, and tap: the Earth goes round the Sun in front of you, and you can walk around it.</p>
      </header>
      <ul className="hm-story-row">
        {shown.map((m, i) => (
          <li key={m.id} style={{ '--rot': `${((i % 3) - 1) * 1.2}deg`, '--i': i } as CSSProperties}>
            <a className="hm-story" href={`/ar/${m.id}`}>
              <span className="hm-story-pic">
                <img src={deskPoster(m.id)} alt="" loading="lazy" decoding="async" width={320} height={240} />
                <span className="hm-story-play" aria-hidden="true"><Icon name="shapes" size={22} /></span>
              </span>
              <b>{m.title}</b>
              <span className="muted">{m.subject}, {m.level}</span>
            </a>
          </li>
        ))}
      </ul>
      <p><a className="link" href="/ar">See all the models</a></p>
    </section>
  );
}
