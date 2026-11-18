// Why a parent, a teacher or a school can trust it: the lesson is checked against the page, the app is made for
// school students, and what we keep is written down plainly. Then one line for developers and the last call.
import { Link } from '../../lib/nav';
import { Icon } from '../Icon';
import { Tick } from './Doodles';

export function Trust() {
  return (
    <section className="hm-section hm-trust" id="trust" aria-labelledby="hm-trust-title">
      <header className="hm-head">
        <span className="postit hm-kicker">Trust</span>
        <h2 id="hm-trust-title">Checked, and made for school<span className="marker-dot">.</span></h2>
      </header>
      <ul className="hm-trust-notes">
        <li className="hm-note">
          <span className="hm-note-icon"><Icon name="check" size={26} /></span>
          <h3>It checks itself against the page</h3>
          <p>A second check compares the lesson's numbers, labels and facts with the page. A seal on the lesson shows what it found.</p>
          <Tick className="hm-note-tick" />
        </li>
        <li className="hm-note">
          <span className="hm-note-icon"><Icon name="shield" size={26} /></span>
          <h3>Made for students</h3>
          <p>No advertisements. No chat with strangers. No public profile. The tutor answers from the page you are reading.</p>
          <Link to="/parents" className="link">For parents and teachers</Link>
        </li>
        <li className="hm-note">
          <span className="hm-note-icon"><Icon name="doc" size={26} /></span>
          <h3>What we keep, in plain words</h3>
          <p>What the app keeps, why, and how to delete it.</p>
          <span className="hm-note-links"><Link to="/privacy" className="link">Privacy</Link><Link to="/terms" className="link">Terms</Link></span>
        </li>
      </ul>
      <p className="hm-credit muted">NCERT textbook pages are © NCERT. We show them with credit and a link to the source.</p>
    </section>
  );
}

export function DevelopersLine() {
  return (
    <section className="hm-section hm-dev" aria-label="For developers">
      <p><Icon name="code" size={22} /> <b>Developers:</b> put a living page inside your own app or website. <Link to="/developers" className="link">Read the docs</Link></p>
    </section>
  );
}

export function Closing({ onScan, mainLabel }: { onScan: () => void; mainLabel: string }) {
  return (
    <section className="hm-section hm-closing" aria-labelledby="hm-closing-title">
      <h2 id="hm-closing-title">Open your book to any page<span className="marker-dot">.</span></h2>
      <div className="hm-closing-actions">
        <button type="button" className="primary big" onClick={onScan}><Icon name="camera" size={26} /> {mainLabel}</button>
        <Link to="/books" className="secondary"><Icon name="library" size={20} /> Browse the books</Link>
      </div>
      <p className="muted">Built with Gemini on Google Cloud.</p>
    </section>
  );
}
