// /diagrams/<figureId>: one figure, large, pinned to the page with its printed caption and credit; what it shows in
// our words, what could move in it, "Bring it alive" (its page's lesson), "Open in the book", and figures like it.
import { useEffect, useState } from 'react';
import { Icon } from '../../components/Icon';
import { Link } from '../../lib/nav';
import { figure, type FigurePage } from '../../lib/search';
import { Credit, FigureTile, KindTag, MovesWell, Working, fromLine } from './parts';
import { OFFLINE, UNREACHABLE } from '../../lib/net';
import { deskFor } from '../../desk/catalog';

export function FigureView({ id }: { id: string }) {
  const [data, setData] = useState<{ id: string; page?: FigurePage; error?: string }>({ id: '' });
  useEffect(() => {
    const ctl = new AbortController();
    figure(id, ctl.signal).then((page) => setData({ id, page })).catch((e) => { if (!ctl.signal.aborted) setData({ id, error: String(e?.message || e) }); });
    return () => ctl.abort();
  }, [id]);
  useEffect(() => { if (data.page) document.title = `${data.page.figure.title} · Diagrams · Living Textbook`; return () => { document.title = 'Living Textbook'; }; }, [data.page]);

  if (data.id !== id) return <div className="site-page sr-page"><Working text="Finding the figure…" /></div>;
  if (!data.page) {
    return (
      <div className="site-page sr-page">
        <div className="sr-note-card" role="alert"><b>{data.error === OFFLINE || data.error === UNREACHABLE ? 'That figure did not load.' : 'That figure is not here.'}</b><span>{data.error}</span><Link to="/diagrams" className="secondary small">See all diagrams</Link></div>
      </div>
    );
  }
  const { figure: f, related } = data.page;
  const printed = [f.label, f.caption].filter(Boolean).join(' ');
  const desk = deskFor(f.id, f.pageId); // a 3D model of what this figure (or its page) shows, when we have one
  return (
    <div className="site-page sr-page">
      <nav className="sr-crumbs" aria-label="Breadcrumb">
        <Link to="/diagrams" className="link"><Icon name="back" size={18} /> All diagrams</Link>
        <Link to={`/diagrams?kind=${f.kind}`} className="link">More of this kind</Link>
      </nav>
      <article className="sr-fig">
        <figure className="sr-fig-frame">
          <span className="sr-tape" aria-hidden="true" />
          <img src={f.imageUrl} alt={f.shows || f.title} width={f.w} height={f.h} />
          <figcaption>
            {printed ? <span className="sr-fig-printed">{printed}</span> : <span className="sr-fig-printed muted">No printed caption</span>}
            <Credit credit={f.credit ?? (f.publisher ? `© ${f.publisher}` : undefined)} sourceUrl={f.sourceUrl} licence={f.licence} licenceUrl={f.licenceUrl} />
          </figcaption>
        </figure>
        <div className="sr-fig-side">
          <span className="sr-best-type"><KindTag kind={f.kind} /><MovesWell simScore={f.simScore} /></span>
          <h1>{f.title}</h1>
          <p className="sr-fig-from">{fromLine(f, true)}</p>
          {f.shows && f.shows !== f.title && <p className="sr-fig-shows">{f.shows}</p>}
          {f.simIdea && (
            <div className="sr-fig-idea">
              <b>What can move</b>
              <p>{f.simIdea}</p>
            </div>
          )}
          <div className="sr-actions">
            <Link to={f.aliveUrl} className="primary"><Icon name="spark" size={22} /> Bring it alive</Link>
            <Link to={f.pageUrl} className="secondary"><Icon name="bookOpen" size={20} /> Open in the book</Link>
            {desk && <Link to={`/ar/${desk.id}`} className="secondary"><Icon name="shapes" size={20} /> See it in 3D, on your desk</Link>}
          </div>
          {f.concepts.length > 0 && (
            <div className="sr-fig-concepts">
              <h2>Concepts</h2>
              <ul>{f.concepts.map((c) => <li key={c}><Link to={`/search?q=${encodeURIComponent(c)}`} className="pill">{c}</Link></li>)}</ul>
            </div>
          )}
        </div>
      </article>
      {related.length > 0 && (
        <section className="sr-group" aria-labelledby="sr-related">
          <h2 id="sr-related"><Icon name="shapes" size={22} /> Figures like this</h2>
          <ul className="sr-tiles">{related.map((r) => <FigureTile key={r.id} f={r} />)}</ul>
        </section>
      )}
    </div>
  );
}
