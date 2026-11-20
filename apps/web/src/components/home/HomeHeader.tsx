// The homepage's header: slim, and it stays at the top through the whole story. The wordmark, the two places to go
// (Books, Diagrams), the main thing to do (Scan a page), the accessibility button and the way in. On a phone the
// places fold into a menu, so the header is one row and the story keeps the screen.
import { useEffect, useRef, useState } from 'react';
import { Link } from '../../lib/nav';
import { useReader } from '../../lib/firebase';
import { A11yButton } from '../A11yButton';
import { Avatar } from '../AppShell';
import { Icon } from '../Icon';

export function HomeHeader({ onScan }: { onScan: () => void }) {
  const reader = useReader();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); menuRef.current?.querySelector<HTMLButtonElement>('.hm-menu-btn')?.focus(); } };
    const onDown = (e: PointerEvent) => { if (!menuRef.current?.contains(e.target as Node)) setOpen(false); };
    window.addEventListener('keydown', onKey); window.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('pointerdown', onDown); };
  }, [open]);

  const close = () => setOpen(false);
  const enter = reader
    ? <Link to="/app" className="secondary small hm-enter" onClick={close}><Avatar small /> Open the app</Link>
    : <Link to="/app" className="secondary small hm-enter" onClick={close}>Sign in</Link>;

  return (
    <header className="hm-top">
      <div className="hm-top-in">
        <Link to="/" className="wordmark" aria-label="Living Textbook, home"><span className="mark" />Living Textbook</Link>
        <nav className="hm-nav" aria-label="Main">
          <Link to="/books">Books</Link>
          <Link to="/diagrams">Diagrams</Link>
        </nav>
        <div className="hm-top-right">
          <button type="button" className="hm-scan" onClick={onScan}><Icon name="camera" size={20} /> <span className="hm-scan-long">Scan a page</span><span className="hm-scan-short">Scan</span></button>
          <A11yButton />
          <span className="hm-enter-wide">{enter}</span>
          <div className="hm-menu-wrap" ref={menuRef}>
            <button type="button" className="round small hm-menu-btn" aria-label="Menu" aria-expanded={open} aria-controls="hm-menu" onClick={() => setOpen((o) => !o)}>
              <Icon name={open ? 'close' : 'menu'} size={22} />
            </button>
            {open && (
              <nav id="hm-menu" className="hm-menu" aria-label="Menu">
                <Link to="/books" onClick={close}>Books</Link>
                <Link to="/diagrams" onClick={close}>Diagrams</Link>
                <Link to="/search" onClick={close}>Search</Link>
                <Link to="/developers" onClick={close}>Developers</Link>
                {enter}
              </nav>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
