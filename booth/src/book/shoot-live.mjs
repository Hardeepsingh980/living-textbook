// Pictures of a stored lesson as the app plays it (review mode, recorded voice timing), sound muted.
//   node booth/src/book/shoot-live.mjs <base url> <lesson id> <out.jpg> [seconds,seconds,...]
import { createRequire } from 'node:module';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../../apps/server/package.json'));
const { chromium } = require('playwright');
const sharp = require('sharp');
const [base, id, out, times = '3,10,18,27,36'] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--mute-audio'] });
const ctx = await browser.newContext({ viewport: { width: 620, height: 877 }, deviceScaleFactor: 1.2 });
const page = await ctx.newPage();
const notes = [];
page.on('pageerror', (e) => notes.push(String(e).slice(0, 160)));
await page.goto(`${base}/x/${id}?review=1`, { waitUntil: 'domcontentloaded' });
const ok = await page.waitForFunction(() => document.documentElement.dataset.assetsReady === '1', null, { timeout: 40000 }).then(() => true, () => false);
if (!ok) { console.log('the lesson did not start', notes.join(' | ')); await browser.close(); process.exit(1); }
const t0 = Date.now(), shots = [];
for (const s of times.split(',').map(Number)) { const w = t0 + s * 1000 - Date.now(); if (w > 0) await page.waitForTimeout(w); shots.push(await page.screenshot({ type: 'png' })); }
const clips = await page.evaluate(() => (window.__clipLog || []).map((c) => `${Math.round(c.at / 1000)}s ${c.id}`));
await browser.close();
const W = 420, H = 594;
const tiles = await Promise.all(shots.map(async (s, k) => ({ input: await sharp(s).resize({ width: W, height: H, fit: 'contain', background: '#141210' }).png().toBuffer(), left: k * (W + 6), top: 0 })));
await sharp({ create: { width: shots.length * (W + 6), height: H, channels: 3, background: '#555' } }).composite(tiles).jpeg({ quality: 84 }).toFile(out);
console.log(`${out}\nclips played (muted): ${clips.join(', ')}${notes.length ? `\nerrors: ${notes.join(' | ')}` : ''}`);
