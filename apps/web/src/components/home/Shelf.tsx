// The library, small: pick a class and its bookcase comes to you. Where the device can draw it, this is a window on
// the real 3D library (views/books, through ShelfWorld): real covers, a sideways drag to the next class, a book that
// leads to the class's shelves. For less motion, no WebGL or a weak device, the class's books slide onto a shelf
// drawn in CSS. Both lead to /books, where every book opens and any page can come alive.
import { Suspense, lazy, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Link } from '../../lib/nav';
import { Icon } from '../Icon';
import { useInView } from './motion';
import { SHELVES, SHELF_COUNT, type Audience } from './data';
import { useHome3d, useNear } from './use3d';

const ShelfWorld = lazy(() => import('./ShelfWorld'));

const CLASSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
// on a phone the spines are narrow: a few subjects get a shorter name there
const SHORT: Record<string, string> = { Science: 'Sci.', 'Social Science': 'Soc. Sci.', Geography: 'Geo.', 'World Around Us': 'World', Chemistry: 'Chem.', Physics: 'Phys.', Biology: 'Bio.', English: 'Eng.', Politics: 'Civics', History: 'Hist.' };
// a spine's look comes from its subject: a paper colour and a pattern, so two books never differ by colour alone
const LOOK: Record<string, string> = { Science: 'a', Physics: 'a', Chemistry: 'b', Biology: 'c', Maths: 'd', English: 'e', Hindi: 'f', EVS: 'c', 'World Around Us': 'c', 'Social Science': 'b', Geography: 'b', Politics: 'f', History: 'e' };

export function Shelf({ audience, scroller }: { audience: Audience; scroller: RefObject<HTMLElement | null> }) {
  const [cls, setCls] = useState(audience === 'teacher' ? 10 : 8);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, threshold: 0.3 });
  const [tier, fail] = useHome3d();
  const [ready, setReady] = useState(false);
  const live = tier !== 'plain' && tier !== 'deciding';
  const near = useNear(ref, scroller, live);
  const books = SHELVES[cls] ?? [];
  const more = (SHELF_COUNT[cls] ?? books.length) - books.length;
  return (
    <section className="hm-section hm-library" id="library" aria-labelledby="hm-library-title">
      <header className="hm-head">
        <span className="postit hm-kicker">The library</span>
        <h2 id="hm-library-title">{audience === 'teacher' ? 'Every NCERT book, by class' : 'Your books are already here'}<span className="marker-dot">.</span></h2>
        <p className="hm-head-line">{audience === 'teacher'
          ? 'Pick your class. Open the chapter you teach today and bring any page to life on the board or on a phone.'
          : 'NCERT books for classes 1 to 12. Pick your class, take a book off the shelf and start from any page. No book at home? You can still learn from the page here.'}</p>
      </header>

      <div ref={ref} className={`hm-shelf-card ${seen ? 'is-in' : ''}`}>
        <fieldset className="hm-classes">
          <legend>Class</legend>
          <div className="hm-classes-row">
            {CLASSES.map((c) => (
              <label key={c} className={`hm-class ${c === cls ? 'is-on' : ''}`}>
                <input type="radio" name="hm-class" value={c} checked={c === cls} onChange={() => setCls(c)} />
                <span>{c}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {live ? (
          <div className={`hm-shelf3d ${ready ? 'is-ready' : ''}`}>
            {near ? (
              <Suspense fallback={null}>
                <ShelfWorld cls={cls} tier={tier} onClass={setCls} onReady={() => setReady(true)} onFail={fail} />
              </Suspense>
            ) : null}
            <p className="hm-shelf3d-hint" aria-hidden="true"><Icon name="motion" size={16} /> Drag sideways for another class. Tap a book.</p>
            <ul className="hm-sr" aria-label={`Some class ${cls} books`}>{books.map((b) => <li key={b.subject + b.title}>{b.title}, {b.subject}</li>)}</ul>
          </div>
        ) : (
        <div className="hm-shelf">
          <ul key={cls} className="hm-books" aria-label={`Some class ${cls} books`}>
            {books.map((b, i) => (
              <li key={b.subject + b.title} className={`hm-book look-${LOOK[b.subject] ?? 'a'}`} style={{ '--i': i, '--tall': 0.82 + ((b.title.length * 7 + i * 3) % 18) / 100, '--tilt': i === books.length - 1 ? '-7deg' : '0deg' } as CSSProperties}>
                <span className="hm-book-subject"><span className="long">{b.subject}</span><span className="short">{SHORT[b.subject] ?? b.subject}</span></span>
                <span className="hm-book-title">{b.title}</span>
              </li>
            ))}
            {more > 0 && <li className="hm-pile"><span className="postit">+{more} more</span><i /><i /><i /></li>}
          </ul>
          <span className="hm-shelf-board" aria-hidden="true" />
        </div>
        )}

        <div className="hm-shelf-foot">
          <Link to={`/books?class=${cls}`} className="primary"><Icon name="bookOpen" size={22} /> Open the class {cls} shelf</Link>
          <p className="muted">{SHELF_COUNT[cls]} NCERT books for class {cls}. Pages are © NCERT and shown with credit.</p>
        </div>
      </div>
    </section>
  );
}
