// The list of desk models. Each model is two files in models/: `<id>.meta.ts` (what it is: small, loaded with the
// gallery) and `<id>.ts` (how it is built: loaded, with three.js, only when the model is opened).
import type { DeskMeta, DeskModel } from './types';
import type { Kit } from './kit';

const metas = import.meta.glob<{ meta: DeskMeta }>('./models/*.meta.ts', { eager: true });
const builds = import.meta.glob<{ build: (kit: Kit) => DeskModel }>(['./models/*.ts', '!./models/*.meta.ts']);

/** the order on the gallery page; a model that is not named here comes after these */
const ORDER = ['seasons', 'moon-phases', 'circuit', 'magnet', 'atom', 'water-cycle', 'projectile', 'prism', 'dna', 'earth-layers', 'cone-volume', 'em-wave', 'salt-crystal', 'heart', 'methane'];
const rank = (id: string) => { const i = ORDER.indexOf(id); return i < 0 ? ORDER.length : i; };

export const DESK: DeskMeta[] = Object.values(metas).map((m) => m.meta).sort((a, b) => rank(a.id) - rank(b.id) || a.title.localeCompare(b.title));
export const deskMeta = (id: string): DeskMeta | undefined => DESK.find((m) => m.id === id);
export const loadDeskBuild = async (id: string) => (await builds[`./models/${id}.ts`]?.())?.build;

/** the stored files of a model: its picture, and the file for Apple's AR viewer */
export const deskPoster = (id: string) => `/models/${id}.jpg`;
export const deskUsdz = (id: string) => `/models/${id}.usdz`;
/** the model that shows what a library figure or page is about, when there is one */
export const deskFor = (figureId: string | undefined, pageId?: string): DeskMeta | undefined =>
  DESK.find((m) => !!m.source?.figureId && (m.source.figureId === figureId || (!!pageId && m.source.figureId.startsWith(`${pageId}-`))));
