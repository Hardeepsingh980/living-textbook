// The demo book's tool.
//   node booth/src/book/tool.mjs page <id ...>      the printed page as a JPG and its scene as JSON (booth/book/pages)
//   node booth/src/book/tool.mjs check <id ...>     list every mistake in the scene
//   node booth/src/book/tool.mjs grid <id> [--box x0,y0,x1,y1]   the page (or a part of it, enlarged) with a grid in page units
//   node booth/src/book/tool.mjs preview <id ...>   page + check + a silent lesson on the local preview server, then
//                                                   pictures of every step in booth/book/preview/<id>.jpg
//                                                   (the server must run: launch "book-preview", port 8092)
// With no id, every page in booth/src/book/pages.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(here, '../../..');
const require = createRequire(path.join(root, 'apps/server/package.json'));
const { chromium } = require('playwright');
const sharp = require('sharp');
const out = path.join(root, 'booth/book'), pagesOut = path.join(out, 'pages'), prevOut = path.join(out, 'preview');
for (const d of [pagesOut, prevOut]) fs.mkdirSync(d, { recursive: true });
const PREVIEW = process.env.PREVIEW_URL || 'http://localhost:8092';
const DATA = path.join(root, 'booth/.preview-data');

const [cmd, ...ids] = process.argv.slice(2);
// Two kinds of page. `pages/NN-<id>.mjs` is a page we drew (it exports `svg`). `ncert/<pageId>.mjs` is a page of a
// real book that is in the library (it exports `image`, the path of the page's scan from the repository root, and
// its id is the library's page id, such as jesc1-11-005). Only the pages asked for are loaded, so a page that
// someone else is still writing cannot break this run.
const files = [
  ...fs.readdirSync(path.join(here, 'pages')).filter((f) => f.endsWith('.mjs')).sort().map((f) => ({ f: path.join(here, 'pages', f), id: f.replace(/^\d+-/, '').replace(/\.mjs$/, '') })),
  ...(fs.existsSync(path.join(here, 'ncert')) ? fs.readdirSync(path.join(here, 'ncert')).filter((f) => f.endsWith('.mjs')).sort().map((f) => ({ f: path.join(here, 'ncert', f), id: f.replace(/\.mjs$/, '') })) : []),
];
const boxArg = ids.indexOf('--box') >= 0 ? ids.splice(ids.indexOf('--box'), 2)[1] : null;
const want = ids.length ? files.filter((x) => ids.includes(x.id)) : files;
const pick = [];
for (const x of want) { try { pick.push({ file: x.f, ...(await import(x.f)) }); } catch (e) { console.log(`${path.basename(x.f)}: cannot be loaded: ${String(e?.message || e).split('\n')[0]}`); } }
if (!pick.length) { console.error(`no such page. Pages: ${files.map((x) => x.id).join(', ')}`); process.exit(1); }

