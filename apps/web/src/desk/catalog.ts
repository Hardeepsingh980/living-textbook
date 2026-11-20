// The list of desk models. Each model is two files in models/: `<id>.meta.ts` (what it is: small, loaded with the
// gallery) and `<id>.ts` (how it is built: loaded, with three.js, only when the model is opened).
import type { DeskMeta, DeskModel } from './types';
import type { Kit } from './kit';

const metas = import.meta.glob<{ meta: DeskMeta }>('./models/*.meta.ts', { eager: true });
const builds = import.meta.glob<{ build: (kit: Kit) => DeskModel }>(['./models/*.ts', '!./models/*.meta.ts']);

/** the order on the gallery page; a model that is not named here comes after these */
const ORDER = ['seasons', 'solar-system', 'moon-phases', 'eclipses', 'day-night', 'circuit', 'electric-motor', 'magnet', 'solenoid', 'atom', 'ionic-bond', 'molecule-shapes', 'water-cycle', 'volcano', 'earthquake', 'plant-cell', 'heart',
  'human-eye', 'human-ear', 'digestive-system', 'dna', 'mitosis', 'neuron', 'breathing', 'joints', 'stomata', 'flower-pollination', 'projectile', 'pendulum', 'convex-lens', 'concave-mirror', 'prism', 'refraction-slab', 'wave-types',
  'em-wave', 'ac-generator', 'hydraulic-lift', 'satellite-orbit', 'earth-layers', 'plate-tectonics', 'tides', 'sea-breeze', 'globe-grid', 'salt-crystal', 'diamond-graphite', 'states-of-matter', 'electrolysis', 'galvanic-cell',
  'distillation', 'cone-volume', 'sphere-volume', 'pythagoras', 'conic-sections', 'cube-net'];
const rank = (id: string) => { const i = ORDER.indexOf(id); return i < 0 ? ORDER.length : i; };

export const DESK: DeskMeta[] = Object.values(metas).map((m) => m.meta).sort((a, b) => rank(a.id) - rank(b.id) || a.title.localeCompare(b.title));
export const deskMeta = (id: string): DeskMeta | undefined => DESK.find((m) => m.id === id);
export const loadDeskBuild = async (id: string) => (await builds[`./models/${id}.ts`]?.())?.build;

/** the stored files of a model: its picture, and the file for Apple's AR viewer */
export const deskPoster = (id: string) => `/models/${id}.jpg`;
export const deskUsdz = (id: string) => `/models/${id}.usdz`;
/** The same words, however they were written: lower case, no apostrophes ("Ohm's" is "ohms"), marks and signs as
 *  spaces, one space between words, and a space at each end so that only whole words are found. */
export function plainWords(text: string): string {
  return ` ${text.normalize('NFKC').toLowerCase().replace(/['\u2019\u02bc`]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim()} `;
}
const WORDS = DESK.map((m) => ({ m, phrases: (m.match ?? []).map(plainWords).filter((p) => p.trim().length >= 3) }));

/** The model that is about the same idea as these words (a diagram's title and caption, what a scanned page is about):
 *  the one whose match words appear, whole and in order. The longest match wins: "phases of the moon" beats "moon". */
export function deskMatch(...texts: (string | undefined | null)[]): DeskMeta | undefined {
  const hay = plainWords(texts.filter(Boolean).join(' . '));
  if (hay.length < 5) return undefined;
  let best: DeskMeta | undefined, score = 0;
  for (const { m, phrases } of WORDS) {
    let got = 0;
    for (const p of phrases) if (hay.includes(p)) got += p.length;
    if (got > score) { score = got; best = m; }
  }
  return best;
}

/** The models a search may be looking for: the search words hold a model's match words, or are themselves part of
 *  its title or match words ("seasons" finds "Why we have seasons"). Best first. */
export function deskSearch(query: string): DeskMeta[] {
  const q = plainWords(query);
  if (q.trim().length < 3) return [];
  const out: { m: DeskMeta; score: number }[] = [];
  for (const { m, phrases } of WORDS) {
    let score = 0;
    for (const p of phrases) if (q.includes(p)) score += p.length * 2;
    if ([plainWords(m.title), ...phrases].some((p) => p.includes(q))) score += q.length;
    if (score) out.push({ m, score });
  }
  return out.sort((a, b) => b.score - a.score).map((x) => x.m);
}

/** A figure of the library and the model that goes with it: its own model (`own`), the model of its page, or a model
 *  about the same idea, found by the figure's words. */
export function deskForFigure(f: { id?: string; pageId?: string; title?: string; label?: string; caption?: string; concepts?: string[] }): { meta: DeskMeta; own: boolean } | undefined {
  const exact = deskFor(f.id, f.pageId);
  if (exact) return { meta: exact, own: exact.source?.figureId === f.id };
  const alike = deskMatch(f.title, f.caption, (f.concepts ?? []).join(' . '));
  return alike ? { meta: alike, own: false } : undefined;
}
/** where a model lives: its figure's page in the diagrams, with the model open */
export const deskUrl = (m: DeskMeta) => (m.source?.figureId ? `/diagrams/${m.source.figureId}?3d=1` : `/ar/${m.id}`);

/** the model that shows what a library figure or page is about, when there is one */
export const deskFor = (figureId: string | undefined, pageId?: string): DeskMeta | undefined =>
  DESK.find((m) => !!m.source?.figureId && (m.source.figureId === figureId || (!!pageId && m.source.figureId.startsWith(`${pageId}-`))));
