// Runtime configuration. Model ids live here so a deprecation is a one-line change; every model has a fallback.
// Why each step uses the model it does, with the measurements, is in docs/research/models-2026-11.md.
import './env.js';

// The key is read once here. It is then taken out of the environment, because the Google SDK otherwise picks it up by
// itself and warns, for every Vertex client, that it will not use it.
const apiKey = process.env.GEMINI_API_KEY || '';
delete process.env.GEMINI_API_KEY;

export type Thinking = 'minimal' | 'low' | 'medium' | 'high' | 'xhigh';
/** One step's model: the id, the id to use when that one fails, and how hard it thinks (a call may ask for another
 *  level; without either, a call thinks at 'minimal'). */
export type ModelSpec = { id: string; fallback: string; thinking?: Thinking };

const LEVELS: Thinking[] = ['minimal', 'low', 'medium', 'high', 'xhigh'];
/** A step's model. `<ENV>_MODEL` and `<ENV>_THINKING` change it for one process without a code change: that is how
 *  the evaluation moves one step at a time (for example EXTRACT_MODEL=gemini-4-hydrogen EXTRACT_THINKING=low). */
function model(env: string, id: string, fallback: string, thinking?: Thinking): ModelSpec {
  const level = (process.env[`${env}_THINKING`] || '').toLowerCase() as Thinking;
  return { id: process.env[`${env}_MODEL`] || id, fallback: process.env[`${env}_FALLBACK`] || fallback, thinking: LEVELS.includes(level) ? level : thinking };
}

