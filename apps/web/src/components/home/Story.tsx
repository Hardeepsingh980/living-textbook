// The homepage's story: one real page of a school book, on one stage that stays in place while the reader scrolls.
//
//   start        the page lies on the desk and its printed circuit is already moving (the real lesson, real renderer)
//   alive        scrolling walks the lesson's steps on the paper; the camera follows the step's figure
//   ask          a question is typed, the tutor's tool changes the circuit (four cells), and the answer is shown
//   stands-up    the printed circuit stands up off the page as the real 3D desk model
//   on-your-desk other desk models take its place, one after another
//
// Every part is a real <section> with a heading and the words of what the stage shows, so a link or a screen reader
// meets the same story; the stage itself is a picture (aria-hidden). Where motion is not wanted, or the reader has made
// the text large, the parts are read as still pictures in the flow of the page; on a device that cannot draw 3D the
// models are their stored pictures.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Link } from '../../lib/nav';
import { Icon } from '../Icon';
import { MarkerUnderline } from './Doodles';
import { useMotionOK } from './motion';
import { useA11y } from '../../lib/a11y';
import { useHome3d } from './use3d';
import { OHM, STEPS, ASK_STEP, QUESTION, answerFor, ohmRecord, loadRenderer, PageLesson, type Step } from './lesson';
import { deskPoster, deskUrl } from '../../desk/links';
import type { DeskMeta } from '../../desk/types';
import type { DeskView } from './desk3d';
import { meta as circuit } from '../../desk/models/circuit.meta';
import { meta as seasons } from '../../desk/models/seasons.meta';
import { meta as heart } from '../../desk/models/heart.meta';
import { meta as dna } from '../../desk/models/dna.meta';
import { meta as solar } from '../../desk/models/solar-system.meta';
import { meta as volcano } from '../../desk/models/volcano.meta';

/** The circuit of the page first, then the parade. */
const MODELS: DeskMeta[] = [circuit, seasons, heart, dna, solar, volcano];
const PARADE = MODELS.slice(1);
const NAME: Record<string, string> = { seasons: 'seasons', heart: 'heart', dna: 'DNA', 'solar-system': 'solar system', volcano: 'volcano', circuit: 'circuit' };
/** How many desk models there are: one build file each (counted at build time, without loading any). */
export const MODEL_COUNT = Object.keys(import.meta.glob(['../../desk/models/*.ts', '!../../desk/models/*.meta.ts'])).length;

/** The parts of the story and how long each one lasts, in screens of scrolling. */
const BEATS = [
  { id: 'start', len: 1 },
  { id: 'alive', len: 3 },
  { id: 'ask', len: 1.8 },
  { id: 'stands-up', len: 1.5 },
  { id: 'on-your-desk', len: 3 },
] as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const smooth = (a: number, b: number, v: number) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
const backOut = (k: number) => { const c = 1.6; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };

/** What the words of the story show at a point of the scroll (changes only now and then: React state). */
type View = { beat: number; step: number; typed: number; phase: 'none' | 'typing' | 'thinking' | 'answer'; said: number; model: number };
const SAME = (a: View, b: View) => a.beat === b.beat && a.step === b.step && a.typed === b.typed && a.phase === b.phase && a.said === b.said && a.model === b.model;

/** The share of a part during which its card is alone on the screen (after it, the next card comes up): what the part
 *  shows happens in this share. */
const SHOWN = 0.84;
/** where the lesson's steps change, and where the models change, in the story's progress */
const stepAt = (s: number) => Math.min(STEPS.length - 1, Math.floor(((s - 1) / SHOWN) * STEPS.length));
const modelAt = (s: number) => ((s - 4) / SHOWN) * PARADE.length;
const ANSWERED = 0.34;

