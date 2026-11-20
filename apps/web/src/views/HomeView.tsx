// The homepage. One real page of a school book comes alive as the reader scrolls (components/home/Story.tsx): it moves,
// the tutor explains it and answers a question, then it stands up as a 3D model and other models follow. After the
// story (loaded on its own, after the first picture): the camera on your own book, the library, search, every learner,
// stories, teachers, trust and the last call. Nothing asks the visitor to choose anything first.
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { QrModal } from '../components/QrModal';
import { SiteFooter } from '../components/SiteShell';
import { useReader } from '../lib/firebase';
import { getQuota, type Quota } from '../lib/api';
import { HomeHeader } from '../components/home/HomeHeader';
import { Story } from '../components/home/Story';
import { useReveal } from '../components/home/motion';
import { FALLBACK, type Showcase } from '../components/home/data';
import '../home.css';

const HomeMore = lazy(() => import('../components/home/HomeMore'));

const COARSE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const PHONE = COARSE || (typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));

type Props = { onScan: () => void; onPhoto: (file: File) => void; onOpen: (id: string) => void };

export function HomeView({ onScan, onPhoto }: Props) {
  const reader = useReader();
  const [quota, setQuota] = useState<Quota | null>(null);
  const [show, setShow] = useState<Showcase>(FALLBACK);
  const [qr, setQr] = useState(false);
  // the rest of the page comes after the first picture, or at once when a link points into it
  const [more, setMore] = useState(() => !!location.hash && !['#start', '#alive', '#ask', '#stands-up', '#on-your-desk'].includes(location.hash));
  const rootRef = useRef<HTMLElement>(null);
  useReveal(rootRef);

  useEffect(() => { void getQuota().then(setQuota); }, [reader?.uid]);
  useEffect(() => {
    // the server's list replaces the built-in one; the parts keep their size, so nothing jumps when it lands
    fetch('/api/showcase').then((r) => (r.ok ? r.json() : null)).then((j: Partial<Showcase> | null) => {
      if (!j) return;
      setShow((sc) => ({ stories: j.stories?.length ? j.stories : sc.stories, lessons: typeof j.lessons === 'number' ? j.lessons : sc.lessons }));
    }).catch(() => { /* the built-in samples stay */ });
  }, []);
  useEffect(() => {
    if (more) return;
    const go = () => setMore(true);
    const t = window.setTimeout(go, 2500);
    const sc = rootRef.current;
    sc?.addEventListener('scroll', go, { once: true, passive: true });
    return () => { clearTimeout(t); sc?.removeEventListener('scroll', go); };
  }, [more]);
  // the page scrolls inside its own element: give it the keys (arrows, space, page down) from the start
  useEffect(() => { if (document.activeElement === document.body) rootRef.current?.focus({ preventScroll: true }); }, []);

  // a phone opens the camera; a computer first offers the QR code that opens it on a phone
  const scan = () => { if (PHONE) onScan(); else setQr(true); };
  const tryNote = !reader && quota ? (quota.remaining > 0 ? `${quota.remaining} free ${quota.remaining === 1 ? 'page' : 'pages'} left today without an account.` : 'No free pages left today. Sign in for more.') : '';

  return (
    <main ref={rootRef} className="hm home paper" id="top" tabIndex={-1}>
      <a className="skip-link" href="#start">Skip to the page</a>
      <HomeHeader onScan={scan} />
      <Story scroller={rootRef} onScan={scan} />
      {more ? (
        <Suspense fallback={<div className="hm-more-wait" />}>
          <HomeMore scroller={rootRef} show={show} onScan={scan} onPhoto={onPhoto} tryNote={tryNote} />
        </Suspense>
      ) : <div className="hm-more-wait" />}
      <SiteFooter />
      <QrModal open={qr} url={`${location.origin}/scan`} onClose={() => setQr(false)} onContinue={() => { setQr(false); onScan(); }} />
    </main>
  );
}
