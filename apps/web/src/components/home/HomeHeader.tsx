// The homepage's header, in the family of the public pages (SiteShell): the wordmark, the main places, the shared
// search box and accessibility button, and the way into the app. On a phone the places fold into a menu, so the
// header stays one row and the hero keeps the screen.
import { useEffect, useRef, useState } from 'react';
import { Link } from '../../lib/nav';
import { useReader } from '../../lib/firebase';
import { SearchBar } from '../SearchBar';
import { A11yButton } from '../A11yButton';
import { Avatar } from '../AppShell';
import { Icon } from '../Icon';
import type { Audience } from './data';

export function HomeHeader({ audience, onTeachers }: { audience: Audience; onTeachers: () => void }) {
  const reader = useReader();
  const [open, setOpen] = useState(false);
  const [stuck, setStuck] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const sentinel = useRef<HTMLDivElement>(null);

  // a line under the header once the page has moved under it
  useEffect(() => {
    const el = sentinel.current; if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver((es) => setStuck(!es[0]?.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); menuRef.current?.querySelector<HTMLButtonElement>('.hm-menu-btn')?.focus(); } };
    const onDown = (e: PointerEvent) => { if (!menuRef.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('keydown', onKey); window.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); };
  }, [open]);

  const teachers = (e: React.MouseEvent) => { e.preventDefault(); setOpen(false); onTeachers(); };
  const places = (
    <>
      <Link to="/books" onClick={() => setOpen(false)}>Books</Link>
      <Link to="/diagrams" onClick={() => setOpen(false)}>Diagrams</Link>
      <a href="/?for=teachers" onClick={teachers} aria-current={audience === 'teacher' ? 'true' : undefined}>For teachers</a>
      <Link to="/developers" onClick={() => setOpen(false)}>Developers</Link>
    </>
  );
  const enter = reader
    ? <Link to="/app" className="secondary small hm-enter" onClick={() => setOpen(false)}><Avatar small /> Open the app</Link>
    : <Link to="/app" className="secondary small hm-enter" onClick={() => setOpen(false)}>Sign in</Link>;

  return (
    <>
      <div ref={sentinel} className="hm-top-sentinel" aria-hidden="true" />
      <header className={`hm-top ${stuck ? 'is-stuck' : ''}`}>
        <div className="hm-top-in">
          <Link to="/" className="wordmark" aria-label="Living Textbook, home"><span className="mark" />Living Textbook</Link>
          <nav className="hm-nav" aria-label="Main">{places}</nav>
          <div className="hm-top-search"><SearchBar /></div>
          <div className="hm-top-right">
            <Link to="/search" className="round small hm-search-link" aria-label="Search" title="Search"><Icon name="search" size={22} /></Link>
            <A11yButton />
            <span className="hm-enter-wide">{enter}</span>
            <div className="hm-menu-wrap" ref={menuRef}>
              <button type="button" className="round small hm-menu-btn" aria-label="Menu" aria-expanded={open} aria-controls="hm-menu" onClick={() => setOpen((o) => !o)}>
                <Icon name={open ? 'close' : 'menu'} size={22} />
              </button>
              {open && (
                <nav id="hm-menu" className="hm-menu" aria-label="Menu">
                  {places}
                  {enter}
                </nav>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
