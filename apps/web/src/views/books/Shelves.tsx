// The shelves: the reader picks a class (remembered on this device and kept in the URL as ?class=N), and that class's
// books stand on drawn wooden shelves, one shelf per group of subjects. Books we host open; books not processed yet
// are pencilled in and do not open; famous commercial books stand on a shelf of their own, marked "listed only".
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Icon } from '../../components/Icon';
import { Link } from '../../lib/nav';
import { bookUrl, getCatalog, onShelfOf, peekCatalog, rememberClass, rememberedClass, SHELF_GROUPS, type Catalog, type ShelfBook } from '../../lib/books';
import { OnboardingNote } from '../../components/onboarding/Onboarding'; import { profileClass } from '../../lib/profile'; // onboarding
import { Failed, Loading, NARROW, SpineFace, isListed, isOpenable, lookOf, spineShape, spineWidth, useMedia } from './parts';

const CLASSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function classFromUrl(): number | null {
  const n = Number(new URLSearchParams(location.search).get('class'));
  return Number.isInteger(n) && n >= 1 && n <= 12 ? n : null;
}

export function Shelves({ onTake, taking }: { onTake: (book: ShelfBook, el: HTMLElement) => void; taking?: string }) {
  const [catalog, setCatalog] = useState<Catalog | undefined>(peekCatalog);
  const [error, setError] = useState('');
  const [cls, setCls] = useState<number | null>(() => classFromUrl() ?? rememberedClass() ?? profileClass());
  const load = () => { setError(''); getCatalog().then(setCatalog, (e) => setError(String(e?.message || e))); };
  useEffect(load, []);
  // the class is in the URL, so a shelf can be shared and Back returns to it
  useEffect(() => {
    if (!cls) return;
    rememberClass(cls);
    if (classFromUrl() !== cls) history.replaceState(null, '', `/books?class=${cls}`);
  }, [cls]);
  useEffect(() => { const on = () => { const c = classFromUrl(); if (c) setCls(c); }; window.addEventListener('popstate', on); return () => window.removeEventListener('popstate', on); }, []);

  const counts = useMemo(() => {
    const out = new Map<number, number>();
    for (const c of CLASSES) out.set(c, catalog?.books.filter((b) => onShelfOf(b, c)).length ?? 0);
    return out;
  }, [catalog]);

  return (
    <div className="site-page bk-shelves-page">
      <header className="bk-head">
        <span className="bk-postit">The library</span>
        <h1>{cls ? <>Class {cls} shelves<span className="marker-dot">.</span></> : <>Which class are you in<span className="marker-dot">?</span></>}</h1>
        <p className="bk-lede">{cls
          ? 'Take a book off the shelf. It opens, and any page of it can come alive as a lesson.'
          : 'Pick your class and its books come onto the shelves. We remember it on this device.'}</p>
        <OnboardingNote />
      </header>

      <ClassPicker cls={cls} counts={counts} onPick={setCls} />

      {error ? <Failed message="We could not reach the library. Check the connection and try again." retry={load} />
        : !catalog ? <Loading what="Dusting the shelves" />
        : cls ? <Bookcase key={cls} books={catalog.books.filter((b) => onShelfOf(b, cls))} cls={cls} onTake={onTake} taking={taking} />
        : <p className="bk-pick-hint" aria-hidden="true"><Icon d="M12 20V6M6 11l6-6 6 6" size={26} /> Start here</p>}
    </div>
  );
}

