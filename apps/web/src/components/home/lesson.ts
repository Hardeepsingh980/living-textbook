// The real lessons of real pages, played by the real renderer (render/SceneRenderer, PixiJS) inside the homepage's
// drawn phone, and moved by the scroll instead of a clock: the story asks for a step, or for the visitor's question to
// be answered, and this file makes the lesson show it. The question is answered with the same tool the live tutor
// uses (`set_parameter` in packages/scene/src/tools.ts); no model is called.
//
// The first page's record is fetched as soon as this file is loaded (with the homepage), and the renderer right after
// the first paint, so the page in the phone moves within a moment of opening. The other pages' lessons are fetched
// only when their part of the page comes near.
import type { ExperienceRecord } from '@living-book/scene';
import type { SceneRenderer } from '../../render/SceneRenderer';
import { getExperience } from '../../lib/api';

/** A library page with its stored lesson, as the homepage shows it. Boxes are in the lesson's page units. */
export type LessonPage = {
  lesson: string;
  pageId: string;
  /** the page as printed (the lesson's own page picture) */
  image: string;
  w: number; h: number;
  /** the printed figure the camera finds, and where the tutor's words are shown on a small screen */
  figure: readonly [number, number, number, number];
  /** what the tag on the page says (the book, its class, the printed page number) */
  tag: string;
  /** what the page is about, for words beside the picture and for screen readers */
  about: string;
};

/** Science, class 10, chapter 11, page 175: "11.4 Ohm's law". The library page jesc1-11-005 and its lesson. */
export const OHM = {
  lesson: '3a05e32b-86b0-4c1b-8de3-23ff38a7aa1c',
  pageId: 'jesc1-11-005',
  /** the page image of the lesson, kept with the site so the first picture does not wait for the API (the same
   *  pixels as /api/files/<lesson>/page.jpg, 1000 x 1363) */
  image: '/home/ohm-page-1000.webp',
  w: 1000, h: 1363,
  /** where the circuit and the table of readings are on the page (the lesson's own figure boxes) */
  figure: [513, 587, 903, 836] as const,
  table: [137, 1002, 866, 1197] as const,
  /** the circuit with the lesson's two notes above it (the number of cells, the voltage) */
  ask: [513, 380, 903, 836] as const,
  tag: 'Science, class 10, page 175',
  about: "Section 11.4, Ohm's law: a circuit of cells, a key, an ammeter, a voltmeter and a wire XY, and a table of readings.",
};

/** Other books' pages, for "any book" and the library. Each lesson was made ahead of time for the library; the
 *  figure boxes are the lessons' own (record.quick.figures). Chosen because their first seconds move clearly. */
export const PAGES: Record<'physics' | 'timezones' | 'eclipse' | 'parabola', LessonPage> = {
  physics: {
    lesson: '5136aac3-6822-4eae-9cf9-5bf970541dc9', pageId: 'openstax-physics-05-028',
    image: '/api/files/5136aac3-6822-4eae-9cf9-5bf970541dc9/page.jpg', w: 1000, h: 1294,
    figure: [235, 97, 775, 433], tag: 'Physics, an open college book, page 178',
    about: 'Projectiles: a ball flies along its curve, and its height, time and range are counted as it goes.',
  },
  timezones: {
    lesson: 'a3e22b0d-815a-4112-bbff-44a4fb266400', pageId: 'fees1-01-020',
    image: '/api/files/a3e22b0d-815a-4112-bbff-44a4fb266400/page.jpg', w: 1000, h: 1319,
    figure: [138, 508, 862, 1082], tag: 'Social science, class 6, page 20',
    about: 'Time zones: the sun moves across the map of longitudes, and the clock changes one hour for every 15 degrees.',
  },
  eclipse: {
    lesson: '954284b0-52a2-425d-9e0d-453b4a51b2a1', pageId: 'gecu1-12-013',
    image: '/api/files/954284b0-52a2-425d-9e0d-453b4a51b2a1/page.jpg', w: 1000, h: 1322,
    figure: [114, 139, 735, 427], tag: 'Science, class 7, page 181',
    about: "A solar eclipse: the Moon moves between the Sun and the Earth, and its shadow travels across the Earth.",
  },
  parabola: {
    lesson: 'e54b9d55-4668-4591-8bb9-223c7ede4657', pageId: 'jemh1-02-004',
    image: '/api/files/e54b9d55-4668-4591-8bb9-223c7ede4657/page.jpg', w: 1000, h: 1462,
    figure: [412, 399, 903, 1104], tag: 'Mathematics, class 10, page 13',
    about: 'A parabola: each pair from the table becomes a point, and a dot runs along the curve to where it crosses the x-axis.',
  },
};

export type Step = { title: string; say: string };
/** The lesson's steps as stored (scene.steps: title and narration). The record replaces these when it comes; they are
 *  here so the words are on the page at once, and for a visitor whose device draws no lesson. */
