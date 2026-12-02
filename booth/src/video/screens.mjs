// Screen recordings of the live site for the demo video (S1 to S3), muted, through the browser's own frame stream
// (sharper than Playwright's video recorder). Each one becomes booth/video/made/<name>.mp4, 1920 x 1080, 30 fps.
//   node booth/src/video/screens.mjs [S1 S2 S3]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../../apps/server/package.json'));
const { chromium } = require('playwright');
const BASE = process.env.LIVE_URL || 'https://living-book-945707801757.asia-south1.run.app';
const out = path.resolve(here, '../../video/made');
fs.mkdirSync(out, { recursive: true });

const SCENES = {
  // S1: the 3D library, the camera turns round the room
  S1: { path: '/books?class=8&3d=full', store: { 'lb.books.view': '3d', 'lb.books.hint': '1' }, wait: '.bk-lib.is-3d.is-ready', settle: 2500,
    act: async (p) => { await p.locator('.bk-tool', { hasText: 'Look around' }).first().click({ timeout: 8000 }); }, length: 9 },
  // S2: a search typed in Hindi, letter by letter, and its results
  S2: { path: '/search', wait: 'input[type="search"]', settle: 1500, length: 9,
    act: async (p) => { const i = p.locator('input[type="search"]').first(); await i.click(); await i.pressSequentially('प्रकाश का अपवर्तन', { delay: 110 }); await p.waitForTimeout(400); await i.press('Enter'); } },
  // S3: the same lesson as a colour-blind student sees it
  S3: { path: '/settings/every-learner', wait: '.every-learner .el-compare', settle: 1500, length: 8,
    act: async (p) => { await p.locator('.every-learner [role="radio"]', { hasText: 'Colour blindness' }).first().click({ timeout: 8000 }); await p.waitForTimeout(1200); await p.locator('.el-see').first().click({ timeout: 8000 }).catch(() => {}); } },
};

const want = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] });
await fetch(`${BASE}/api/warm`).catch(() => {});
for (const [name, s] of Object.entries(SCENES)) {
  if (want.length && !want.includes(name)) continue;
  const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.2 });
  await ctx.addInitScript((kv) => { try { for (const [k, v] of Object.entries(kv)) localStorage.setItem(k, v); } catch {} }, s.store ?? {});
  const page = await ctx.newPage();
  await page.goto(BASE + s.path, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForSelector(s.wait, { timeout: 40000 });
  await page.waitForTimeout(s.settle);
  // record: every frame the page paints, with its time
  const dir = fs.mkdtempSync(path.join(out, `.${name}-`));
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    const file = path.join(dir, `${String(frames.length).padStart(5, '0')}.jpg`);
    fs.writeFileSync(file, Buffer.from(f.data, 'base64'));
    frames.push({ file, t: f.metadata.timestamp });
    await cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  const t0 = Date.now();
  await page.waitForTimeout(700);
  await s.act(page).catch((e) => console.log(`  ${name}: action failed: ${e.message.split('\n')[0]}`));
  await page.waitForTimeout(Math.max(0, s.length * 1000 - (Date.now() - t0)));
  await cdp.send('Page.stopScreencast');
  await page.waitForTimeout(300);
  // a concat list with each frame's real duration, so the video runs in real time
  // the last frame is held until the clip has its full length (the page sends a frame only when something changes)
  const tEnd = frames[0].t + s.length;
  const list = frames.map((f, i) => `file '${f.file}'\nduration ${Math.max(0.001, ((frames[i + 1]?.t ?? Math.max(tEnd, f.t + 0.1)) - f.t)).toFixed(4)}`).join('\n') + `\nfile '${frames.at(-1).file}'\n`;
  fs.writeFileSync(path.join(dir, 'list.txt'), list);
  const mp4 = path.join(out, `${name}.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), '-vf', 'scale=1920:1080:flags=lanczos,fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-an', mp4]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`${name}: ${frames.length} frames -> ${mp4}`);
  await ctx.close();
}
await browser.close();
