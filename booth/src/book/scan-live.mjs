// The reader's whole journey on the live site, with a simulated camera that looks at one page of the demo book:
// scanner -> the page is recognised -> its stored lesson opens on the page. Sound is muted.
//   node booth/src/book/scan-live.mjs <page number> <out.jpg> [base url]
import { createRequire } from 'node:module';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../../apps/server/package.json'));
const { chromium } = require('playwright');
const sharp = require('sharp');
const [n = '1', out, base = 'https://living-book-945707801757.asia-south1.run.app'] = process.argv.slice(2);
const simpage = `/api/lib/files/books/living-textbook-demo/ch01/p${String(n).padStart(3, '0')}.jpg`;
const browser = await chromium.launch({ args: ['--mute-audio', '--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });
const ctx = await browser.newContext({ viewport: { width: 430, height: 860 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.message).slice(0, 160)));
await page.goto(`${base}/scan?sim=1&simpage=${encodeURIComponent(simpage)}`, { waitUntil: 'load' });
await page.waitForTimeout(3500);
const t0 = Date.now();
await page.getByRole('button', { name: 'Bring it to life' }).click();
const shots = [];
for (const at of [2500, 6000, 10000, 16000]) {
  const w = at - (Date.now() - t0); if (w > 0) await page.waitForTimeout(w);
  const st = await page.evaluate(() => ({ cls: document.querySelector('.experience')?.className ?? '(scanner)', url: location.pathname, desk: [...document.querySelectorAll('button')].some((b) => /On my desk/.test(b.textContent || '')) }));
  console.log(`${(at / 1000).toFixed(1)} s: ${st.url} | ${st.cls}${st.desk ? ' | "On my desk" is offered' : ''}`);
  shots.push(await page.screenshot({ type: 'png' }));
}
await browser.close();
const W = 322, H = 645;
const tiles = await Promise.all(shots.map(async (s, k) => ({ input: await sharp(s).resize({ width: W, height: H }).png().toBuffer(), left: k * (W + 6), top: 0 })));
await sharp({ create: { width: shots.length * (W + 6), height: H, channels: 3, background: '#555' } }).composite(tiles).jpeg({ quality: 85 }).toFile(out);
console.log(out, errors.length ? `errors: ${errors.slice(0, 4).join(' | ')}` : '');
