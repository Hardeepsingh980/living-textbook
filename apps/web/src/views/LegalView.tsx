// The public trust pages: /privacy, /terms and /parents. The words live in content/legal.ts; this view lays them out
// as a sheet of notebook paper that scrolls inside its own container (html and body do not scroll in this app).
import { useEffect, useRef } from 'react';
import { Link } from '../lib/nav';
import { LEGAL_ORDER, LEGAL_PAGES, type LegalBlock, type LegalPageId } from '../content/legal';
import '../legal.css';

function Block({ block }: { block: LegalBlock }) {
  if (typeof block === 'string') return <p>{block}</p>;
  return <ul>{block.map((item, i) => <li key={i}>{item}</li>)}</ul>;
}

export function LegalView({ page }: { page: LegalPageId }) {
  const doc = LEGAL_PAGES[page];
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.title = `${doc.title} · Living Textbook`;
    const id = location.hash.slice(1);
    if (id) window.setTimeout(() => document.getElementById(id)?.scrollIntoView(), 50);
    else scroller.current?.scrollTo(0, 0);
    return () => { document.title = 'Living Textbook'; };
  }, [doc]);

  return (
    <div className="legal paper" ref={scroller}>
      <a className="legal-skip" href="#legal-main">Skip to the text</a>
      <header className="legal-top">
        <Link to="/" className="wordmark"><span className="mark" aria-hidden="true" />Living Textbook</Link>
        <nav className="legal-nav" aria-label="Trust and safety pages">
          {LEGAL_ORDER.map((id) => (
            <Link key={id} to={LEGAL_PAGES[id].path} aria-current={id === page ? 'page' : undefined}>{LEGAL_PAGES[id].navLabel}</Link>
          ))}
        </nav>
      </header>

      <main id="legal-main" className="legal-sheet" tabIndex={-1}>
        <h1>{doc.title}</h1>
        <p className="legal-updated">Last updated: <time>{doc.updated}</time></p>
        <p className="legal-intro">{doc.intro}</p>

        <nav className="legal-toc" aria-labelledby="legal-toc-title">
          <h2 id="legal-toc-title">On this page</h2>
          <ol>
            {doc.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.heading}</a></li>)}
          </ol>
        </nav>

        {doc.sections.map((s) => (
          <section key={s.id} id={s.id} className="legal-section" aria-labelledby={`${s.id}-h`}>
            <h2 id={`${s.id}-h`}>{s.heading}</h2>
            {s.body.map((b, i) => <Block key={i} block={b} />)}
          </section>
        ))}
      </main>

      <footer className="legal-foot">
        <nav aria-label="More pages">
          <Link to="/">Home</Link>
          {LEGAL_ORDER.filter((id) => id !== page).map((id) => <Link key={id} to={LEGAL_PAGES[id].path}>{LEGAL_PAGES[id].title}</Link>)}
        </nav>
      </footer>
    </div>
  );
}
