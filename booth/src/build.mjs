// Builds the print files:  node booth/src/build.mjs [name ...]
// For each sheet: a PDF at the real size (text stays as text), a full-size JPG, and a small PNG to look at.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../apps/server/package.json'));
const { chromium } = require('playwright');
const sharp = require('sharp');
const out = path.resolve(here, '../print');
const tmp = path.join(here, '.html');
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(tmp, { recursive: true });
fs.copyFileSync(path.join(here, 'booth.css'), path.join(tmp, 'booth.css'));

const want = process.argv.slice(2);
const mods = { standee: './standee.mjs', flex: './flex.mjs', brochure: './brochure.mjs', flyer: './flyer.mjs', desk: './desk.mjs' };
const sheets = [];
for (const [key, file] of Object.entries(mods)) {
  if (want.length && !want.includes(key)) continue;
  if (!fs.existsSync(path.join(here, file))) continue;
  const m = await import(file);
  for (const s of m.sheets ? m.sheets() : [m.sheet()]) sheets.push(s);
}
const px = (mm) => Math.round((mm * 96) / 25.4);
const browser = await chromium.launch({ args: ['--mute-audio'] });
for (const s of sheets) {
  const file = path.join(tmp, `${s.name}.html`);
  fs.writeFileSync(file, s.html);
  const pages = s.pages || 1;
  const scale = s.jpgScale || 1;
  const ctx = await browser.newContext({ viewport: { width: px(s.W), height: px(s.H) * pages }, deviceScaleFactor: scale });
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') console.log('  page error:', m.text().slice(0, 200)); });
  await page.goto(`file://${file}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const missing = await page.evaluate(() => ['700 20px Kalam', '20px "Patrick Hand"', '20px "Noto Serif"'].filter((f) => !document.fonts.check(f)));
  if (missing.length) console.log('  FONT NOT LOADED:', missing.join(', '));
  await page.waitForTimeout(400);
  await page.pdf({ path: path.join(out, `${s.name}.pdf`), width: `${s.W}mm`, height: `${s.H}mm`, printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 }, preferCSSPageSize: false });
  for (let i = 0; i < pages; i++) {
    const tag = pages > 1 ? `-${i + 1}` : '';
    const shot = await page.screenshot({ type: 'png', clip: { x: 0, y: px(s.H) * i, width: px(s.W), height: px(s.H) } });
    if (s.jpg !== false) await sharp(shot).flatten({ background: '#fdfbf7' }).jpeg({ quality: 93, chromaSubsampling: '4:4:4' }).withMetadata({ density: Math.round(96 * scale) }).toFile(path.join(out, `${s.name}${tag}.jpg`));
    await sharp(shot).resize({ width: s.W > s.H ? 1500 : 900, withoutEnlargement: true }).png().toFile(path.join(out, `preview-${s.name}${tag}.png`));
  }
  console.log(`${s.name}: ${s.W} x ${s.H} mm, ${pages} page(s)`);
  await ctx.close();
}
await browser.close();
