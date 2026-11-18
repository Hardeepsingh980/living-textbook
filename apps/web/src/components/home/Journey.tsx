// How it works, as a short story the reader scrolls through: point the phone, the page comes alive, ask the tutor,
// check what you learned. A pencil line runs down the side and is drawn as far as the reader has read. Each step
// draws itself when it arrives, and each visual is the real thing where one exists: real recordings of the app,
// the real renderer on a saved lesson, and the real "ask the page" preview.
import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { PhotoStack } from './PhotoStack';
import { LivePage } from './LivePage';
import { AskCard } from './AskCard';
import { CheckDemo } from './CheckDemo';
import { useInView, useMotionOK } from './motion';
import type { Audience, Showcase } from './data';

type Step = { title: string; line: string; note: string };
const STEPS: Record<Audience, Step[]> = {
  student: [
    { title: 'Point your phone at a page', line: 'Open the camera and hold it over any page of your book. It reads the page and finds the picture. The first words come in a few seconds, and the lesson is ready in about 15 seconds.', note: 'any printed page' },
    { title: 'Watch the picture come alive', line: 'The drawing on the paper starts to move. A pendulum swings, current flows, a dot runs along a graph. Notes stay pinned to the page while you move. Change a number and see what happens.', note: 'drawn on your page, not a video' },
    { title: 'Ask the tutor out loud', line: 'A tutor explains the page step by step, in a voice. Stop it at any time and ask your question. It answers from your page.', note: 'answers from this page' },
    { title: 'Check what you learned', line: 'Four quick questions from the same page show what stuck. Got one wrong? Tap "Explain it" and the tutor tells you why. Your progress page shows what to look at again.', note: 'four questions, one page' },
  ],
  teacher: [
    { title: 'Students point a phone at a page', line: 'Any page of the book you teach from. The app reads the page and finds the picture. The lesson is ready in about 15 seconds, and the next student who scans that page gets it at once.', note: 'the book you already use' },
    { title: 'The picture on the page comes alive', line: 'The figure on the paper starts to move, with notes pinned to it. Students change a number and see the result, at their own pace.', note: 'drawn on the page, not a video' },
    { title: 'Each student asks the tutor', line: 'A tutor explains the page in a voice and answers questions from that page only. Shy students ask what they would not ask in class.', note: 'answers from this page' },
    { title: 'A quiz checks what stuck', line: 'A short quiz from the same page. Each student sees their progress and what to look at again.', note: 'four questions, one page' },
  ],
};

type Props = { audience: Audience; show: Showcase; scroller: RefObject<HTMLElement | null> };

export function Journey({ audience, show, scroller }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const motionOK = useMotionOK();
  useRail(ref, scroller, motionOK);
  const steps = STEPS[audience];
  const visuals: ReactNode[] = [
    <PhotoStack key="point" />,
    <LivePage key="alive" first={show.hero} pages={show.gallery} />,
    <AskCard key="ask" sample={show.ask} />,
    <CheckDemo key="check" />,
  ];
  return (
    <section className="hm-section hm-journey" id="how" aria-labelledby="hm-journey-title">
      <header className="hm-head">
        <span className="postit hm-kicker">How it works</span>
        <h2 id="hm-journey-title">One page, four steps<span className="marker-dot">.</span></h2>
        <p className="hm-head-line">This is the real app at work on real pages. Try each part here.</p>
      </header>
      <div ref={ref} className="hm-steps-wrap">
        <span className="hm-rail" aria-hidden="true"><span className="hm-rail-ink" /></span>
        <ol className="hm-steps">
          {steps.map((s, i) => <JourneyStep key={i} n={i + 1} step={s}>{visuals[i]}</JourneyStep>)}
        </ol>
      </div>
    </section>
  );
}

function JourneyStep({ n, step, children }: { n: number; step: Step; children: ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const seen = useInView(ref, { once: true, threshold: 0.18 });
  return (
    <li ref={ref} className={`hm-step ${seen ? 'is-in' : ''}`}>
      <div className="hm-step-words">
        <span className="hm-step-n" aria-hidden="true">{n}</span>
        <h3><span className="hm-sr">Step {n}: </span>{step.title}</h3>
        <svg className="hm-step-line" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength={1} d="M3 8 C 50 3, 120 11, 197 5" /></svg>
        <p>{step.line}</p>
        <span className="postit hm-step-note" aria-hidden="true">{step.note}</span>
      </div>
      <div className="hm-step-visual">{children}</div>
    </li>
  );
}

/** The pencil line down the side is drawn as far as the reader has scrolled through the steps. One scroll listener,
 *  one style write per frame, and only a transform changes. */
function useRail(list: RefObject<HTMLDivElement | null>, scroller: RefObject<HTMLElement | null>, motionOK: boolean) {
  useEffect(() => {
    const el = list.current, sc = scroller.current; if (!el || !sc) return;
    if (!motionOK) { el.style.setProperty('--rail', '1'); return; }
    let frame = 0, near = false;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const view = sc.clientHeight || window.innerHeight;
      const k = Math.max(0, Math.min(1, (view * 0.6 - r.top) / Math.max(1, r.height)));
      el.style.setProperty('--rail', k.toFixed(3));
    };
    const onScroll = () => { if (near && !frame) frame = requestAnimationFrame(update); };
    // the listener works only while the steps are near the screen
    const io = new IntersectionObserver((es) => { near = es.some((e) => e.isIntersecting); if (near) onScroll(); }, { rootMargin: '200px' });
    io.observe(el);
    sc.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => { io.disconnect(); sc.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame); };
  }, [list, scroller, motionOK]);
}
