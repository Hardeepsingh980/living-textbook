// Runtime configuration. Model ids live here so a deprecation is a one-line change; every model has a fallback.
import './env.js';

// The key is read once here. It is then taken out of the environment, because the Google SDK otherwise picks it up by
// itself and warns, for every Vertex client, that it will not use it.
const apiKey = process.env.GEMINI_API_KEY || '';
delete process.env.GEMINI_API_KEY;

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
    quick: { id: 'gemini-3.1-flash-lite', fallback: 'gemini-3.5-flash-lite' },
    scene: { id: process.env.SCENE_MODEL || 'gemini-3.1-flash-lite', fallback: 'gemini-3.5-flash-lite' },      // scene v1: fast
    sceneRich: { id: process.env.SCENE_RICH_MODEL || 'gemini-3.6-flash', fallback: 'gemini-3.8-flash' },   // scene v2: richer, swapped in at the next loop
    extract: { id: 'gemini-3.6-flash', fallback: 'gemini-3.8-flash' },
    verify: { id: 'gemini-3.8-flash', fallback: 'gemini-3.6-flash' },
    image: { id: 'gemini-3.1-flash-lite-image', fallback: 'gemini-nano-banana-2.1' },
    imageRef: { id: 'gemini-nano-banana-2.1', fallback: 'gemini-3.1-flash-lite-image' },
    tts: { id: 'gemini-3.8-flash-lite-tts', fallback: 'gemini-3.8-flash-tts' },
    live: { id: 'gemini-3.8-live', fallback: 'gemini-3.8-live' },
    // stories: the plan and the review of each film need the strongest model; it watches whole films
    storyPlan: { id: process.env.STORY_PLAN_MODEL || 'gemini-4-argon', fallback: 'gemini-3.8-flash' },
    storyReview: { id: process.env.STORY_REVIEW_MODEL || 'gemini-4-argon', fallback: 'gemini-3.1-pro-preview' },
    // the Gemini 4 family (2026-11): Hydrogen is the fast one (first word in about 2.5 s at LOW thinking, measured
    // 2026-11-18, against 1.3 s for 3.1 Flash-Lite), so it reads and reasons where a second more is fine: library
    // pages, search help. Carbon is the strongest and slow, and only answers through the API key.
    understand: { id: process.env.UNDERSTAND_MODEL || 'gemini-4-hydrogen', fallback: 'gemini-3.8-flash' },
    deep: { id: process.env.DEEP_MODEL || 'gemini-4-carbon', fallback: 'gemini-4-argon' },
  },
  /** models that only answer through the Gemini Developer API key, not through Vertex */
  apiKeyModels: ['gemini-4-carbon'],
  decisionModel: 'gemini-decision-1',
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
  } as Record<string, { in: number; out: number }>,
  /** USD for one image sent to the embedding model */
  embedImageUsd: 0.00012,
  voices: {
    narrator: { en: 'Kore', hi: 'Kore' },
    pool: ['Puck', 'Charon', 'Fenrir', 'Aoede', 'Leda', 'Orus', 'Zephyr', 'Kore'],
  },
};
export type ModelKey = keyof typeof config.models;
