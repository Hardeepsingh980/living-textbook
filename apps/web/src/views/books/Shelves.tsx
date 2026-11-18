// The shelves: the reader picks a class (remembered on this device and kept in the URL as ?class=N), and that class's
// books stand on drawn wooden shelves, one shelf per group of subjects. Books we host open; books not processed yet
// are pencilled in and do not open; famous commercial books stand on a shelf of their own, marked "listed only".
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { Icon } from '../../components/Icon';
import { Link } from '../../lib/nav';
import { bookUrl, getCatalog, onShelfOf, peekCatalog, rememberClass, rememberedClass, SHELF_GROUPS, type Catalog, type ShelfBook } from '../../lib/books';
import { Failed, Loading, SpineFace, isListed, isOpenable, lookOf, spineShape } from './parts';

const CLASSES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

function classFromUrl(): number | null {
  const n = Number(new URLSearchParams(location.search).get('class'));
  return Number.isInteger(n) && n >= 1 && n <= 12 ? n : null;
}

export function Shelves({ onTake, taking }: { onTake: (book: ShelfBook, el: HTMLElement) => void; taking?: string }) {
  const [catalog, setCatalog] = useState<Catalog | undefined>(peekCatalog);
  const [error, setError] = useState('');
  const [cls, setCls] = useState<number | null>(() => classFromUrl() ?? rememberedClass());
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

function Bookcase({ books, cls, onTake, taking }: { books: ShelfBook[]; cls: number; onTake: (b: ShelfBook, el: HTMLElement) => void; taking?: string }) {
  const ncert = books.filter((b) => !isListed(b));
  const listed = books.filter(isListed);
  const shelves = SHELF_GROUPS.map((g) => ({ ...g, books: ncert.filter((b) => g.subjects.includes(b.subject)).sort(order) })).filter((g) => g.books.length);
  const ready = ncert.filter((b) => b.ready).length;
  if (!books.length) return <Failed title="This shelf is empty" message={`We do not have books for class ${cls} yet.`} />;
  return (
    <div className="bk-case">
      <p className="bk-case-note">
        <b>{ready}</b> of {ncert.length} NCERT books for class {cls} open here. <span className="bk-key-soon">Pencilled-in books</span> are coming soon.
      </p>
      {shelves.map((g, gi) => <Shelf key={g.key} label={g.label} books={g.books} onTake={onTake} taking={taking} tilt={gi % 2 ? 1 : -1} />)}
      {listed.length ? (
        <section className="bk-shelf-wrap bk-listed-wrap" aria-labelledby="bk-listed-label">
          <div className="bk-shelf-label">
            <h2 id="bk-listed-label">Famous books</h2>
            <span className="bk-tag-listed"><Icon name="bookmark" size={16} /> Listed only</span>
          </div>
          <p className="bk-listed-note">We list these books with their chapters, so you can find lessons on the same topics. We never show their pages. Have your own copy? Scan a page and it comes alive.</p>
          <ShelfRow books={listed.sort(order)} onTake={onTake} taking={taking} listed />
        </section>
      ) : null}
    </div>
  );
}

// on a shelf: books that open first, then the rest; inside each, the order of the NCERT codes (the publisher's order)
const order = (a: ShelfBook, b: ShelfBook) => Number(isOpenable(b)) - Number(isOpenable(a)) || a.subject.localeCompare(b.subject) || a.id.localeCompare(b.id);

function Shelf({ label, books, onTake, taking, tilt }: { label: string; books: ShelfBook[]; onTake: (b: ShelfBook, el: HTMLElement) => void; taking?: string; tilt: number }) {
  const id = `bk-shelf-${label.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <section className="bk-shelf-wrap" aria-labelledby={id}>
      <div className="bk-shelf-label" style={{ transform: `rotate(${tilt}deg)` }}>
        <h2 id={id}>{label}</h2>
        <span className="bk-shelf-count">{books.length} {books.length === 1 ? 'book' : 'books'}</span>
      </div>
      <ShelfRow books={books} onTake={onTake} taking={taking} />
    </section>
  );
}

function ShelfRow({ books, onTake, taking, listed = false }: { books: ShelfBook[]; onTake: (b: ShelfBook, el: HTMLElement) => void; taking?: string; listed?: boolean }) {
  const row = useRef<HTMLUListElement>(null);
  return (
    <div className={`bk-shelf ${listed ? 'is-listed' : ''}`}>
      <span className="bk-bracket left" aria-hidden="true" />
      <span className="bk-bracket right" aria-hidden="true" />
      <ul ref={row} className="bk-row">
        {books.map((b, i) => <li key={b.id} className="bk-slot" style={spineShape(b, i, books.length)}><Spine book={b} onTake={onTake} gone={taking === b.id} i={i} /></li>)}
      </ul>
      <span className="bk-board" aria-hidden="true" />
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
