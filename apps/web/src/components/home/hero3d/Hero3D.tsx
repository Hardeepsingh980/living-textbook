// The 3D hero on the page: mounts the scene, and tells it where the pointer is, how the phone is tilted, how far the
// page has scrolled, and whether it is on screen. Loaded with lazy() after the first paint (it pulls in three.js).
import { useEffect, useRef, type RefObject } from 'react';
import type { Tier } from '../../../three/support';
import { mountHero, type HeroScene } from './scene';

type Props = {
  tier: Tier;
  /** render the first frame and hold it (to make the still that stands in for this) */
  still: boolean;
  /** the element whose pointer moves lean the view (the picture's card) */
  pointerArea: RefObject<HTMLElement | null>;
  /** the scrolling page, and the hero section in it */
  scroller: RefObject<HTMLElement | null>;
  section: RefObject<HTMLElement | null>;
  /** starts closed and opens when it comes into view */
  opening?: boolean;
  onReady(): void;
  onFail(): void;
};

export default function Hero3D({ tier, still, pointerArea, scroller, section, opening = false, onReady, onFail }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef({ onReady, onFail }); latest.current = { onReady, onFail };

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let scene: HeroScene;
    try {
      scene = mountHero(el, { tier, still, opening, onReady: () => latest.current.onReady(), onLost: () => latest.current.onFail() });
    } catch (e) {
      console.warn('[home] the 3D picture did not start; showing the recording', e);
      latest.current.onFail();
      return;
    }
    const offs: (() => void)[] = [];

    // on screen and the tab is showing: awake. Else it holds still and the recording pauses.
    let seen = false;
    const awake = () => scene.setAwake(seen && !document.hidden);
    const io = new IntersectionObserver((es) => { seen = es[es.length - 1]!.isIntersecting; awake(); }, { threshold: opening ? 0.6 : 0.05 }); // a book that opens waits until it is well in view
    io.observe(el);
    document.addEventListener('visibilitychange', awake);
    offs.push(() => { io.disconnect(); document.removeEventListener('visibilitychange', awake); });

    // the pointer over the card leans the view; leaving it lets the view come back
    const area = pointerArea.current;
    if (area && !still) {
      const move = (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const r = area.getBoundingClientRect();
        scene.setPointer(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
      };
      const leave = () => scene.setPointer(0, 0);
      area.addEventListener('pointermove', move); area.addEventListener('pointerleave', leave);
      offs.push(() => { area.removeEventListener('pointermove', move); area.removeEventListener('pointerleave', leave); });
    }
    // the phone's tilt does the same (Android: iOS asks the reader first, so there the view only follows the scroll)
    if (!still && matchMedia('(pointer: coarse)').matches && typeof DeviceOrientationEvent !== 'undefined') {
      let rest: { b: number; g: number } | null = null;
      const tilt = (e: DeviceOrientationEvent) => {
        if (e.beta == null || e.gamma == null) return;
        if (!rest) rest = { b: e.beta, g: e.gamma };
        rest.b += (e.beta - rest.b) * 0.01; rest.g += (e.gamma - rest.g) * 0.01;
        scene.setPointer((e.gamma - rest.g) / 15, (e.beta - rest.b) / 15);
      };
      window.addEventListener('deviceorientation', tilt);
      offs.push(() => window.removeEventListener('deviceorientation', tilt));
    }
    // scrolling the hero away raises the view over the book
    const sc = scroller.current, sec = section.current;
    if (sc && sec && !still) {
      let frame = 0;
      const update = () => { frame = 0; const r = sec.getBoundingClientRect(); scene.setScroll(Math.max(0, Math.min(1, -r.top / Math.max(1, r.height * 0.8)))); };
      const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
      sc.addEventListener('scroll', onScroll, { passive: true });
      update();
      offs.push(() => { sc.removeEventListener('scroll', onScroll); if (frame) cancelAnimationFrame(frame); });
    }
    return () => { for (const off of offs) off(); scene.dispose(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tier, still, opening]);

  return <div ref={host} className="hm-stage3d-canvas" aria-hidden="true" />;
}
