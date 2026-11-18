// One book, opened: its cover, what it is, its chapters, and the figures in it that work best as a simulation.
// A commercial book shows its chapters and topics (each topic is a search) and a way to scan the reader's own copy.
import { useEffect, useState } from 'react';
import { Icon } from '../../components/Icon';
import { Link } from '../../lib/nav';
import { NotFound, bookUrl, firstPageUrl, getBook, pageUrl, peekBook, shelfUrl, type BookView } from '../../lib/books';
import { parsePageId } from '@living-book/scene';
import { Cover, Failed, Loading, isListed } from './parts';

export function BookPage({ bookId }: { bookId: string }) {
  const [book, setBook] = useState<BookView | undefined>(() => peekBook(bookId));
  const [error, setError] = useState<{ message: string; missing: boolean } | null>(null);
  const load = () => { setError(null); getBook(bookId).then(setBook, (e) => setError({ message: String(e?.message || e), missing: e instanceof NotFound })); };
  useEffect(load, [bookId]);
  useEffect(() => { if (book) document.title = `${book.title}, class ${book.classLevel} | Living Textbook`; }, [book]);

  if (error) return (
    <div className="site-page">
      <Failed title={error.missing ? 'We do not have this book' : 'This book did not open'} message={error.missing ? 'It may have moved. The shelves have every book we have.' : 'We could not reach the library. Check the connection and try again.'} retry={error.missing ? undefined : load}>
        <Link to="/books" className="link">Back to the shelves</Link>
      </Failed>
    </div>
  );
  if (!book) return <div className="site-page"><Loading what="Opening the book" /></div>;

  const listed = isListed(book);
  const start = firstPageUrl(book);
  return (
    <div className="site-page bk-book-page bk-enter">
      <nav className="bk-crumbs" aria-label="Where you are">
        <Link to={shelfUrl(book.classLevel)} className="link"><Icon name="back" size={18} /> Class {book.classLevel} shelves</Link>
      </nav>

      <section className="bk-book-hero">
        <div className={`bk-book-cover ${listed ? 'listed' : ''}`}>
          <span className="bk-tape" aria-hidden="true" />
          <Cover book={book} eager />
          {listed ? <span className="bk-tag-listed on-cover"><Icon name="bookmark" size={16} /> Listed only</span> : null}
        </div>
        <div className="bk-book-info">
          <span className="bk-postit">{book.subjectLabel} &middot; Class {book.classLevel}</span>
          <h1>{book.title}<span className="marker-dot">.</span></h1>
          <p className="bk-book-by">{byline(book)}</p>
          {listed ? <ListedNote book={book} />
            : book.ready ? (
              <>
                <p className="bk-lede">{book.chapters.length} chapters, {book.pageCount} pages. Open any page and bring it alive: it turns into a lesson you can watch, ask about and try.</p>
                <div className="bk-book-actions">
                  {start ? <Link to={start} className="primary big"><Icon name="bookOpen" size={26} /> Start reading</Link> : null}
                  {book.lessonCount ? <span className="bk-alive-count"><Icon name="spark" size={18} /> {book.lessonCount} {book.lessonCount === 1 ? 'page is' : 'pages are'} already alive</span> : null}
                </div>
                <Credit book={book} />
              </>
            ) : (
              <>
                <p className="bk-lede bk-soon-note">We are still putting this book on the shelf. Its pages open here soon.</p>
                <Credit book={book} />
              </>
            )}
        </div>
      </section>

      {book.bestFigures.length ? <FigureStrip book={book} /> : null}

      <section className="bk-chapters-wrap" aria-labelledby="bk-chapters-title">
        <h2 id="bk-chapters-title">Contents</h2>
        <ol className="bk-chapters">
          {book.chapters.map((c) => {
            const open = book.ready && c.pageCount > 0;
            const body = (
              <>
                <span className="bk-ch-n" aria-hidden="true">{c.n}</span>
                <span className="bk-ch-body">
                  <span className="bk-ch-title">{c.title}</span>
                  {c.summary ? <span className="bk-ch-summary">{c.summary}</span> : null}
                </span>
                {open ? <span className="bk-ch-pages">{c.pageCount} pages</span> : null}
              </>
            );
            return (
              <li key={c.n} className={`bk-ch ${open ? 'open' : ''}`}>
                {open ? <Link to={pageUrl(book.id, c.n, 1)} className="bk-ch-link" aria-label={`Chapter ${c.n}: ${c.title}, ${c.pageCount} pages`}>{body}</Link> : <div className="bk-ch-link">{body}</div>}
                {listed && c.topics?.length ? (
                  <ul className="bk-topics" aria-label={`Topics in ${c.title}`}>
                    {c.topics.map((t) => <li key={t}><Link to={`/search?q=${encodeURIComponent(t)}`} className="bk-topic">{t}</Link></li>)}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}

/** Series, authors and publisher, each once ('RD Sharma' and 'R. D. Sharma' are the same name). */
function byline(b: BookView) {
  const seen = new Set<string>();
  return [b.series, b.authors?.join(', '), b.publisher].filter((x): x is string => !!x).filter((x) => { const k = x.toLowerCase().replace(/[^a-z]/g, ''); if (seen.has(k)) return false; seen.add(k); return true; }).join(' · ');
}

function ListedNote({ book }: { book: BookView }) {
  return (
    <>
      <div className="bk-listed-card">
        <p><b>We list this book. We do not show its pages.</b> Its chapters and topics are below. Each topic finds lessons and diagrams on the same idea.</p>
        <p>Have your own copy? Scan any page and it comes alive.</p>
      </div>
      <div className="bk-book-actions">
        <Link to="/scan" className="primary big"><Icon name="camera" size={26} /> Scan my copy</Link>
      </div>
      <p className="bk-credit">{book.title} is a book by {book.series || book.publisher}{book.publisher && book.series ? `, published by ${book.publisher}` : ''}. The name belongs to its publisher. The cover above is drawn by us.</p>
    </>
  );
}

export function Credit({ book }: { book: Pick<BookView, 'credit' | 'sourceUrl' | 'title'> }) {
  return (
    <p className="bk-credit">
      <span>{book.credit || '© NCERT'}</span>
      {book.sourceUrl ? <> &middot; <a href={book.sourceUrl} target="_blank" rel="noopener noreferrer" className="bk-out">Read the original on ncert.nic.in<Icon name="open" size={15} /><span className="bk-sr"> (opens in a new tab)</span></a></> : null}
    </p>
  );
}

function FigureStrip({ book }: { book: BookView }) {
  return (
    <section className="bk-figs-wrap" aria-labelledby="bk-figs-title">
      <div className="bk-figs-head">
        <h2 id="bk-figs-title">Figures to play with</h2>
        <p className="bk-lede small">The pictures in this book that move best: a quantity to change, a ray to turn, a circuit to switch.</p>
      </div>
      <ul className="bk-figs">
        {book.bestFigures.map((f, i) => {
          const at = parsePageId(f.pageId);
          const to = at ? pageUrl(book.id, at.chapter, at.n, `?fig=${encodeURIComponent(f.id)}`) : bookUrl(book.id);
          return (
            <li key={f.id} className="bk-fig" style={{ '--r': `${i % 2 ? 1 : -1.2}deg` } as React.CSSProperties}>
              <Link to={to} className="bk-fig-link">
                <span className="bk-fig-img"><img src={f.thumbUrl || f.imageUrl} alt="" loading="lazy" decoding="async" /></span>
                <span className="bk-fig-label">{f.label || `Chapter ${f.chapter}`}{f.lessonId ? <span className="bk-fig-alive" title="Already alive"><Icon name="spark" size={14} /><span className="bk-sr"> (already alive)</span></span> : null}</span>
                <span className="bk-fig-shows">{f.shows}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
