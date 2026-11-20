// The homepage. In ten seconds a visitor should know what this is (a printed page that comes alive, with a tutor),
// see it happen (the hero plays a real lesson), and know what to do next (scan a page, or open the library).
// Below the hero: the journey in four steps, the library, search, every learner, stories, teachers, trust.
// "I am a student / I am a teacher" changes the words and the order: a teacher meets the class film first.
// The parts live in components/home; nothing here touches the lesson flow.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { QrModal } from '../components/QrModal';
import { SiteFooter } from '../components/SiteShell';
import { useReader } from '../lib/firebase';
import { navigate } from '../lib/nav';
import { getQuota, type Quota } from '../lib/api';
import { HomeHeader } from '../components/home/HomeHeader';
import { Hero } from '../components/home/Hero';
import { Journey } from '../components/home/Journey';
import { Shelf } from '../components/home/Shelf';
import { SearchDemo } from '../components/home/SearchDemo';
import { EveryLearner } from '../components/home/EveryLearner';
import { DeskModels } from '../components/home/DeskModels';
import { Stories } from '../components/home/Stories';
import { Teachers } from '../components/home/Teachers';
import { Trust, DevelopersLine, Closing } from '../components/home/Trust';
import { useAudience } from '../components/home/audience';
import { useReveal } from '../components/home/motion';
import { FALLBACK, type Showcase } from '../components/home/data';
import '../home.css';

const COARSE = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
const PHONE = COARSE || (typeof navigator !== 'undefined' && /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent));

type Props = { onScan: () => void; onPhoto: (file: File) => void; onOpen: (id: string) => void };

export function HomeView({ onScan, onPhoto }: Props) {
  const reader = useReader();
  const [audience, setAudience] = useAudience();
  const [quota, setQuota] = useState<Quota | null>(null);
  const [show, setShow] = useState<Showcase>(FALLBACK);
  const [qr, setQr] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  useReveal(rootRef);

  useEffect(() => { void getQuota().then(setQuota); }, [reader?.uid]);
  useEffect(() => {
    // the server's list replaces the built-in one; the parts keep their size, so nothing jumps when it lands
    fetch('/api/showcase').then((r) => (r.ok ? r.json() : null)).then((j: Partial<Showcase> | null) => {
      if (!j?.hero?.id) return;
      setShow((sc) => ({ ...sc, ...j, gallery: j.gallery?.length ? j.gallery : sc.gallery, stories: j.stories?.length ? j.stories : sc.stories } as Showcase));
    }).catch(() => { /* the built-in samples stay */ });
  }, []);

  // a phone opens the camera; a computer first offers the QR code that opens it on a phone
  const scan = () => { if (PHONE) onScan(); else setQr(true); };
  const main = audience === 'teacher' ? () => navigate('/app/new/chapter') : scan;
  const tryNote = !reader && quota ? (quota.remaining > 0 ? `${quota.remaining} free ${quota.remaining === 1 ? 'page' : 'pages'} left today without an account.` : 'No free pages left today. Sign in for more.') : '';

  // a teacher is shown the class film, the library by class and inclusion first; a student the journey first
  const journey = <Journey key="journey" audience={audience} show={show} scroller={rootRef} />;
  const shelf = <Shelf key="shelf" audience={audience} scroller={rootRef} />;
  const search = <SearchDemo key="search" />;
  const learner = <EveryLearner key="learner" />;
  const stories = <Stories key="stories" stories={show.stories} />;
  const teachers = <Teachers key="teachers" audience={audience} />;
  const desk = <DeskModels key="desk" />;
  const order: ReactNode[] = audience === 'teacher'
    ? [teachers, shelf, desk, learner, journey, search, stories]
    : [journey, shelf, desk, search, learner, stories, teachers];

  return (
    <main ref={rootRef} className={`hm paper for-${audience}`} id="top">
      <a className="skip-link" href="#start">Skip to the page</a>
      <HomeHeader audience={audience} onTeachers={() => { setAudience('teacher'); rootRef.current?.scrollTo({ top: 0 }); }} />
      <Hero audience={audience} onAudience={setAudience} onMain={main} onScan={scan} onPhoto={onPhoto} tryNote={tryNote} scroller={rootRef} />
      {order}
      <Trust />
      <DevelopersLine />
      <Closing onScan={scan} mainLabel="Scan a page" scroller={rootRef} />
      <SiteFooter />
      <QrModal open={qr} url={`${location.origin}/scan`} onClose={() => setQr(false)} onContinue={() => { setQr(false); onScan(); }} />
    </main>
  );
}
