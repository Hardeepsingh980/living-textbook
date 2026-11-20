// Stories become films: the pages of a story book, photographed, play as a short film in the book's own pictures.
// The tiles are real films on the site; a tap opens one.
import type { CSSProperties } from 'react';
import { Icon } from '../Icon';
import type { StoryItem } from './data';

export function Stories({ stories }: { stories: StoryItem[] }) {
  if (!stories.length) return null;
  return (
    <section className="hm-section hm-stories" id="stories" aria-labelledby="hm-stories-title">
      <header className="hm-head reveal">
        <span className="postit hm-kicker">Stories</span>
        <h2 id="hm-stories-title">Story pages become films<span className="marker-dot">.</span></h2>
        <p className="hm-head-line">Photograph the pages of a story. The book's own pictures start to move, each character speaks in their own voice, and you choose what happens next.</p>
      </header>
      <ul className="hm-story-row">
        {stories.map((s, i) => (
          <li key={s.id} style={{ '--rot': `${((i % 3) - 1) * 1.2}deg`, '--i': i } as CSSProperties}>
            <a className="hm-story" href={`/story/${s.id}`}>
              <span className="hm-story-pic">
                {s.poster && <img src={s.poster} alt="" loading="lazy" decoding="async" width={320} height={180} />}
                <span className="hm-story-play" aria-hidden="true"><Icon name="play" size={22} /></span>
              </span>
              <b>{s.title}</b>
              {s.book && <span className="muted">{s.book}</span>}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