export const STEPS: Step[] = [
  { title: 'One cell in the circuit', say: 'Start with one 1.5 V cell connected to the nichrome wire XY.' },
  { title: 'Measure the current', say: 'Close key K and note the current I in the ammeter.' },
  { title: 'Measure potential difference', say: 'Read the voltmeter V connected across the nichrome wire XY.' },
  { title: 'Add more cells', say: 'Connect two, three, or four cells. Higher voltage drives faster current.' },
  { title: 'Record and compare', say: 'Tabulate V and I for each trial, then find the ratio V/I.' },
];
/** The step during which the question is asked: three cells are in the circuit then. */
export const ASK_STEP = 3;
export const QUESTION = 'What if I use four cells?';
/** The tutor's answer, written from what the tool reports (the voltage it worked out for four cells). */
export const answerFor = (volts: number) =>
  `With four cells the voltage is ${volts.toFixed(1)} V, four times one cell. The current grows just as much, so V divided by I stays the same. That is Ohm's law.`;

const records = new Map<string, Promise<ExperienceRecord>>();
export const lessonRecord = (id: string) => {
  let p = records.get(id);
  if (!p) { p = getExperience(id); records.set(id, p); p.catch(() => records.delete(id)); }
  return p;
};
export const ohmRecord = () => lessonRecord(OHM.lesson);
let renderer: Promise<typeof import('../../render/SceneRenderer')> | null = null;
export const loadRenderer = () => (renderer ??= import('../../render/SceneRenderer'));

// on the homepage, with motion wanted, the record and the renderer are asked for as soon as this code runs (index.html
// has already asked for the record: this fetch takes that answer)
if (typeof location !== 'undefined' && location.pathname === '/' && !matchMedia('(prefers-reduced-motion: reduce)').matches && document.documentElement.dataset.motion !== 'reduced') {
  void ohmRecord().catch(() => {});
  void loadRenderer().catch(() => {});
}

/** What the story wants the lesson to show. */
export type Want = { step: number; asked: boolean; running: boolean };

/** A lesson on a canvas over its page image. `want` can be set at any time; it is shown once the renderer is ready. */
export class PageLesson {
  private r: SceneRenderer | null = null;
  private ready = false;
  private gone = false;
  private shown = { step: -2, asked: false };
  private want: Want = { step: 0, asked: false, running: true };
  private replay = 0;
  private tools: typeof import('../../render/SceneRenderer') | null = null;
  /** the voltage the tool reported for four cells (6 V on the Ohm's law page) */
  volts = 6;

  constructor(private canvas: HTMLCanvasElement, private opts: { lesson: string; image: string; resolution: number; maxFps: number; onAlive(): void; onFail(): void }) {
    void this.start();
  }

  private async start() {
    try {
      // the scene tools come with the renderer's code, not with the homepage
      const [rec, mod, img] = await Promise.all([lessonRecord(this.opts.lesson), loadRenderer(), picture(this.opts.image)]);
      if (this.gone) return;
      this.tools = mod;
      const r = new mod.SceneRenderer({ scene: rec.scene, pageImage: img, assetUrls: Object.fromEntries(rec.assets.map((a) => [a.id, a.url])), resolution: this.opts.resolution, maxFps: this.opts.maxFps });
      this.r = r;
      await r.init(this.canvas);
      if (this.gone) { r.destroy(); return; }
      const time = rec.scene.vars.find((v) => v.role === 'time');
      // the simulation reached the end of its time: breathe, then run again (only while it is wanted)
      r.runtime.on((e) => {
        if (e.type === 'play' && !e.playing && time && (r.runtime.getVar(time.id) ?? 0) >= time.max) {
          clearTimeout(this.replay);
          this.replay = window.setTimeout(() => { if (!this.gone && this.want.running) { r.runtime.resetTime(); r.runtime.setPlaying(true); } }, 1200);
        }
      });
      for (let n = 0; n < 100 && r.pendingAssets > 0 && !this.gone; n++) await new Promise((res) => setTimeout(res, 100));
      if (this.gone) return;
      this.ready = true;
      this.apply();
      this.opts.onAlive();
    } catch (e) {
      console.warn('[home] a lesson did not start; its page stays as printed', this.opts.lesson, e);
      if (!this.gone) this.opts.onFail();
    }
  }

  set(want: Want) {
    const same = want.step === this.want.step && want.asked === this.want.asked && want.running === this.want.running;
    this.want = want;
    if (this.ready && !same) this.apply();
  }

  private apply() {
    const r = this.r; if (!r || !this.ready) return;
    const { step, asked, running } = this.want;
    if (step !== this.shown.step || asked !== this.shown.asked) {
      // a step is the sum of those before it (each shows, hides and sets things): walk to it from the first
      for (let i = 0; i <= step; i++) r.runtime.goToStep(i, true);
      if (asked && this.tools) {
        const res = this.tools.executeTool(r.runtime, 'set_parameter', { parameter: 'cells', value: 4 });
        const v = (res.derived as { id: string; value: number }[] | undefined)?.find((d) => d.id === 'V')?.value;
        if (typeof v === 'number') this.volts = v;
      }
      r.runtime.resetTime();
      r.runtime.setPlaying(true);
      this.shown = { step, asked };
    }
    if (running) r.resume(); else r.pause();
  }

  dispose() {
    this.gone = true; this.ready = false;
    clearTimeout(this.replay);
    this.r?.destroy(); this.r = null;
  }
}

export function picture(src: string): Promise<HTMLImageElement> {
  return new Promise((res, rej) => { const im = new Image(); im.decoding = 'async'; im.onload = () => res(im); im.onerror = rej; im.src = src; });
}
