// Step two of the journey: the same page, printed on the right and alive on the left, with the real renderer (the
// only one on the homepage). When it comes into view the page wakes up the way it does in the app: a pencil goes
// round the picture it found, then the living side sweeps in. The reader can drag the line, move one slider, read
// what the tutor says at each step, and try another page.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import type { ExperienceRecord } from '@living-book/scene';
import { ScenePreview } from '../ScenePreview';
import { Icon } from '../Icon';
import { Link } from '../../lib/nav';
import { useInView, useMotionOK } from './motion';
import { SHORT_TITLE, type GalleryItem, type Sample } from './data';

type Props = { first: Sample; pages: GalleryItem[]; onRecord?: (rec: ExperienceRecord) => void };

const REST = 62;    // where the dividing line rests: most of the picture alive, the text beside it still print
const ASLEEP = 3;

export function LivePage({ first, pages, onRecord }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const motionOK = useMotionOK();
  // ?wipe=<percent> holds the divider and ?sample=<id>&slider=<var> shows another saved page (both for recordings)
  const query = useRef(new URLSearchParams(location.search)).current;
  const fixed = Number(query.get('wipe')) || 0;
  const [id, setId] = useState(query.get('sample') || first.id);
  const [rec, setRec] = useState<ExperienceRecord | null>(null);
  const [step, setStep] = useState(0);
  const [pos, setPos] = useState(fixed || (motionOK ? ASLEEP : REST));
  const [phase, setPhase] = useState<'asleep' | 'waking' | 'awake'>(fixed || !motionOK ? 'awake' : 'asleep');
  const [stopped, setStopped] = useState(false);
  const [started, setStarted] = useState(false);
  const touched = useRef(!!fixed);
  const seen = useInView(ref, { once: true, threshold: 0.45 });
  const onRecordRef = useRef(onRecord); onRecordRef.current = onRecord;

  // the server may name another first page than the one this was drawn with
  useEffect(() => { if (!query.get('sample')) setId(first.id); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [first.id]);

  // waking up, once: the pencil goes round the picture, then the living side sweeps across
  useEffect(() => {
    if (!seen || phase !== 'asleep') return;
    if (!motionOK) { setPhase('awake'); if (!touched.current) setPos(REST); return; }
    setPhase('waking');
    let frame = 0;
    const timer = window.setTimeout(() => {
      const t0 = performance.now(), ms = 1700;
      const tick = (now: number) => {
        if (touched.current) { setPhase('awake'); return; }
        const k = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - k, 3);
        setPos(ASLEEP + (REST - ASLEEP) * e);
        if (k < 1) frame = requestAnimationFrame(tick); else setPhase('awake');
      };
      frame = requestAnimationFrame(tick);
    }, 1100);
    return () => { clearTimeout(timer); cancelAnimationFrame(frame); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);
  // motion was turned off while the page was still asleep: show it awake
  useEffect(() => { if (!motionOK && phase !== 'awake') { setPhase('awake'); if (!touched.current) setPos(REST); } }, [motionOK, phase]);

  const at = (clientX: number) => {
    const r = ref.current?.getBoundingClientRect(); if (!r) return;
    touched.current = true; setPhase('awake');
    setPos(Math.max(2, Math.min(98, ((clientX - r.left) / r.width) * 100)));
  };
  const nudge = (by: number) => { touched.current = true; setPhase('awake'); setPos((p) => Math.max(2, Math.min(98, p + by))); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); nudge(-4); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); nudge(4); }
    else if (e.key === 'Home') { e.preventDefault(); nudge(-100); }
    else if (e.key === 'End') { e.preventDefault(); nudge(100); }
  };
  const inControls = (t: EventTarget) => !!(t as HTMLElement).closest('.scene-preview-slider, .hm-wipe-play');

  const playing = !stopped && (motionOK || started);
  const sample = id === first.id ? first : undefined;
  const steps = rec?.scene.steps ?? [];
  const says = steps[step]?.narration ?? '';
  const box = rec?.quick.figures?.[0]?.box;
  const page = rec?.page;
  const title = rec?.quick.title ?? pages.find((p) => p.id === id)?.title ?? first.title;

  return (
    <div className="hm-live">
      <div ref={ref} className={`hm-wipe is-${phase}`} style={{ '--pos': `${pos}%` } as CSSProperties} role="group"
        aria-label={`${title}: the page alive on the left of the line, as printed on the right`}
        onPointerDown={(e) => { if (inControls(e.target)) return; e.currentTarget.setPointerCapture(e.pointerId); at(e.clientX); }}
        onPointerMove={(e) => { if (e.buttons && !inControls(e.target)) at(e.clientX); }}>
        <ScenePreview id={id} slider={query.get('slider') || sample?.slider || 'auto'} play={playing} className="hm-wipe-scene"
          onRecord={(r) => { setRec(r); setStep(0); onRecordRef.current?.(r); }} onStep={setStep} />
        {page && <img className="hm-wipe-print" src={page.imageUrl} alt="" draggable={false} style={{ clipPath: `inset(0 0 0 ${pos}%)` }} />}
        {page && box && (
          <svg className="hm-contour" viewBox={`0 0 ${page.w} ${page.h}`} preserveAspectRatio="none" aria-hidden="true">
            <path pathLength={1} d={roughBox(box)} />
          </svg>
        )}
        {phase === 'waking' && <span className="postit hm-wake-note" aria-hidden="true">Found the picture</span>}
        <div className="hm-wipe-handle" style={{ left: `${pos}%` }}>
          <button type="button" className="hm-wipe-knob" role="slider" aria-label="Compare: move the line between the living page and the printed page"
            aria-orientation="horizontal" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)} aria-valuetext={`${Math.round(pos)} percent of the page is alive`} onKeyDown={onKey}>
            <Icon name="knob" size={22} />
          </button>
        </div>
        <span className="postit hm-wipe-tag left" aria-hidden="true">alive</span>
        <span className="postit hm-wipe-tag right" aria-hidden="true">print</span>
        <button type="button" className="hm-clip-toggle hm-wipe-play" aria-label={playing ? 'Pause the lesson' : 'Play the lesson'}
          onPointerDown={(e) => e.stopPropagation()} onClick={() => { if (playing) setStopped(true); else { setStopped(false); setStarted(true); } }}>
          <Icon name={playing ? 'pause' : 'play'} size={18} />
        </button>
      </div>

      <p className="hm-says">
        <span className="hm-says-who"><Icon name="sound" size={18} /> The tutor says</span>
        <span key={`${id}-${step}`} className="hm-says-line">{says || 'The tutor explains the page one step at a time.'}</span>
      </p>

      <div className="hm-pages" role="group" aria-label="Try another page">
        <span className="hm-pages-lead">Try another page:</span>
        {pages.map((p) => (
          <button key={p.id} type="button" className={`hm-page-chip ${p.id === id ? 'is-on' : ''}`} aria-pressed={p.id === id}
            onClick={() => { if (p.id !== id) { setRec(null); setStep(0); setId(p.id); } }}>{SHORT_TITLE[p.id] ?? p.title}</button>
        ))}
      </div>
      <Link to={`/x/${id}`} className="link hm-live-open"><Icon name="mic" size={18} /> Open this lesson and talk to the tutor</Link>
    </div>
  );
}

/** A pencil line round a box, a little uneven, starting and ending past the same corner. */
function roughBox([x0, y0, x1, y1]: [number, number, number, number] | number[]): string {
  const a = x0! - 12, b = y0! - 10, c = x1! + 12, d = y1! + 10, w = c - a, h = d - b;
  return `M ${a + 8} ${b + 6} C ${a + w * 0.3} ${b - 8}, ${a + w * 0.7} ${b + 6}, ${c + 4} ${b - 2} C ${c + 10} ${b + h * 0.35}, ${c - 6} ${b + h * 0.7}, ${c + 2} ${d + 4} C ${a + w * 0.65} ${d + 12}, ${a + w * 0.3} ${d - 6}, ${a - 4} ${d + 2} C ${a - 10} ${b + h * 0.7}, ${a + 6} ${b + h * 0.3}, ${a + 2} ${b - 6} L ${a + 30} ${b + 2}`;
}
