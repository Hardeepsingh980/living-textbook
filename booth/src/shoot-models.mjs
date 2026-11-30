// Takes large pictures of our own 3D desk models from the live site, for print.
//   node booth/src/shoot-models.mjs <base url> id [id ...]
import { createRequire } from 'node:module';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../apps/server/package.json'));
const { chromium } = require('playwright');
const sharp = require('sharp');
const PAPER = '#fdfbf7';
const [base, ...ids] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 960, height: 720 }, deviceScaleFactor: 4 });
for (const id of ids) {
  const page = await ctx.newPage();
  await page.goto(`${base}/ar/${id}?poster`, { waitUntil: 'domcontentloaded' });
  const ok = await page.waitForFunction(() => !!window.__desk, null, { timeout: 40000 }).then(() => true, () => false);
  if (!ok) { console.log(`FAIL ${id} at ${page.url()}`); await page.close(); continue; }
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(3500);
  const shot = await page.screenshot({ type: 'png' });
  // cut close to the model, then make the paper pure white so that "multiply" leaves no box on the print
  const cut = await sharp(shot).trim({ background: PAPER, threshold: 14 }).extend({ top: 40, bottom: 40, left: 40, right: 40, background: PAPER }).toBuffer();
  const info = await sharp(cut).linear([255 / 253, 255 / 251, 255 / 247], [0, 0, 0]).png().toFile(path.join(here, 'assets', `model-${id}.png`));
  console.log(`${id} ${info.width}x${info.height}`);
  await page.close();
}
await browser.close();