function ClassPicker({ cls, counts, onPick }: { cls: number | null; counts: Map<number, number>; onPick: (n: number) => void }) {
  return (
    <fieldset className={`bk-classes ${cls ? '' : 'is-first'}`}>
      <legend>Class</legend>
      <div className="bk-classes-row">
        {CLASSES.map((c) => (
          <label key={c} className={`bk-class ${c === cls ? 'is-on' : ''}`}>
            <input type="radio" name="bk-class" value={c} checked={c === cls} onChange={() => onPick(c)} aria-describedby={`bk-class-${c}`} />
            <span className="bk-class-n">{c}</span>
            <span id={`bk-class-${c}`} className="bk-class-count">{counts.get(c) ? `${counts.get(c)} books` : ''}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

// on a shelf: books that open first, then the rest; inside each, the order of the NCERT codes (the publisher's order)
const order = (a: ShelfBook, b: ShelfBook) => Number(isOpenable(b)) - Number(isOpenable(a)) || a.subject.localeCompare(b.subject) || a.id.localeCompare(b.id);

/** What stands on a shelf: a bookend with the subject's name, or a book. */
type Item = { kind: 'end'; key: string; label: string; count: number } | { kind: 'book'; key: string; book: ShelfBook; last: boolean; i: number };
type Group = { key: string; label: string; books: ShelfBook[] };

const GAP = 6, END_W = 46, ROW_PAD = 24;
/** Puts the books on shelves the way a person would: subject after subject, a bookend before each, a new shelf when
 *  one is full. A bookend never stands alone at the end of a shelf. */
function pack(groups: Group[], width: number, narrow: boolean): Item[][] {
  const k = narrow ? NARROW : 1;
  const room = Math.max(160, width - ROW_PAD);
  const rows: Item[][] = [[]];
  let used = 0, i = 0;
  const put = (item: Item, w: number) => {
    if (used > 0 && used + w > room) { rows.push([]); used = 0; }
    rows[rows.length - 1]!.push(item); used += w + GAP;
  };
  for (const g of groups) {
    const first = g.books[0];
    const endW = (narrow ? END_W - 8 : END_W) + GAP + (first ? spineWidth(first) * k : 0);
    if (used > 0 && used + endW > room) { rows.push([]); used = 0; }
    put({ kind: 'end', key: `end-${g.key}`, label: g.label, count: g.books.length }, narrow ? END_W - 8 : END_W);
    g.books.forEach((b, j) => put({ kind: 'book', key: b.id, book: b, last: j === g.books.length - 1 && g.books.length > 2, i: i++ }, spineWidth(b) * k));
  }
  return rows.filter((r) => r.length);
}

function Bookcase({ books, cls, onTake, taking }: { books: ShelfBook[]; cls: number; onTake: (b: ShelfBook, el: HTMLElement) => void; taking?: string }) {
  const ncert = books.filter((b) => !isListed(b));
  const listed = books.filter(isListed).sort(order);
  const groups: Group[] = SHELF_GROUPS.map((g) => ({ key: g.key, label: g.label, books: ncert.filter((b) => g.subjects.includes(b.subject)).sort(order) })).filter((g) => g.books.length);
  const ready = ncert.filter((b) => b.ready).length;
  if (!books.length) return <Failed title="This shelf is empty" message={`We do not have books for class ${cls} yet.`} />;
  return (
    <div className="bk-case">
      <p className="bk-case-note">
        <b>{ready}</b> of {ncert.length} NCERT books for class {cls} open here. <span className="bk-key-soon">Pencilled-in books</span> are coming soon.
      </p>
      {groups.length ? <Case label={`Class ${cls} NCERT books`} groups={groups} onTake={onTake} taking={taking} /> : null}
      {listed.length ? (
        <section className="bk-listed-wrap" aria-labelledby="bk-listed-label">
          <div className="bk-shelf-label">
            <h2 id="bk-listed-label">Famous books</h2>
            <span className="bk-tag-listed"><Icon name="bookmark" size={16} /> Listed only</span>
          </div>
          <p className="bk-listed-note">We list these books with their chapters, so you can find lessons on the same topics. We never show their pages. Have your own copy? Scan a page and it comes alive.</p>
          <Case label="Famous books, listed only" groups={[{ key: 'listed', label: 'Listed only', books: listed }]} onTake={onTake} taking={taking} listed />
        </section>
      ) : null}
    </div>
  );
}

function Case({ label, groups, onTake, taking, listed = false }: { label: string; groups: Group[]; onTake: (b: ShelfBook, el: HTMLElement) => void; taking?: string; listed?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const narrow = useMedia('(max-width: 600px)');
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    setWidth(el.clientWidth);
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const rows = useMemo(() => (width ? pack(groups, width, narrow) : []), [groups, width, narrow]);
  return (
    <div ref={box} className={`bk-bookcase ${listed ? 'is-listed' : ''}`} role="group" aria-label={label}>
      <span className="bk-crown" aria-hidden="true" />
      {rows.map((row, r) => (
        <div key={r} className="bk-shelf">
          <ul className="bk-row">
            {row.map((it) => it.kind === 'end'
              ? (listed ? null : <li key={it.key} className="bk-slot bk-end-slot"><h2 className="bk-end"><span>{it.label}</span><span className="bk-sr">, {it.count} {it.count === 1 ? 'book' : 'books'}</span></h2></li>)
              : <li key={it.key} className="bk-slot" style={spineShape(it.book, it.last)}><Spine book={it.book} onTake={onTake} gone={taking === it.book.id} i={it.i} /></li>)}
          </ul>
          <span className="bk-board" aria-hidden="true" />
        </div>
      ))}
    </div>
  );
}

function Spine({ book, onTake, gone, i }: { book: ShelfBook; onTake: (b: ShelfBook, el: HTMLElement) => void; gone: boolean; i: number }) {
  const look = lookOf(book).look;
  const cls = `bk-spine look-${look} ${isListed(book) ? 'listed' : ''} ${gone ? 'is-gone' : ''}`;
  const style = { '--i': i } as React.CSSProperties;
  if (!isOpenable(book)) {
    return (
      <span className={`${cls} is-soon`} style={style}>
        <SpineFace book={book} />
        <span className="bk-sr">{`${book.title}, ${book.subjectLabel}. Coming soon.`}</span>
        <span className="bk-soon-tag" aria-hidden="true">soon</span>
      </span>
    );
  }
  const take = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onTake(book, e.currentTarget);
  };
  const label = `${book.title}${book.series ? `, ${book.series}` : ''}, ${book.subjectLabel}, class ${book.classLevel}${isListed(book) ? '. Listed only.' : '.'} Open the book.`;
  return (
    <Link to={bookUrl(book.id)} className={cls} style={style} onClick={take} aria-label={label} title={book.title}>
      <SpineFace book={book} />
    </Link>
  );
}
