// The book library: shelves by class and subject, a book that comes off the shelf and opens, a reader for its pages.
// Everything under /books is routed here:
//   /books (?class=N)                   the shelves
//   /books/<bookId>                     one book, opened: cover, chapters, figures
//   /books/<bookId>/<chapter>           the reader at the chapter's first page
//   /books/<bookId>/<chapter>/<page>    the reader at one page (?alive=1 brings it alive at once; ?fig=<id> picks a figure)
// The book that flies off the shelf belongs here, above both screens, so it can land on the book's page.
import { useEffect, useState } from 'react';
import { SiteShell } from '../../components/SiteShell';
import { navigate } from '../../lib/nav';
import { bookUrl, getBook, pageUrl, reducedMotion, type ShelfBook } from '../../lib/books';
import { Shelves } from './Shelves';
import { BookPage } from './BookPage';
import { Reader } from './Reader';
import { Flight, type FlightRequest } from './Flight';
import '../../books.css';

type View = { kind: 'shelves' } | { kind: 'book'; bookId: string } | { kind: 'page'; bookId: string; chapter: number; n: number };

function parse(path: string): View {
  const parts = path.replace(/^\/books\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const num = (s: string | undefined) => (s && /^\d{1,3}$/.test(s) && Number(s) >= 1 ? Number(s) : null);
  if (!parts.length) return { kind: 'shelves' };
  const [bookId, ch, pg] = parts;
  const chapter = num(ch);
  if (!chapter) return { kind: 'book', bookId: bookId! };
  return { kind: 'page', bookId: bookId!, chapter, n: num(pg) ?? 1 };
}

let flights = 0;

export function BooksApp({ path }: { path: string }) {
  const view = parse(path);
  const [flight, setFlight] = useState<FlightRequest | null>(null);
  const [landed, setLanded] = useState(false);

  // /books/<id>/<chapter> is the chapter's first page
  useEffect(() => { if (view.kind === 'page' && !/\/\d+\/\d+\/?$/.test(path)) navigate(pageUrl(view.bookId, view.chapter, view.n) + location.search, true); }, [path]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (view.kind === 'shelves') document.title = 'Books | Living Textbook'; }, [view.kind]);
  // a new screen starts at its top (turning pages in the reader is not a new screen)
  const screen = view.kind === 'page' ? `page:${view.bookId}` : view.kind === 'book' ? `book:${view.bookId}` : 'shelves';
  useEffect(() => { document.getElementById('site-main')?.scrollTo(0, 0); }, [screen]);

  const take = (book: ShelfBook, el: HTMLElement) => {
    void getBook(book.id).catch(() => {}); // the book's page loads while it flies
    if (reducedMotion()) { navigate(bookUrl(book.id)); return; }
    setLanded(false);
    setFlight({ book, from: el.getBoundingClientRect(), id: ++flights });
  };

  const body = view.kind === 'shelves' ? <Shelves onTake={take} taking={flight && !landed ? flight.book.id : undefined} />
    : view.kind === 'book' ? <BookPage bookId={view.bookId} />
    : <Reader bookId={view.bookId} chapter={view.chapter} n={view.n} />;

  return (
    <>
      <SiteShell place="books" bare={view.kind === 'page'}>{body}</SiteShell>
      {flight ? <Flight req={flight} landed={landed} onLand={() => { navigate(bookUrl(flight.book.id)); setLanded(true); }} onGone={() => setFlight(null)} /> : null}
    </>
  );
}
