// The public pages (books, diagrams, search, settings, the legal pages) share this frame: the wordmark, the main
// places, the search box, the accessibility button and a footer. Anyone can use these pages without signing in.
// The page scrolls inside .site-main, because html and body do not scroll in this app.
import type { ReactNode } from 'react';
import { Link } from '../lib/nav';
import { useReader } from '../lib/firebase';
import { SearchBar } from './SearchBar';
import { A11yButton } from './A11yButton';
import '../site.css';

export type SitePlace = 'books' | 'diagrams' | 'ar' | 'search' | 'settings' | 'legal';

/** `bare`: a screen that fills the window itself (the book reader). It has no footer, does not scroll, and on a phone
 *  the header keeps only its first row so the page gets the room. */
export function SiteShell({ place, children, searchText, bare = false }: { place?: SitePlace; children: ReactNode; searchText?: string; bare?: boolean }) {
  const reader = useReader();
  const link = (to: string, p: SitePlace, label: string) => <Link to={to} className={place === p ? 'on' : ''} aria-current={place === p ? 'page' : undefined}>{label}</Link>;
  return (
    <div className={`site paper ${bare ? 'is-bare' : ''}`}>
      <a className="skip-link" href="#site-main">Skip to the page</a>
      <header className="site-top">
        <Link to={reader ? '/app' : '/'} className="wordmark"><span className="mark" />Living Textbook</Link>
        <nav className="site-nav" aria-label="Main">
          {link('/books', 'books', 'Books')}
          {link('/diagrams', 'diagrams', 'Diagrams')}
          {link('/ar', 'ar', 'On your desk')}
          <Link to="/scan">Scan a page</Link>
        </nav>
        <div className="site-search"><SearchBar key={searchText ?? ''} initial={searchText ?? ''} /></div>
        <div className="site-right">
          <A11yButton />
          <Link to="/app" className="secondary small">{reader ? 'My lessons' : 'Sign in'}</Link>
        </div>
      </header>
      <main id="site-main" className="site-main" tabIndex={-1}>
        {children}
        {bare ? null : <SiteFooter />}
      </main>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <nav aria-label="More">
        <Link to="/books">Books</Link>
        <Link to="/diagrams">Diagrams</Link>
        <Link to="/ar">On your desk</Link>
        <Link to="/settings/accessibility">Accessibility</Link>
        <Link to="/parents">For parents and teachers</Link>
        <Link to="/privacy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <Link to="/developers">Developers</Link>
      </nav>
      <p className="muted">Every page we show carries its book's own credit and a link to the original: school books are © NCERT, open textbooks are shown under their open licence.</p>
    </footer>
  );
}