function viewAt(s: number, answerLen: number): View {
  const beat = clamp(Math.floor(s), 0, BEATS.length - 1), p = s - beat;
  const step = s < 1 ? 0 : s < 2 ? stepAt(s) : ASK_STEP;
  let phase: View['phase'] = 'none', typed = 0, said = 0;
  if (beat === 2) {
    if (p >= ANSWERED) { phase = 'answer'; typed = QUESTION.length; said = Math.round(answerLen * clamp((p - ANSWERED) / 0.26)); }
    else if (p >= 0.24) { phase = 'thinking'; typed = QUESTION.length; }
    else if (p >= 0.03) { phase = 'typing'; typed = Math.round(QUESTION.length * clamp((p - 0.03) / 0.2)); }
  }
  const model = s < 4 ? 0 : 1 + Math.min(PARADE.length - 1, Math.floor(modelAt(s)));
  return { beat, step, typed, phase, said, model };
}

type Props = { scroller: RefObject<HTMLElement | null>; onScan: () => void };

export function Story({ scroller, onScan }: Props) {
  const motionOK = useMotionOK();
  const [tier, fail3d] = useHome3d();
  // with large text the words need the whole screen: the story is read as still pictures beside its words
  const bigText = useA11y((st) => st.profile.textScale >= 1.4);
  const still = !motionOK || bigText;
  const [steps, setSteps] = useState<Step[]>(STEPS);
  const [volts, setVolts] = useState(6);
  const answer = answerFor(volts);
  const [view, setView] = useState<View>(() => viewAt(0, answer.length));
  const [alive, setAlive] = useState(false);
  const [lessonFailed, setLessonFailed] = useState(false);
  const [deskReady, setDeskReady] = useState(false);
  const [deskWanted, setDeskWanted] = useState(false);

  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const deskHost = useRef<HTMLDivElement>(null);
  const talk = useRef<HTMLDivElement>(null);
  const heroCopy = useRef<HTMLDivElement>(null);
  const beats = useRef<(HTMLElement | null)[]>([]);
  const lesson = useRef<PageLesson | null>(null);
  const desk = useRef<DeskView | null>(null);
  const answerLen = useRef(answer.length); answerLen.current = answer.length;
  const deskWantedRef = useRef(false);

  // the stored lesson's own words replace the built-in copy when the record comes
  useEffect(() => {
    let gone = false;
    ohmRecord().then((rec) => { if (!gone && rec.scene.steps.length === STEPS.length) setSteps(rec.scene.steps.map((st) => ({ title: st.title ?? '', say: st.narration ?? '' }))); }).catch(() => {});
    return () => { gone = true; };
  }, []);

  // the lesson on the page: started right after the first paint, unless the reader wants things still
  const drawLesson = !still && tier !== 'plain' && !lessonFailed;
  useEffect(() => {
    const c = canvas.current;
    if (!drawLesson || !c) return;
    const coarse = matchMedia('(pointer: coarse)').matches;
    const l = new PageLesson(c, { resolution: 1, maxFps: coarse ? 45 : 60, onAlive: () => { setAlive(true); setVolts(l.volts); }, onFail: () => setLessonFailed(true) });
    lesson.current = l;
    tick.current?.();
    return () => { l.dispose(); if (lesson.current === l) lesson.current = null; setAlive(false); };
  }, [drawLesson]);
  // with motion wanted, the renderer's code is fetched at once (it is the first picture)
  useEffect(() => { if (!still) void loadRenderer().catch(() => {}); }, [still]);

  // the 3D models: fetched when the reader comes near them, drawn only on a device that can
  const draw3d = !still && (tier === 'full' || tier === 'light') && deskWanted;
  useEffect(() => {
    const host = deskHost.current;
    if (!draw3d || !host) return;
    let gone = false, view: DeskView | null = null;
    import('./desk3d').then(({ mountDesk }) => {
      if (gone) return;
      try {
        view = mountDesk(host, MODELS, {
          tier, onReady: () => setDeskReady(true), onLost: () => { setDeskReady(false); fail3d(); },
          values: { circuit: { cells: 4 } }, steps: { circuit: 4 },
        });
        desk.current = view;
        tick.current?.();
      } catch (e) { console.warn('[home] the desk models did not start; showing their pictures', e); fail3d(); }
    }).catch(() => fail3d());
    return () => { gone = true; view?.dispose(); if (desk.current === view) desk.current = null; setDeskReady(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draw3d, tier]);

  // ---- the scroll drives the stage
  const tick = useRef<(() => void) | null>(null);
  useLayoutEffect(() => {
    // (the scroller's own ref is set after this part's layout effects have run: find it from here)
    const st = stage.current, rt = root.current, sc = scroller.current ?? rt?.closest<HTMLElement>('.hm') ?? null;
    if (still || !sc || !st || !rt) { tick.current = null; return; }
    let cardEls: (HTMLElement | null)[] = [], cardHs: number[] = [];
    let starts: number[] = [], end = 1, W = 1, H = 1, wide = false, heroBottom = 260, pageBottom = 500, deskBottom = 500;
    let sNow = -1, sWant = 0, frame = 0, last = 0, spin = 0;
    const measure = () => {
      const top = sc.getBoundingClientRect().top - sc.scrollTop;
      W = st.clientWidth; H = st.clientHeight; wide = W >= 900;
      // on a phone each part's card rests at the bottom of the screen: the stage uses the room above the cards
      const cards = beats.current.map((b) => b?.querySelector<HTMLElement>('.st-card') ?? null);
      const cardH = cards.map((c) => { if (!c) return 0; const h = c.offsetHeight; c.style.setProperty('--card-h', `${h}px`); return h; });
      cardEls = cards; cardHs = cardH;
      pageBottom = H - Math.max(cardH[1] ?? 0, cardH[2] ?? 0, cardH[3] ?? 0) - 20;
      deskBottom = H - Math.max(cardH[3] ?? 0, cardH[4] ?? 0) - 20;
      const tops = beats.current.map((b) => (b ? b.getBoundingClientRect().top - top : 0));
      const lastBeat = beats.current[beats.current.length - 1];
      // a part begins when its card comes to rest (the middle of the screen on a computer, its place at the bottom on a phone)
      // (a card is the first thing in its part, under the part's top padding; its own offsetTop moves while it is stuck)
      const pads = beats.current.map((b) => (b ? parseFloat(getComputedStyle(b).paddingTop) || 0 : 0));
      starts = tops.map((t, i) => (i === 0 ? 0 : t + pads[i]! - (wide ? H * 0.5 : H - cardH[i]! - 10)));
      end = lastBeat ? lastBeat.getBoundingClientRect().top - top + lastBeat.offsetHeight - H : starts[starts.length - 1]! + H;
      const hc = heroCopy.current;
      heroBottom = hc ? hc.offsetTop + hc.offsetHeight : 260;
      // the models' window: where the page is read
      const a = readArea(true);
      if (deskHost.current) Object.assign(deskHost.current.style, { left: `${a.x}px`, top: `${a.y}px`, width: `${a.w}px`, height: `${a.h}px` });
      // the question and the answer: over the reading place, clear of the cards
      if (talk.current && !wide) talk.current.style.height = `${Math.max(160, pageBottom - 82)}px`;
    };
    const progress = () => {
      const y = sc.scrollTop;
      for (let i = starts.length - 1; i >= 0; i--) {
        if (y >= starts[i]!) {
          const next = i + 1 < starts.length ? starts[i + 1]! : end;
          return i + clamp((y - starts[i]!) / Math.max(1, next - starts[i]!), 0, i + 1 < starts.length ? 0.9999 : 1);
        }
      }
      return 0;
    };
    // where the page lies: under the headline at first, then large in the reading place (the right side on a computer)
    const sideX = () => { const margin = Math.max(24, (W - 1280) / 2); const col = Math.min(460, W * 0.4); return margin + col + 40; };
    const readArea = (forDesk = false) => wide
      ? { x: sideX(), y: 88, w: W - sideX() - Math.max(24, (W - 1280) / 2), h: H - 88 - 28 }
      : { x: 10, y: 70, w: W - 20, h: Math.max(200, (forDesk ? deskBottom : pageBottom) - 70) };
    // (leaning back on the desk, its lower edge comes forward: on a computer it is given room for that)
    const heroArea = () => wide ? { ...readArea(), y: 104, h: H - 104 - 76 } : { x: -4, y: heroBottom + 4, w: W + 8, h: Math.max(200, H - heroBottom - 14) };

    const apply = (s: number, dt: number) => {
      const r = readArea(), h0 = heroArea();
      const heroK = 1 - smooth(0.2, 0.95, s);
      const area = { x: lerp(r.x, h0.x, heroK), y: lerp(r.y, h0.y, heroK), w: lerp(r.w, h0.w, heroK), h: lerp(r.h, h0.h, heroK) };
      // the camera on the page: the whole page, then the step's figure (the circuit; the table for the last step)
      const zoom = smooth(0.45, 1.15, s) * (1 - smooth(2.9, 3.3, s));
      const toTable = smooth(1 + (SHOWN * 3.55) / STEPS.length, 1 + (SHOWN * 4.1) / STEPS.length, s) * (1 - smooth(1.97, 2.12, s));
      // while the question is asked, the view takes in the notes above the circuit (the cells and the voltage)
      const toAsk = smooth(1.97, 2.12, s);
      const f = OHM.figure.map((v, i) => lerp(lerp(v, OHM.table[i]!, toTable), OHM.ask[i]!, toAsk));
      const kFull = Math.min(area.w / OHM.w, area.h / OHM.h);
      // (a computer's wide window shows the figure with the page round it; a phone fills its screen with the figure)
      const fill = wide ? 0.66 : 0.96;
      const kFocus = Math.min((area.w * fill) / (f[2]! - f[0]!), (area.h * 0.92) / (f[3]! - f[1]!), kFull * (wide ? 1.45 : 2.7), 1.3);
      const k = lerp(kFull, Math.max(kFull, kFocus), zoom);
      const cx = lerp(OHM.w / 2, (f[0]! + f[2]!) / 2, zoom), cy = lerp(OHM.h / 2, (f[1]! + f[3]!) / 2, zoom);
      const lift = smooth(3.02, 3.62, s);
      // under the headline on a phone the page hangs from the top of its place (no gap under the words)
      const ay = wide ? 0.5 : lerp(0.5, 0, heroK);
      const x = area.x + area.w / 2 - cx * k, y = area.y + (area.h - OHM.h * kFull) * ay + OHM.h * kFull / 2 - cy * k + lift * area.h * 0.18;
      if (page.current) page.current.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${k.toFixed(4)})`;
      // on the desk at first (leaning back, turned a little), flat to read, and lying down as the model stands up
      const lean = lerp(wide ? 16 : 12, 0, smooth(0.2, 0.9, s)) + lift * 64;
      const turn = lerp(wide ? -4 : -2.5, -0.8, smooth(0.2, 0.9, s));
      if (sheet.current) {
        sheet.current.style.transform = `perspective(2600px) rotateX(${lean.toFixed(2)}deg) rotateZ(${turn.toFixed(2)}deg)`;
        sheet.current.style.opacity = (1 - smooth(0.45, 0.95, lift)).toFixed(3);
      }
      st.style.setProperty('--desk', smooth(2.92, 3.2, s).toFixed(3));
      st.dataset.at = s.toFixed(3); // where the story is (for checks and recordings)
      st.style.setProperty('--hero', heroK.toFixed(3));

      // the models
      let index = 0, grow = 0, up = 0;
      if (s < 4) { grow = smooth(2.96, 3.18, s) * (1 - smooth(3.86, 3.99, s)); up = smooth(3.08, 3.7, s); }
      else {
        const k5 = modelAt(s), n = Math.min(PARADE.length - 1, Math.floor(k5)), local = k5 - n;
        index = 1 + n; up = 1;
        grow = backOut(smooth(0, 0.22, local)) * (n === PARADE.length - 1 ? 1 : 1 - smooth(0.84, 0.99, local));
      }
      spin += dt * 0.22;
      desk.current?.set({ index, grow, lift: up, yaw: (s - 3) * 1.7 + spin, awake: s > 2.75 && s < 5.05 });
      st.style.setProperty('--grow', clamp(grow).toFixed(3));

      // on a phone a card that has done its part fades as it goes up over the picture
      if (!wide) {
        const top0 = sc.getBoundingClientRect().top;
        for (let i = 1; i < cardEls.length; i++) {
          const c = cardEls[i]; if (!c) continue;
          const r = c.getBoundingClientRect(), rest = top0 + H - cardHs[i]! - 10;
          const o = r.top < rest - 1 ? clamp(1 - (rest - r.top) / (cardHs[i]! * 0.6)).toFixed(2) : '';
          if (c.style.opacity !== o) c.style.opacity = o;
        }
      }

      // the lesson: the step, the question, and whether it needs to draw at all
      const v = viewAt(s, answerLen.current);
      lesson.current?.set({ step: v.step, asked: s >= 2 + ANSWERED && s < 3.7, running: s < 3.55 });
      setView((old) => (SAME(old, v) ? old : v));
      if (s > 2.2 && !deskWantedRef.current) { deskWantedRef.current = true; setDeskWanted(true); }
    };

    const loop = (ms: number) => {
      frame = 0;
      const dt = last ? Math.min(0.1, (ms - last) / 1000) : 0;
      last = ms;
      sWant = progress();
      // a big jump (a link, the End key) is not played through: the stage goes straight there
      if (sNow < 0 || Math.abs(sWant - sNow) > 1.2) sNow = sWant;
      else sNow += (sWant - sNow) * (1 - Math.exp(-dt * 9));
      if (Math.abs(sWant - sNow) < 0.0005) sNow = sWant;
      apply(sNow, dt);
      // keep going while the stage is catching up, or while the models turn by themselves
      if (sNow !== sWant || (sNow > 2.75 && sNow < 5.05)) frame = requestAnimationFrame(loop); else last = 0;
    };
    const kick = () => { if (!frame) frame = requestAnimationFrame(loop); };
    tick.current = kick;
    const ro = new ResizeObserver(() => { measure(); kick(); });
    ro.observe(st); ro.observe(rt);
    for (const b of beats.current) { const c = b?.querySelector('.st-card'); if (c) ro.observe(c); }
    measure();
    // placed before the first paint, so the page never shows anywhere else first
    sNow = progress(); apply(sNow, 0);
    sc.addEventListener('scroll', kick, { passive: true });
    kick();
    return () => { sc.removeEventListener('scroll', kick); ro.disconnect(); if (frame) cancelAnimationFrame(frame); tick.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, scroller]);

  const cur = steps[view.step] ?? STEPS[view.step]!;
  const model = MODELS[view.model]!;
  const plainModels = tier === 'plain' || !deskReady;
  const caption = view.beat <= 1 ? cur.say : '';

  return (
    <div ref={root} className={`st ${still ? 'is-still' : ''} beat-${view.beat}`} style={{ '--beats': BEATS.reduce((a, b) => a + b.len, 0) } as CSSProperties}>
      {!still && (
        <div ref={stage} className={`st-stage ${alive ? 'is-alive' : ''}`} aria-hidden="true">
          <div ref={page} className="st-page">
            <div ref={sheet} className="st-sheet">
              <img className="st-print" src={OHM.image} width={OHM.w} height={OHM.h} alt="" fetchPriority="high" decoding="async" draggable={false} />
              <canvas ref={canvas} className="st-live" />
              <svg className="st-found" viewBox={`0 0 ${OHM.w} ${OHM.h}`} preserveAspectRatio="none"><path pathLength={1} d={roughBox(OHM.figure)} /></svg>
              <span className="postit st-found-note">Found the picture</span>
              <span className="postit st-page-tag">Science, class 10, page 175</span>
              {caption && <p className="st-caption"><span className="st-caption-who"><Icon name="sound" size={22} /> Tutor</span> <span key={caption} className="st-caption-line">{caption}</span></p>}
            </div>
          </div>
          <div ref={talk} className={`st-talk phase-${view.phase}`}>
            <p className="st-bubble you">{QUESTION.slice(0, view.typed)}{view.phase === 'typing' && <span className="caret" />}</p>
            <p className="st-bubble tutor"><span className="st-bubble-room">{answer}</span><span className="st-bubble-ink">{view.phase === 'thinking' ? <span className="st-dots"><i /><i /><i /></span> : answer.slice(0, view.said)}</span></p>
          </div>
          <div ref={deskHost} className={`st-desk ${deskReady ? 'is-3d' : ''}`}>
            {plainModels && MODELS.map((m, i) => (
              <img key={m.id} className={`st-poster ${i === view.model ? 'is-on' : ''}`} src={deskPoster(m.id)} alt="" loading="lazy" decoding="async" width={960} height={720} />
            ))}
          </div>
          {view.beat >= 3 && <span key={model.id} className="postit st-model-tag">{model.title}</span>}
          <span className="st-cue"><Icon name="down" size={22} /> Scroll</span>
        </div>
      )}

      <div className="st-beats">
        <section id="start" ref={(el) => { beats.current[0] = el; }} className="st-beat st-hero" style={{ '--len': BEATS[0].len } as CSSProperties} aria-labelledby="st-title">
          <div ref={heroCopy} className="st-hero-copy">
            <h1 id="st-title">Your textbook, <span className="st-alive">alive<MarkerUnderline /></span>!</h1>
            <p className="st-lede">A page of your book moves, talks and answers your questions. Here is one. Scroll.</p>
            <div className="st-hero-actions">
              <button type="button" className="primary" onClick={onScan}><Icon name="camera" size={24} /> Scan a page</button>
              <Link to="/books" className="secondary"><Icon name="library" size={20} /> Browse the books</Link>
            </div>
          </div>
          {still && <Still kind="page" />}
        </section>

        <section id="alive" ref={(el) => { beats.current[1] = el; }} className="st-beat" style={{ '--len': BEATS[1].len } as CSSProperties} aria-labelledby="st-alive-title">
          <div className="st-card">
            <h2 id="st-alive-title">The picture on the page moves<span className="marker-dot">.</span></h2>
            <p>A real page from the class 10 Science book. As you scroll, the lesson goes one step at a time, right on the paper, and the tutor explains each step.</p>
            <ol className="st-steps">
              {steps.map((st, i) => (
                <li key={i} className={i === view.step && view.beat === 1 ? 'is-on' : ''}>
                  <b><span className="st-stepno">Step {i + 1} of {steps.length}:</span> {st.title}</b>
                  <span className="st-say"><Icon name="sound" size={18} /> {st.say}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="ask" ref={(el) => { beats.current[2] = el; }} className="st-beat" style={{ '--len': BEATS[2].len } as CSSProperties} aria-labelledby="st-ask-title">
          <div className="st-card">
            <h2 id="st-ask-title">Ask it anything<span className="marker-dot">.</span></h2>
            <p>Stop the tutor and ask your own question. It answers from your page, and changes the picture to show you.</p>
            <div className="st-qa">
              <p><b>A student asks:</b> {QUESTION}</p>
              <p><b>The tutor adds a cell and says:</b> {answer}</p>
            </div>
            <p className="fineprint muted">In the app you ask out loud, and the tutor answers in a voice.</p>
          </div>
        </section>

        <section id="stands-up" ref={(el) => { beats.current[3] = el; }} className="st-beat" style={{ '--len': BEATS[3].len } as CSSProperties} aria-labelledby="st-up-title">
          <div className="st-card">
            <h2 id="st-up-title">Then it stands up off the page<span className="marker-dot">.</span></h2>
            <p>The same circuit, in 3D: the cells, the meters and the moving electrons. Turn it round, add cells, and watch the meters change.</p>
          </div>
          {still && <Still kind="model" model={circuit} />}
        </section>

        <section id="on-your-desk" ref={(el) => { beats.current[4] = el; }} className="st-beat" style={{ '--len': BEATS[4].len } as CSSProperties} aria-labelledby="st-desk-title">
          <div className="st-card">
            <h2 id="st-desk-title">{MODEL_COUNT} ideas you can put on your desk<span className="marker-dot">.</span></h2>
            <p>Each one moves and has a short lesson. The tutor can turn it and point at its parts while it explains.</p>
            <ul className="st-models">
              {PARADE.map((m, i) => (
                <li key={m.id} className={view.beat === 4 && view.model === i + 1 ? 'is-on' : ''}>
                  <b>{m.title}</b> <span>{m.blurb}</span>
                </li>
              ))}
            </ul>
            <p className="st-ar"><Icon name="camera" size={20} /> Point your phone at a desk or the floor and tap. The model stands there, and you can walk round it.</p>
            <a className="primary st-try" href={deskUrl(view.model > 0 ? model : solar)}><Icon name="shapes" size={22} /> Put the {NAME[view.model > 0 ? model.id : 'solar-system']} on my desk</a>
          </div>
          {still && <Still kind="parade" />}
        </section>
      </div>
    </div>
  );
}

/** The story as still pictures: what the stage shows at each part, for a reader who wants nothing to move. */
function Still({ kind, model }: { kind: 'page' | 'model' | 'parade'; model?: DeskMeta }) {
  if (kind === 'page') {
    return (
      <figure className="st-still st-still-page">
        <img src={OHM.image} width={OHM.w} height={OHM.h} alt="Page 175 of the class 10 Science book (NCERT): section 11.4, Ohm's law, with the circuit of cells, a key, an ammeter, a voltmeter and the nichrome wire XY, and the table of readings below it." loading="lazy" decoding="async" />
      </figure>
    );
  }
  if (kind === 'model' && model) {
    return <figure className="st-still"><img src={deskPoster(model.id)} width={960} height={720} alt={`The 3D model: ${model.title}. ${model.blurb}`} loading="lazy" decoding="async" /></figure>;
  }
  return (
    <ul className="st-still st-still-grid">
      {PARADE.map((m) => (
        <li key={m.id}><a href={deskUrl(m)}><img src={deskPoster(m.id)} width={960} height={720} alt="" loading="lazy" decoding="async" /><span>{m.title}</span></a></li>
      ))}
    </ul>
  );
}

/** A pencil line round a box, a little uneven, starting and ending past the same corner. */
function roughBox([x0, y0, x1, y1]: readonly number[]): string {
  const a = x0! - 14, b = y0! - 12, c = x1! + 14, d = y1! + 12, w = c - a, h = d - b;
  return `M ${a + 8} ${b + 6} C ${a + w * 0.3} ${b - 8}, ${a + w * 0.7} ${b + 6}, ${c + 4} ${b - 2} C ${c + 10} ${b + h * 0.35}, ${c - 6} ${b + h * 0.7}, ${c + 2} ${d + 4} C ${a + w * 0.65} ${d + 12}, ${a + w * 0.3} ${d - 6}, ${a - 4} ${d + 2} C ${a - 10} ${b + h * 0.7}, ${a + 6} ${b + h * 0.3}, ${a + 2} ${b - 6} L ${a + 30} ${b + 2}`;
}
