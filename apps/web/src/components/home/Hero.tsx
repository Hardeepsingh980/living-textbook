// The first screen: who the page speaks to, what the product is, the two things to do, and the product at work
// (a real recording of a lesson, on a phone held over the book).
import { useRef } from 'react';
import { Link } from '../../lib/nav';
import { Icon } from '../Icon';
import { LoopClip } from './Clips';
import { MarkerUnderline, MarkerRing, ArrowNote, Scribbles } from './Doodles';
import { useMotionOK } from './motion';
import type { Audience } from './data';

const COPY: Record<Audience, { first: string; lede: string; main: string; mainIcon: string; second: string; secondTo: string; note: string }> = {
  student: {
    first: 'Your textbook,',
    lede: 'Point your phone at a page. The picture on the paper starts to move, and a tutor explains it out loud. Ask it anything about the page.',
    main: 'Scan a page', mainIcon: 'camera',
    second: 'Browse the books', secondTo: '/books',
    note: '',
  },
  teacher: {
    first: 'Any chapter,',
    lede: 'Turn a chapter into a short film for your class. Then every student points a phone at the same page: the picture moves and a tutor explains it.',
    main: 'Make a class film', mainIcon: 'film',
    second: 'Books by class', secondTo: '/books',
    note: 'You sign in with Google to make films. Students can scan pages without an account.',
  },
};

type Props = {
  audience: Audience;
  onAudience: (a: Audience) => void;
  onMain: () => void;
  onScan: () => void;   // teachers get the scanner as a second way in
  onPhoto: (file: File) => void;
  tryNote: string;      // how many pages are left today, for a visitor who is not signed in
};

export function Hero({ audience, onAudience, onMain, onScan, onPhoto, tryNote }: Props) {
  const copy = COPY[audience];
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <section className="hm-hero" id="start" aria-labelledby="hm-hero-title">
      <Scribbles />
      <div className="hm-hero-words">
        <AudienceSwitch value={audience} onChange={onAudience} />
        <h1 id="hm-hero-title">
          <span key={copy.first} className="hm-swap">{copy.first}</span><br />
          <span className="hm-alive">alive<MarkerUnderline /></span><span className="hm-bang">!</span>
        </h1>
        <p key={audience} className="hm-lede hm-swap">{copy.lede}</p>
        <p className="hm-for"><Icon name="school" size={18} /> For classes 1 to 12: NCERT books, and any printed page you have.</p>
      </div>
      <div className="hm-hero-actions">
        <button type="button" className="primary big" onClick={onMain}><Icon name={copy.mainIcon} size={26} /> {copy.main}</button>
        <Link to={copy.secondTo} className="secondary"><Icon name="library" size={20} /> {copy.second}</Link>
        <p className="hm-hero-note">
          {audience === 'student' ? (
            <>
              <button type="button" className="link" onClick={() => fileRef.current?.click()}><Icon name="upload" size={18} /> Use a photo</button>
              <input ref={fileRef} type="file" accept="image/*" hidden tabIndex={-1} onChange={(e) => { const f = e.target.files?.[0]; if (f) onPhoto(f); e.target.value = ''; }} />
              <span className="muted">{tryNote}</span>
            </>
          ) : (
            <>
              <button type="button" className="link" onClick={onScan}><Icon name="camera" size={18} /> Scan a page</button>
              <span className="muted">{copy.note}</span>
            </>
          )}
        </p>
      </div>
      <div className="hm-hero-stage-wrap">
        <Stage />
        <ArrowNote className="hm-hero-arrow">a real lesson</ArrowNote>
      </div>
    </section>
  );
}

/** "I am a student / I am a teacher": two radio buttons drawn as words, the chosen one circled in marker. */
function AudienceSwitch({ value, onChange }: { value: Audience; onChange: (a: Audience) => void }) {
  return (
    <fieldset className="hm-switch">
      <legend className="hm-sr">Who is this page for?</legend>
      <span className="hm-switch-lead" aria-hidden="true">I am a</span>
      {(['student', 'teacher'] as const).map((a) => (
        <label key={a} className={`hm-switch-opt ${value === a ? 'is-on' : ''}`}>
          <input type="radio" name="hm-audience" value={a} checked={value === a} onChange={() => onChange(a)} aria-label={`I am a ${a}`} />
          <span className="hm-switch-word">{a}</span>
          <MarkerRing />
        </label>
      ))}
      <span className="hm-sr" role="status">{value === 'teacher' ? 'This page now speaks to teachers.' : 'This page now speaks to students.'}</span>
    </fieldset>
  );
}

/** A photograph of the open book with a drawn phone floating above it, the app on its screen; under a mouse the
 *  phone and the book drift apart a little, the way a camera view separates from the table. */
function Stage() {
  const ref = useRef<HTMLDivElement>(null);
  const motionOK = useMotionOK();
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!motionOK || e.pointerType !== 'mouse') return;
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    el.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  };
  const leave = () => { const el = ref.current; if (el) { el.style.setProperty('--px', '0'); el.style.setProperty('--py', '0'); } };
  return (
    <div ref={ref} className="hm-stage" onPointerMove={move} onPointerLeave={leave}>
      <div className="hm-desk" />
      <div className="hm-phone-float">
        <div className="hm-phone">
          <span className="hm-phone-notch" aria-hidden="true" />
          <LoopClip src="/home/hero.mp4" poster="/home/hero.jpg" label="A page about resistors in series, alive on a phone screen: dots move along the printed circuit, the lamp glows, a note shows the total resistance and the tutor's words run below" className="hm-phone-screen" eager />
        </div>
      </div>
      <span className="postit hm-stage-badge"><span className="live-dot" aria-hidden="true" />AR: on your real book</span>
      <span className="postit hm-stage-title">Series combination of resistors</span>
    </div>
  );
}