const fonts = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&family=Noto+Serif:ital,wght@0,400;0,700;1,400&family=Kalam:wght@400;700&family=Patrick+Hand&display=block" />`;
let browser;
async function renderPage(p) {
  const jpgOut = path.join(pagesOut, `${p.id}.jpg`), sceneOut = path.join(pagesOut, `${p.id}.scene.json`);
  if (p.image) {
    // a real page: its scan is the page; the height in page units follows from the scan's shape
    const src = path.resolve(root, p.image);
    const meta = await sharp(src).metadata();
    await sharp(src).resize({ width: 1400 }).jpeg({ quality: 90 }).toFile(jpgOut);
    fs.writeFileSync(sceneOut, JSON.stringify({ ...p.scene, page: { w: 1000, h: Math.round((1000 * meta.height) / meta.width) } }, null, 1));
    return { jpg: jpgOut, sceneFile: sceneOut };
  }
  browser ??= await chromium.launch({ args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 1000, height: 1414 }, deviceScaleFactor: 1.4 });
  const page = await ctx.newPage();
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8">${fonts}<style>html,body{margin:0;background:#fff}svg{display:block}</style></head><body>${p.svg}</body></html>`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const shot = await page.screenshot({ type: 'png' });
  await ctx.close();
  const jpg = path.join(pagesOut, `${p.id}.jpg`);
  await sharp(shot).jpeg({ quality: 92, chromaSubsampling: '4:4:4' }).toFile(jpg);
  const sceneFile = path.join(pagesOut, `${p.id}.scene.json`);
  fs.writeFileSync(sceneFile, JSON.stringify({ ...p.scene, page: { w: 1000, h: 1414 } }, null, 1));
  return { jpg, sceneFile };
}
const tsx = (args, env = {}) => execFileSync('pnpm', ['exec', 'tsx', 'scripts/handmade.mts', ...args], { cwd: path.join(root, 'apps/server'), env: { ...process.env, ...env }, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

/** The page with a ruled grid in page units, to read coordinates from: lines every 50, numbers every 100. With
 *  --box x0,y0,x1,y1 only that part, enlarged, with lines every 10 and numbers every 50. */
async function grid(p, jpg) {
  const meta = await sharp(jpg).metadata(), k = meta.width / 1000, H = Math.round(meta.height / k);
  const [x0, y0, x1, y1] = boxArg ? boxArg.split(',').map(Number) : [0, 0, 1000, H];
  const fine = !!boxArg, step = fine ? 10 : 50, mark = fine ? 50 : 100, zoom = fine ? Math.min(4, 1800 / ((x1 - x0) * k)) : 1.3;
  const W = Math.round((x1 - x0) * k * zoom), Hh = Math.round((y1 - y0) * k * zoom), u = k * zoom;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}">`;
  for (let x = Math.ceil(x0 / step) * step; x <= x1; x += step) { const big = x % mark === 0; svg += `<line x1="${(x - x0) * u}" y1="0" x2="${(x - x0) * u}" y2="${Hh}" stroke="${big ? '#e6002a' : '#0077ff'}" stroke-opacity="${big ? 0.75 : 0.3}" stroke-width="${big ? 1.6 : 1}"/>`; if (big) for (let yy = 16; yy < Hh; yy += 420) svg += `<text x="${(x - x0) * u + 3}" y="${yy}" font-family="Helvetica" font-weight="700" font-size="15" fill="#e6002a" stroke="#fff" stroke-width="3" paint-order="stroke">${x}</text>`; }
  for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) { const big = y % mark === 0; svg += `<line x1="0" y1="${(y - y0) * u}" x2="${W}" y2="${(y - y0) * u}" stroke="${big ? '#e6002a' : '#0077ff'}" stroke-opacity="${big ? 0.75 : 0.3}" stroke-width="${big ? 1.6 : 1}"/>`; if (big) for (let xx = 3; xx < W; xx += 520) svg += `<text x="${xx}" y="${(y - y0) * u - 3}" font-family="Helvetica" font-weight="700" font-size="15" fill="#e6002a" stroke="#fff" stroke-width="3" paint-order="stroke">${y}</text>`; }
  svg += '</svg>';
  const out = path.join(pagesOut, `${p.id}.grid${fine ? `-${x0}-${y0}-${x1}-${y1}` : ''}.jpg`);
  const part = await sharp(jpg).extract({ left: Math.round(x0 * k), top: Math.round(y0 * k), width: Math.min(meta.width - Math.round(x0 * k), Math.round((x1 - x0) * k)), height: Math.min(meta.height - Math.round(y0 * k), Math.round((y1 - y0) * k)) }).resize({ width: W, height: Hh, fit: 'fill' }).toBuffer();
  await sharp(part).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).jpeg({ quality: 88 }).toFile(out);
  console.log(`${p.id}: ${path.relative(root, out)} (page units: 1000 wide, ${H} high)`);
}

/** The preview server must answer before a lesson can be opened. It is normally started from .claude/launch.json
 *  ("book-preview"). When it is not running (it stops when the desktop app restarts), this run starts one itself
 *  and leaves it running for the next run. It serves local files only and calls no AI service. */
