// The desk models ("On your desk", /ar): what each one is, for page titles, share previews and the sitemap. The list is
// written next to the web app when the models' stored files are made (apps/web/public/models/index.json).
import fs from 'node:fs';
import path from 'node:path';

export type DeskFacts = { id: string; title: string; blurb: string; subject: string; level: string };

let cache: { at: number; mtime: number; list: DeskFacts[] } | null = null;
let forTest: DeskFacts[] | null = null;
/** tests give their own list */
export function setDeskModels(list: DeskFacts[] | null) { forTest = list; }

export function deskModels(): DeskFacts[] {
  if (forTest) return forTest;
  const file = path.join(process.env.WEB_DIST || path.resolve(process.cwd(), '../web/dist'), 'models', 'index.json');
  if (cache && Date.now() - cache.at < 30_000) return cache.list;
  try {
    const mtime = fs.statSync(file).mtimeMs;
    if (cache && cache.mtime === mtime) { cache.at = Date.now(); return cache.list; }
    const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
    const list = (Array.isArray(raw) ? raw : []).filter((m) => m && /^[a-z0-9-]{1,40}$/.test(String(m.id)) && typeof m.title === 'string')
      .map((m) => ({ id: String(m.id), title: String(m.title).slice(0, 120), blurb: String(m.blurb ?? '').slice(0, 300), subject: String(m.subject ?? '').slice(0, 40), level: String(m.level ?? '').slice(0, 40) }));
    cache = { at: Date.now(), mtime, list };
    return list;
  } catch { cache = { at: Date.now(), mtime: 0, list: [] }; return []; }
}
