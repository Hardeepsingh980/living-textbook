// From one page to every page: the library. The numbers are counted from the live site (the books from the catalogue,
// the lessons from /api/showcase, the figures from /api/figures, the 3D models from the build). Where the device can
// draw it, a window on the real 3D library (views/books, through ShelfWorld) walks past the bookcases of a few classes
// as the reader scrolls; otherwise the real covers of class 10 lie on a shelf.
import { Suspense, lazy, useEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Link } from '../../lib/nav';
import { getCatalog, peekCatalog, shelfCover, type Catalog } from '../../lib/books';
import { Icon } from '../Icon';
import { useInView, useMotionOK } from './motion';
import { useHome3d, useNear } from './use3d';
import { MODEL_COUNT } from './Story';
import { LESSONS_READY_FALLBACK } from './data';

const ShelfWorld = lazy(() => import('./ShelfWorld'));
/** the classes the window walks past, top to bottom of the scroll */
const TOUR = [6, 8, 10, 12];

export function Library({ scroller, lessons }: { scroller: RefObject<HTMLElement | null>; lessons?: number }) {
  const [catalog, setCatalog] = useState<Catalog | undefined>(peekCatalog);
  const [figures, setFigures] = useState<number | null>(null);
  const [cls, setCls] = useState(TOUR[0]!);
  const [tier, fail] = useHome3d();
  const [ready, setReady] = useState(false);
  const live = tier === 'full' || tier === 'light';
  const win = useRef<HTMLDivElement>(null);
  const near = useNear(win, scroller, live);
  const motionOK = useMotionOK();

  useEffect(() => { if (!catalog) getCatalog().then(setCatalog, () => {}); }, [catalog]);
  useEffect(() => {
    fetch('/api/figures?limit=1').then((r) => (r.ok ? r.json() : null)).then((j: { total?: number } | null) => { if (typeof j?.total === 'number') setFigures(j.total); }).catch(() => {});
  }, []);

  // the scroll walks the window past the bookcases
  useEffect(() => {
    const sc = scroller.current, el = win.current;
    if (!sc || !el || !live || !motionOK) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect(), h = sc.clientHeight;
      const p = clamp((h * 0.85 - r.top) / (h * 0.85 + r.height * 0.4));
      setCls(TOUR[Math.min(TOUR.length - 1, Math.floor(p * TOUR.length))]!);
    };
    const on = () => { if (!frame) frame = requestAnimationFrame(update); };
    sc.addEventListener('scroll', on, { passive: true });
    update();
    return () => { sc.removeEventListener('scroll', on); if (frame) cancelAnimationFrame(frame); };
  }, [scroller, live, motionOK]);

  const books = catalog?.books.filter((b) => b.ready) ?? [];
  const covers = books.filter((b) => (b.classLevel === 10 || b.classLevels?.includes(10)) && shelfCover(b)).slice(0, 7);
  const numbers: { n: number | null; label: string }[] = [
    { n: books.length || null, label: 'school books, every page' },
    { n: lessons ?? LESSONS_READY_FALLBACK, label: 'pages with their lesson ready' },
    { n: figures, label: 'figures, graphs and diagrams' },
    { n: MODEL_COUNT, label: 'ideas in 3D' },
  ];

  return (
    <section className="hm-section hm-library" id="library" aria-labelledby="hm-library-title">
      <header className="hm-head reveal">
        <span className="postit hm-kicker">The library</span>
        <h2 id="hm-library-title">One page. Then every page<span className="marker-dot">.</span></h2>
        <p className="hm-head-line">The NCERT books for classes 1 to 12 are here, page by page. Open any page and it comes alive, with its tutor.</p>
      </header>
      <Numbers items={numbers} />

      {live ? (
        <div ref={win} className={`hm-shelf3d ${ready ? 'is-ready' : ''}`}>
          {near && (
            <Suspense fallback={null}>
              <ShelfWorld cls={cls} tier={tier} onClass={setCls} onReady={() => setReady(true)} onFail={fail} />
            </Suspense>
          )}
        </div>
      ) : (
        <div className="hm-covers">
          <ul aria-label="Some class 10 books">
            {covers.map((b, i) => (
              <li key={b.id} style={{ '--i': i } as CSSProperties}>
                <Link to={`/books/${encodeURIComponent(b.id)}`}><img src={shelfCover(b)} alt={`${b.title}, class 10`} loading="lazy" decoding="async" width={160} height={220} /></Link>
              </li>
            ))}
          </ul>
          <span className="hm-covers-board" aria-hidden="true" />
        </div>
      )}
      <div className="hm-library-foot">
        <Link to="/books" className="primary"><Icon name="bookOpen" size={22} /> Open the library</Link>
        <p className="muted">Pages are © NCERT, shown with credit and a link to the source.</p>
      </div>
    </section>
  );
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/** Big numbers written in marker; they count up once when they come into view. */
function Numbers({ items }: { items: { n: number | null; label: string }[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const seen = useInView(ref, { once: true, threshold: 0.4 });
  const motionOK = useMotionOK();
  const [k, setK] = useState(motionOK ? 0 : 1);
  useEffect(() => {
    if (!motionOK) { setK(1); return; }
    if (!seen) return;
    let frame = 0; const t0 = performance.now();
    const tick = (now: number) => { const x = Math.min(1, (now - t0) / 1400); setK(1 - Math.pow(1 - x, 3)); if (x < 1) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [seen, motionOK]);
  return (
    <ul ref={ref} className="hm-numbers">
      {items.map((it) => (
        <li key={it.label}>
          <b aria-hidden="true">{it.n === null ? '…' : Math.round(it.n * k).toLocaleString('en-IN')}</b>
          <span className="hm-sr">{it.n === null ? 'Counting' : it.n.toLocaleString('en-IN')} </span>
          <span>{it.label}</span>
        </li>
      ))}
    </ul>
  );
}
