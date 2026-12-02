// Renders every panel of the pitch deck to a PNG at 3x (2760 x 1185 px for a 9.2 x 3.95 inch body), muted.
//   node booth/src/deck/render.mjs   ->  booth/book/deck/<name>.png   (then: python3 booth/src/deck/assemble.py)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { PANELS, css, techCss, fonts, coverArt } from './panels.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../../apps/server/package.json'));
const { chromium } = require('playwright');
const out = path.resolve(here, '../../book/deck');
fs.mkdirSync(out, { recursive: true });
const boothCss = fs.readFileSync(path.resolve(here, '../booth.css'), 'utf8');

const page = (body, W, H) => `<!doctype html><html lang="en"><head><meta charset="utf-8">${fonts}
<style>${boothCss}</style><style>${css} ${techCss} :root { --W: ${W}px; --H: ${H}px; }</style></head><body>${body}</body></html>`;

const jobs = [...Object.entries(PANELS).map(([name, html]) => ({ name, html, W: 920, H: 395 })), { name: 'cover', html: coverArt, W: 400, H: 232 }];
const browser = await chromium.launch({ args: ['--mute-audio'] });
for (const j of jobs) {
  const ctx = await browser.newContext({ viewport: { width: j.W, height: j.H }, deviceScaleFactor: 3 });
  const p = await ctx.newPage();
  const file = path.join(out, `${j.name}.html`);
  fs.writeFileSync(file, page(j.html, j.W, j.H));
  await p.goto(`file://${file}`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(300);
  // anything that spills past the panel is a layout bug: report it
  const spill = await p.evaluate(({ W, H }) => [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.right > W + 1 || r.bottom > H + 1); }).slice(0, 3).map((e) => `${e.tagName}.${e.className} ${Math.round(e.getBoundingClientRect().right)}x${Math.round(e.getBoundingClientRect().bottom)}`), { W: j.W, H: j.H });
  await p.screenshot({ path: path.join(out, `${j.name}.png`), omitBackground: j.name === 'cover' });
  const links = await p.evaluate(() => [...document.querySelectorAll('[data-href]')].map((e) => { const r = e.getBoundingClientRect(); return { href: e.dataset.href, x: r.x, y: r.y, w: r.width, h: r.height }; }));
  if (links.length) fs.writeFileSync(path.join(out, `${j.name}.links.json`), JSON.stringify(links));
  console.log(`${j.name}${spill.length ? `  SPILL: ${spill.join(' | ')}` : ''}`);
  await ctx.close();
}
await browser.close();
