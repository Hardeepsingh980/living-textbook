// A PDF of the final pitch deck that matches the PPTX slide for slide: the organiser's own slide (from their template
// PDF, rendered at 300 dpi) with our panel placed exactly where assemble.py puts it, and the few texts we add.
//   pdftoppm -r 300 -jpeg "<template.pdf>" booth/book/deck/tpl/p   (once)
//   node booth/src/deck/pdf.mjs   ->  booth/print/Living-Textbook-final-pitch.pdf
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../../apps/server/package.json'));
const { chromium } = require('playwright');
const deck = path.resolve(here, '../../book/deck');
const tpl = (n) => `file://${path.join(deck, 'tpl', `p-${String(n).padStart(2, '0')}.jpg`)}`;
const panel = (name) => `file://${path.join(deck, `${name}.png`)}`;
// slide: [template page, panel, extra html]. 1 inch = 160 px on a 1600 x 900 page.
const IN = 160;
const linksOf = (name) => { const f = path.join(deck, `${name}.links.json`); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []; };
const body = (name) => `<img class="body" src="${panel(name)}" style="left:${0.4 * IN}px;top:${1.28 * IN}px;width:${9.2 * IN}px;height:${3.95 * IN}px">${linksOf(name).map((k) => `<a href="${k.href}" style="position:absolute;display:block;left:${(0.4 + k.x / 100) * IN}px;top:${(1.28 + k.y / 100) * IN}px;width:${(k.w / 100) * IN}px;height:${(k.h / 100) * IN}px"></a>`).join('')}`;
const SLIDES = [
  [1, null, `<div class="cover-v" style="left:432px;top:637px">Team Malwa (India)</div><div class="cover-v" style="left:555px;top:685px">Hardeep Singh</div><div class="cover-v" style="left:574px;top:732px">Theme 4, Media,</div><div class="cover-v" style="left:574px;top:778px">Content &amp; Digital</div><div class="cover-v" style="left:574px;top:824px">Experiences</div>
    <img class="body" src="${panel('cover')}" style="left:${5.7 * IN}px;top:${3.12 * IN}px;width:${3.95 * IN}px;height:${2.29 * IN}px">`],
  [3, 'brief'], [4, 'opp'], [5, 'features'], [6, 'flow'], [7, 'wire'], [8, 'arch'], [9, 'tech'], [10, 'cost'], [11, 'snaps'], [12, 'perf'], [13, 'future'], [14, 'links'],
  [15, 'gcp', `<div class="title">How we use Gemini, Cloud Run, Firestore and Firebase</div>`],
  [16, null],
];
const html = `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500&display=block"><style>
  @page { size: 10in 5.625in; margin: 0; } html, body { margin: 0; padding: 0; }
  .s { position: relative; width: 1600px; height: 900px; overflow: hidden; break-after: page; zoom: 0.6; }
  .s > img.bg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .body { position: absolute; }
  .wipe { position: absolute; background: #fff; }
  .cover-v { position: absolute; font: 400 36px/1 Figtree, sans-serif; color: #000; white-space: nowrap; }
  .title { position: absolute; left: 61px; top: 128px; font: 500 39px/1 Figtree, sans-serif; color: #000; }
</style></head><body>${SLIDES.map(([n, name, extra]) => `<section class="s"><img class="bg" src="${tpl(n)}">${name ? body(name) : ''}${extra ?? ''}</section>`).join('')}</body></html>`;

const file = path.join(deck, 'deck-pdf.html');
fs.writeFileSync(file, html);
const browser = await chromium.launch({ args: ['--mute-audio'] });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
await page.goto(`file://${file}`, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
const out = path.resolve(here, '../../print/Living-Textbook-final-pitch.pdf');
await page.pdf({ path: out, width: '10in', height: '5.625in', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
// previews of the cover and the new-title slide, to check the added text sits right
await page.screenshot({ path: path.join(deck, 'pdf-cover.png'), clip: { x: 0, y: 0, width: 1600, height: 900 } });
await browser.close();
// compress to under 5 MB for the upload form (images at 200 dpi, JPEG 85; the links stay)
const { execFileSync } = await import('node:child_process');
const tmp = out.replace(/\.pdf$/, '.big.pdf');
fs.renameSync(out, tmp);
execFileSync('gs', ['-q', '-dNOPAUSE', '-dBATCH', '-sDEVICE=pdfwrite', '-dCompatibilityLevel=1.6', '-dPDFSETTINGS=/ebook', '-dDownsampleColorImages=true', '-dColorImageResolution=200', '-dColorImageDownsampleType=/Bicubic', '-dAutoFilterColorImages=false', '-dColorImageFilter=/DCTEncode', '-dJPEGQ=85', `-sOutputFile=${out}`, tmp]);
fs.rmSync(tmp);
console.log(`${out}: ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