async function previewServer() {
  const up = async () => { try { return (await fetch(`${PREVIEW}/api/health`, { signal: AbortSignal.timeout(2500) })).ok; } catch { return false; } };
  if (await up()) return true;
  const { spawn } = await import('node:child_process');
  const log = fs.openSync(path.join(root, 'booth/.preview-server.log'), 'a');
  spawn('pnpm', ['--filter', '@living-book/server', 'exec', 'tsx', 'src/index.ts'], { cwd: root, detached: true, stdio: ['ignore', log, log], env: { ...process.env, PORT: new URL(PREVIEW).port || '8092', STORE: 'local', DATA_DIR: DATA, WEB_DIST: path.join(root, 'apps/web/dist'), QUIZ_WARM: '0', LB_USE_GCLOUD_TOKEN: '1' } }).unref();
  for (let i = 0; i < 30; i++) { await new Promise((r) => setTimeout(r, 1500)); if (await up()) return true; }
  return false;
}
if (cmd === 'preview' && !(await previewServer())) { console.error('the preview server did not start: see booth/.preview-server.log'); process.exit(1); }

let failed = 0;
for (const p of pick) {
  const { jpg, sceneFile } = await renderPage(p);
  if (cmd === 'grid') { await grid(p, jpg); continue; }
  if (cmd === 'page') { console.log(`${p.id}: ${path.relative(root, jpg)}`); continue; }
  try { console.log(`${p.id}: ${tsx(['check', '--scene', sceneFile]).trim()}`); }
  catch (e) { failed++; console.log(`${p.id}: ${String(e.stdout || e.message).trim()}`); continue; }
  if (cmd !== 'preview') continue;
  const secs = 6, lid = `demo-${p.id}`;
  tsx(['preview', '--image', jpg, '--scene', sceneFile, '--id', lid, '--step-seconds', String(secs)], { STORE: 'local', DATA_DIR: DATA });
  browser ??= await chromium.launch({ args: ['--mute-audio'] });
  browser ??= await chromium.launch({ args: ['--mute-audio'] });
  const ctx = await browser.newContext({ viewport: { width: 620, height: 877 }, deviceScaleFactor: 1.5 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' || /asset failed|unknown/i.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await page.goto(`${PREVIEW}/x/${lid}?review=1`, { waitUntil: 'domcontentloaded' });
  const ok = await page.waitForFunction(() => document.documentElement.dataset.assetsReady === '1', null, { timeout: 30000 }).then(() => true, () => false);
  if (!ok) { failed++; console.log(`  the lesson did not start. ${errors.join(' | ')}`); await ctx.close(); continue; }
  const t0 = Date.now(), shots = [];
  const n = p.scene.steps.length;
  for (let i = 0; i < n; i++) for (const at of [2.2, 5.2]) {
    const wait = t0 + (i * secs + at) * 1000 - Date.now();
    if (wait > 0) await page.waitForTimeout(wait);
    shots.push(await page.screenshot({ type: 'png' }));
  }
  await ctx.close();
  // one sheet: two pictures per step, the step's number in the corner
  const W = 465, H = 658, cols = Math.min(6, shots.length), rows = Math.ceil(shots.length / cols);
  const tiles = await Promise.all(shots.map(async (s, k) => ({ input: await sharp(s).resize({ width: W, height: H, fit: 'contain', background: '#141210' }).composite([{ input: Buffer.from(`<svg width="150" height="44"><rect width="150" height="44" fill="#ff4d4d"/><text x="10" y="31" font-family="Helvetica" font-weight="700" font-size="26" fill="#fff">step ${Math.floor(k / 2) + 1}${k % 2 ? 'b' : 'a'}</text></svg>`), left: 0, top: 0 }]).png().toBuffer(), left: (k % cols) * (W + 6), top: Math.floor(k / cols) * (H + 6) })));
  const sheet = path.join(prevOut, `${p.id}.jpg`);
  await sharp({ create: { width: cols * (W + 6), height: rows * (H + 6), channels: 3, background: '#555' } }).composite(tiles).jpeg({ quality: 84 }).toFile(sheet);
  console.log(`  pictures: ${path.relative(root, sheet)}${errors.length ? `\n  page messages: ${[...new Set(errors)].slice(0, 5).join(' | ')}` : ''}`);
}
await browser?.close();
process.exit(failed ? 1 : 0);
