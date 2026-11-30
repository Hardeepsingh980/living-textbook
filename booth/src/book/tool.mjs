// The demo book's tool.
//   node booth/src/book/tool.mjs page <id ...>      the printed page as a JPG and its scene as JSON (booth/book/pages)
//   node booth/src/book/tool.mjs check <id ...>     list every mistake in the scene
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
const files = fs.readdirSync(path.join(here, 'pages')).filter((f) => f.endsWith('.mjs')).sort();
// a page's file is NN-<id>.mjs. Only the pages asked for are loaded, so a page that someone else is still writing
// cannot break this run.
const want = ids.length ? files.filter((f) => ids.includes(f.replace(/^\d+-/, '').replace(/\.mjs$/, ''))) : files;
const pick = [];
for (const f of want) { try { pick.push({ file: f, ...(await import(path.join(here, 'pages', f))) }); } catch (e) { console.log(`${f}: cannot be loaded: ${String(e?.message || e).split('\n')[0]}`); } }
if (!pick.length) { console.error(`no such page. Pages: ${files.join(', ')}`); process.exit(1); }

const fonts = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&family=Noto+Serif:ital,wght@0,400;0,700;1,400&family=Kalam:wght@400;700&family=Patrick+Hand&display=block" />`;
let browser;
async function renderPage(p) {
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

let failed = 0;
for (const p of pick) {
  const { jpg, sceneFile } = await renderPage(p);
  if (cmd === 'page') { console.log(`${p.id}: ${path.relative(root, jpg)}`); continue; }
  try { console.log(`${p.id}: ${tsx(['check', '--scene', sceneFile]).trim()}`); }
  catch (e) { failed++; console.log(`${p.id}: ${String(e.stdout || e.message).trim()}`); continue; }
  if (cmd !== 'preview') continue;
  const secs = 6, lid = `demo-${p.id}`;
  tsx(['preview', '--image', jpg, '--scene', sceneFile, '--id', lid, '--step-seconds', String(secs)], { STORE: 'local', DATA_DIR: DATA });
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