export const config = {
  project: process.env.GCP_PROJECT || 'cheerio-app',
  location: process.env.GEMINI_LOCATION || 'global',
  liveLocation: process.env.LIVE_LOCATION || 'us-central1', // gemini-3.8-live is served only from us-central1 for this project (measured 2026-10-10)
  port: Number(process.env.PORT || 8080),
  dataDir: process.env.DATA_DIR || '.data',
  publicBase: process.env.PUBLIC_BASE || '',
  useGcloudToken: process.env.LB_USE_GCLOUD_TOKEN === '1',
  // A Gemini Developer API (AI Studio) key. Two things need it because they are not on our Vertex project
  // (measured 2026-11-18): the Decisions API (gemini-decision-1) and gemini-4-carbon. Everything else uses Vertex.
  apiKey,
  pageWidth: 1000,
  models: {
    // ---- a lesson from a page (pipeline.ts)
    // the first feedback and scene v1 stay on the fastest model: Hydrogen's first word is about a second later
    quick: model('QUICK', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'minimal'),
    scene: model('SCENE', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'minimal'),      // scene v1: fast
    // scene v2, swapped in at the next loop: Hydrogen LOW scored 3.44 and 3.50 with the visual judge in two runs,
    // against 3.05-3.22 for 3.6 Flash in three (placement 2.7-3.0 -> 3.3; 4.5 moving elements against 3.7); it arrives
    // later (34-37 s p50 against 25-28 s), which no target covers, for about $0.01 more per lesson
    sceneRich: model('SCENE_RICH', 'gemini-4-hydrogen', 'gemini-3.6-flash', 'low'),
    // the careful read: Hydrogen MEDIUM read every printed number but took twice as long (17 s against 7 s), and the
    // check waits for it; 3.6 Flash stays, started together with the quick read (config.extractEarly)
    extract: model('EXTRACT', 'gemini-3.6-flash', 'gemini-3.8-flash', 'minimal'),
    // the check: Hydrogen was slower (6.5 s against 3.8 s) with more false alarms; when this model fails, the
    // Decisions API grades the lesson instead (verify.ts gradeLesson)
    verify: model('VERIFY', 'gemini-3.8-flash', 'gemini-3.6-flash', 'low'),
    // ---- around a lesson
    // the quiz: Hydrogen wrote 70 of 72 good questions against 65 of 72 for 3.6 Flash (graded by the Decisions API),
    // in 7 s against 3 s; it is written in the background once the lesson is saved (config.quizWarm), so no reader waits
    quiz: model('QUIZ', 'gemini-4-hydrogen', 'gemini-3.6-flash', 'low'),
    // the homepage's text preview of the tutor: Hydrogen's answers kept to the page (grounded 0.95 against 0.87 for
    // 3.1 Flash-Lite, 30 answers each), in 2.6 s against 1.2 s
    ask: model('ASK', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite', 'low'),
    pageScore: model('PAGE_SCORE', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'minimal'), // chapter films: which pages are worth a lesson
    listen: model('LISTEN', 'gemini-3.6-flash', 'gemini-3.8-flash', 'low'),                   // stories: is there speech in a clip's own sound
    image: model('IMAGE', 'gemini-3.1-flash-lite-image', 'gemini-nano-banana-2.1'),
    imageRef: model('IMAGE_REF', 'gemini-nano-banana-2.1', 'gemini-3.1-flash-lite-image'),
    tts: model('TTS', 'gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'),
    live: model('LIVE', 'gemini-3.8-live', 'gemini-3.8-live'),
    // stories: every shot of a film. gemini-omni-1.1-flash is routed to 1.2 on 2026-12-03 (deprecations page, read
    // 2026-11-19); both ids below are listed by Vertex for this project (publisher model lookup, 200). The Vertex
    // preview id we filmed with is the fallback until 1.2 has made a film here (not yet: no test clips were paid for).
    video: model('VIDEO', 'gemini-omni-1.2-flash', 'gemini-omni-1.1-flash-preview'),
    // stories: the plan and the review of each film need the strongest model; it watches whole films
    // Carbon through the API key stops with RECITATION when it copies a book's sentences (2 of 3 stories), so Argon
    // stays; Carbon (deep) plans only when Argon's plan comes back broken twice (story/plan.ts)
    storyPlan: model('STORY_PLAN', 'gemini-4-argon', 'gemini-3.8-flash', 'medium'),
    storyReview: model('STORY_REVIEW', 'gemini-4-argon', 'gemini-3.1-pro-preview', 'medium'),
    // the Gemini 4 family (2026-11): Hydrogen is the fast one (first word in about 2.5 s at LOW thinking, measured
    // 2026-11-18, against 1.3 s for 3.1 Flash-Lite), so it reads and reasons where a second more is fine: library
    // pages, search help. Carbon is the strongest and slow, and only answers through the API key (where it stops on
    // long copied text: RECITATION).
    understand: model('UNDERSTAND', 'gemini-4-hydrogen', 'gemini-3.8-flash', 'low'),
    deep: model('DEEP', 'gemini-4-carbon', 'gemini-4-argon', 'low'),
  },
  /** models that only answer through the Gemini Developer API key, not through Vertex */
  apiKeyModels: ['gemini-4-carbon'],
  decisionModel: 'gemini-decision-1',
  /** capture triage (triage.ts) beside the quick read: refuses a dark, blurred, cut-off or non-page photo in about a
   *  second, and shows the page's kind sooner. CAPTURE_TRIAGE=0 turns it off. */
  triage: process.env.CAPTURE_TRIAGE !== '0',
  /** the careful read starts with the quick read, without its language hint (pipeline.ts). EXTRACT_EARLY=0: after it */
  extractEarly: process.env.EXTRACT_EARLY !== '0',
  /** write the quiz in the background as soon as a lesson is saved, so the first reader to open it does not wait for
   *  the quiz model (about 7 s with Hydrogen). QUIZ_WARM=0 turns it off: the quiz is then written when first asked. */
  quizWarm: process.env.QUIZ_WARM !== '0',
  embedModel: process.env.EMBED_MODEL || 'gemini-embedding-2',
  // USD per 1M tokens (standard paid tier, read from the pricing page on 2026-11-18); used for the cost line of each
  // lesson and for the spend ledger. Carbon and Argon double on 2026-12-01; 3.6 and 3.8 Flash double on 2027-01-01.
  prices: {
    'gemini-3.1-flash-lite': { in: 0.25, out: 1.5 },
    'gemini-3.5-flash-lite': { in: 0.3, out: 2.5 },
    'gemini-3.6-flash': { in: 0.75, out: 3.75 },
    'gemini-3.8-flash': { in: 0.75, out: 3.75 },
    'gemini-3.8-flash-lite-tts': { in: 0.5, out: 6 },
    'gemini-3.8-flash-tts': { in: 0.5, out: 9 },
    'gemini-3.1-flash-lite-image': { in: 0.25, out: 30 },
    'gemini-nano-banana-2.1': { in: 1.5, out: 30 },
    'gemini-4-hydrogen': { in: 1.5, out: 7.5 },
    'gemini-4-argon': { in: 2, out: 10 },
    'gemini-4-carbon': { in: 2, out: 10 },
    'gemini-3.1-pro-preview': { in: 2, out: 12 },
    'gemini-decision-1': { in: 0.1, out: 0 },
    'gemini-embedding-2': { in: 0.2, out: 0 },
    // the voice tutor, audio in and audio out (text costs less; this is the upper line, for the spend ledger)
    'gemini-3.8-live': { in: 3, out: 12 },
  } as Record<string, { in: number; out: number }>,
  /** USD for one image sent to the embedding model */
  embedImageUsd: 0.00012,
  voices: {
    narrator: { en: 'Kore', hi: 'Kore' },
    pool: ['Puck', 'Charon', 'Fenrir', 'Aoede', 'Leda', 'Orus', 'Zephyr', 'Kore'],
  },
};
export type ModelKey = keyof typeof config.models;
