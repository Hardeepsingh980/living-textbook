// Animated panels for the demo video, in our look, rendered frame by frame (exact 30 fps, no dropped frames):
//   M1 how a page becomes a lesson, M2 the architecture, M3 the test results, M4 one lesson for every learner,
//   END the end card. Output: booth/video/made/<name>.mp4, 1920 x 1080, silent.
//   node booth/src/video/motion.mjs [M1 M2 M3 M4 END]
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fonts as baseFonts, wordmark, underline, ring, tick, qr, flagIN } from '../parts.mjs';
import { facts as F, n } from '../facts.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../../apps/server/package.json'));
const { chromium } = require('playwright');
const out = path.resolve(here, '../../video/made');
fs.mkdirSync(out, { recursive: true });
const boothCss = fs.readFileSync(path.resolve(here, '../booth.css'), 'utf8');
const fonts = baseFonts.replace('family=Kalam', 'family=Noto+Sans:wght@400;700&family=Kalam');
const shot = (name) => `file://${path.resolve(here, '../../book/shots', name)}`;
const P = F.pipeline;
// timings that follow the voiceover (written by edit.mjs from the line times); without the file, the defaults below
const timingFile = path.resolve(here, '../../video/made/timing.json');
const T = fs.existsSync(timingFile) ? JSON.parse(fs.readFileSync(timingFile, 'utf8')) : {};
const st = (i, x) => T.M1?.stages?.[i] ?? 0.9 + (x / 100) * 4.2;
const cd = (i) => T.M3?.cards?.[i] ?? [0.8, 1.5, 2.2, 2.9][i];

const css = `
  :root { --W: 1920px; --H: 1080px; --red: #e03e3e; --red-w: #ffe1e1; --blue: #2d5da1; --blue-w: #dbe7f7; --green: #2a8048; --green-w: #e2f5e3; --yellow-w: #fff6c4; --purple: #7b4bb3; --purple-w: #efe5fa; --teal: #16827a; --teal-w: #dcf3f0; }
  body { background: var(--paper); font-size: 34px; }
  .stage { position: absolute; inset: 0; padding: 90px 120px; display: flex; flex-direction: column; }
  h1 { font-size: 78px; line-height: 1.05; }
  .kick { font: 700 24px/1 'Noto Sans', sans-serif; letter-spacing: 0.14em; text-transform: uppercase; color: #fff; background: var(--pencil); padding: 10px 16px; border-radius: 8px; align-self: flex-start; margin-bottom: 26px; }
  .card { background: #fff; border: 4px solid var(--pencil); border-radius: var(--wobbly-md); box-shadow: 9px 9px 0 0 var(--pencil); }
  .in { opacity: 0; animation: in 0.6s cubic-bezier(.2,.8,.3,1.2) forwards; }
  @keyframes in { from { opacity: 0; transform: translateY(26px) scale(0.96); } to { opacity: 1; transform: none; } }
  .draw { stroke-dasharray: 2000; stroke-dashoffset: 2000; animation: draw 1.4s ease-out forwards; }
  @keyframes draw { to { stroke-dashoffset: 0; } }
  .grow { transform-origin: left center; transform: scaleX(0); animation: grow 4.2s linear forwards; }
  @keyframes grow { to { transform: scaleX(1); } }
`;
const d = (s) => `animation-delay:${s}s`;
const dots = `<svg class="dots" aria-hidden="true"><defs><pattern id="dp" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="22" cy="22" r="2.2" fill="#e5e0d8"/></pattern></defs><rect width="100%" height="100%" fill="url(#dp)"/></svg>`;

// ---- M1: how a page becomes a lesson
const stepT = [[P.firstWords, 'it reads the page', 'Gemini 3.1 Flash-Lite'], [P.firstPicture, 'the drawing moves', 'the first scene, on the paper'], [P.voice, 'the voice starts', 'Gemini 3.8 TTS'], [P.checked, 'checked and complete', 'a second model checks every number']];
const M1 = { length: T.M1?.length ?? 9, html: `${dots}<div class="stage">
  <span class="kick in" style="${d(0)}">A page it has never seen</span>
  <h1 class="in" style="${d(0.2)}">From photo to a checked lesson</h1>
  <div style="position:relative;margin-top:150px;height:460px">
    <div style="position:absolute;left:0;right:0;top:66px;height:12px;background:#ece7df;border-radius:6px"></div>
    <div class="grow" style="position:absolute;left:0;right:0;top:66px;height:12px;background:var(--red);border-radius:6px;${d(0.9)};animation-duration:${Math.max(1, st(3, 87.5) - 0.9 + 0.3).toFixed(2)}s"></div>
    ${stepT.map(([t, head, sub], i) => { const x = 12.5 + i * 25; return `<div class="in" style="position:absolute;left:${x}%;top:0;margin-left:-200px;width:400px;text-align:center;${d(st(i, x))}">
      <div class="card" style="display:inline-block;background:var(--postit);padding:12px 22px 6px;font-family:var(--font-head);font-weight:700;font-size:66px;line-height:1">${t.toFixed(1)} s</div>
      <div style="font-family:var(--font-head);font-weight:700;font-size:46px;margin-top:26px;line-height:1.1">${head}</div>
      <div style="font-size:30px;color:var(--pencil-soft);margin-top:8px;line-height:1.2">${sub}</div></div>`; }).join('')}
  </div>
  <div class="in" style="${d(T.M1?.saved ?? 6.2)};display:flex;align-items:center;gap:18px;font-size:34px;margin-top:auto">${tick.replace('<svg', '<svg style="width:44px;height:44px"')}<span><b style="font-family:var(--font-head)">Saved with the page.</b> The next student opens it at once, for free.</span></div>
  <div class="cap" style="position:absolute;right:120px;bottom:40px;font-size:22px;color:var(--pencil-soft)">Medians of 10 test pages on Cloud Run, 30 Nov 2026</div>
</div>` };

// ---- M2: architecture
const box = (head, lines, colour, delay, style = '') => `<div class="card in" style="background:var(--${colour}-w);padding:30px 34px 32px;${d(delay)};${style}"><b style="font-family:var(--font-head);font-size:52px;line-height:1.05;display:block;color:var(--${colour});margin-bottom:6px">${head}</b>${lines.map((l) => `<span style="display:block;font-size:34px;line-height:1.32">${l}</span>`).join('')}</div>`;
const arrow = (delay) => `<svg viewBox="0 0 90 40" style="width:90px;height:40px;flex:none"><path class="draw" style="${d(delay)}" d="M4 20 H76 M60 6 L82 20 L60 34" fill="none" stroke="#2d2d2d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const M2 = { length: 8, html: `${dots}<div class="stage">
  <span class="kick in" style="${d(0)}">Under the hood</span>
  <h1 class="in" style="${d(0.2)}">One Cloud Run service and Gemini</h1>
  <div style="display:flex;align-items:center;gap:14px;flex:1">
    ${box('The phone', ['Camera in the browser', 'Page tracking', 'The lesson drawn on the paper', 'Firebase sign-in'], 'blue', 0.8, 'width:420px')}
    ${arrow(1.4)}
    <div style="display:flex;flex-direction:column;gap:22px;flex:1">
      ${box('Cloud Run', ['Read, build, voice, check', 'Page recognition, search', 'The voice tutor, REST API'], 'green', 1.8)}
      ${box('Firestore', ['Every lesson, kept and shared'], 'teal', 3.0)}
    </div>
    ${arrow(2.6)}
    ${box('Gemini', ['3.1 Flash-Lite: fast read', '4 Hydrogen: the scene', '3.8 Flash: the check', '3.8 Live: the tutor', 'Embedding 2: pages'], 'red', 3.6, 'width:450px')}
  </div>
</div>` };

// ---- M3: the test results, counting up
const count = (to, delay, suffix = '', from = 0) => `<b class="num" data-to="${to}" data-from="${from}" data-delay="${delay}" data-suffix="${suffix}" style="font-family:var(--font-head);font-size:96px;line-height:1;color:var(--green)">${from}${suffix}</b>`;
const res = (big, head, sub, delay) => `<div class="card in" style="background:var(--green-w);padding:36px 34px 38px;${d(delay)}"><div style="white-space:nowrap">${big}</div><div style="font-family:var(--font-head);font-weight:700;font-size:40px;margin-top:10px;line-height:1.1">${head}</div><div style="font-size:27px;color:var(--pencil-soft);margin-top:6px">${sub}</div></div>`;
const M3 = { length: T.M3?.length ?? 8, html: `${dots}<div class="stage">
  <span class="kick in" style="${d(0)}">Tested on purpose</span>
  <h1 class="in" style="${d(0.2)}">Known answers. Planted mistakes.</h1>
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:34px;margin:auto 0">
    ${res(`${count(P.values[0], cd(0) + 0.1)}<span style="font-family:var(--font-head);font-size:46px;color:var(--green)"> / ${P.values[1]}</span>`, 'numbers read right', '10 test pages', cd(0))}
    ${res(`${count(F.planted.cases, cd(1) + 0.1)}<span style="font-family:var(--font-head);font-size:46px;color:var(--green)"> / ${F.planted.cases}</span>`, 'planted mistakes caught', 'wrong numbers, false sentences', cd(1))}
    ${res(`${count(0, cd(2) + 0.1, '', 0)}`, 'wrong pages named', `in ${F.match.photos} phone photos`, cd(2))}
    ${res(`${count(99.2, cd(3) + 0.1, '%')}`, 'pages recognised', `${F.match.right[0]} of ${F.match.right[1]} photos`, cd(3))}
  </div>
  <div class="in" style="${d(T.M3?.foot ?? 4.6)};font-size:30px;color:var(--pencil-soft)">Every test runs again from our GitHub repository. ${F.tests} automated tests run on every change.</div>
</div>
<script>window.__frame = (t) => { for (const e of document.querySelectorAll('.num')) { const to = +e.dataset.to, from = +e.dataset.from, d0 = +e.dataset.delay; const k = Math.max(0, Math.min(1, (t - d0) / 1.4)); const e2 = 1 - Math.pow(1 - k, 3); const v = from + (to - from) * e2; e.textContent = (to % 1 ? v.toFixed(1) : Math.round(v)) + e.dataset.suffix; } };</script>` };

// ---- M4: one lesson, three learners
const learner = (img, head, sub, delay) => `<div class="in" style="${d(delay)};display:flex;flex-direction:column;align-items:center;gap:20px">
  <div class="card" style="width:500px;height:600px;overflow:hidden;padding:0;background:#fff"><img src="${shot(img)}" style="width:190%;display:block;margin:-330px 0 0 -230px" alt=""></div>
  <div style="text-align:center"><b style="font-family:var(--font-head);font-size:42px;display:block;line-height:1.05">${head}</b><span style="font-size:27px;color:var(--pencil-soft)">${sub}</span></div></div>`;
const M4 = { length: 7, html: `${dots}<div class="stage" style="padding-top:70px">
  <h1 class="in" style="${d(0)};text-align:center;font-size:70px">One lesson, made for every learner</h1>
  <div style="display:flex;justify-content:center;gap:56px;margin-top:46px">
    ${learner('lesson-default.jpg', 'As made', 'the page, alive', 0.6)}
    ${learner('lesson-colour.jpg', 'Colour blind', 'shapes and words carry the meaning', 1.6)}
    ${learner('lesson-low-vision.jpg', 'Low vision', 'bigger, bolder, clearer', 2.6)}
  </div>
</div>` };

// ---- END: the end card
const END = { length: 7, html: `${dots}<div class="stage" style="flex-direction:row;align-items:center;gap:90px;padding:80px 140px">
  <div style="flex:1;display:flex;flex-direction:column;gap:34px">
    <div class="in" style="${d(0)};font-size:44px">${wordmark}</div>
    <h1 class="in" style="${d(0.3)};font-size:96px">Every printed page <span class="under">can teach.${underline}</span></h1>
    <div class="in" style="${d(1.0)};font-size:34px;color:var(--blue)">living-book-945707801757.asia-south1.run.app</div>
    <div class="in" style="${d(1.5)};display:flex;align-items:center;gap:20px;margin-top:20px">
      <span style="font: 700 24px/1 'Noto Sans', sans-serif; letter-spacing: 0.1em; text-transform: uppercase; color: #fff; background: var(--red); padding: 12px 18px; border-radius: 8px">Team Malwa, India</span>
      <span style="display:inline-flex;align-items:center;gap:14px;font-family:var(--font-head);font-weight:700;font-size:36px"><span style="height:38px;display:inline-flex">${flagIN.replace('class="flag"', 'class="flag" style="height:38px;width:auto"')}</span>Made in India</span>
    </div>
    <div class="in" style="${d(1.8)};font-family:var(--font-head);font-weight:700;font-size:46px">Hardeep Singh &amp; Ritul Dhadwal</div>
  </div>
  <div class="postit in" style="--u:19px;${d(0.8)};width:470px;padding:30px;text-align:center;transform:rotate(-2deg)"><span class="tape"></span><b style="font-family:var(--font-head);font-size:52px;display:block;margin-bottom:16px">Try it now</b><div class="qr" style="padding:12px;border:3px solid var(--pencil)">${qr('home')}</div></div>
</div>` };

const ALL = { M1, M2, M3, M4, END };
const want = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--mute-audio'] });
for (const [name, m] of Object.entries(ALL)) {
  if (want.length && !want.includes(name)) continue;
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const file = path.join(out, `.${name}.html`);
  fs.writeFileSync(file, `<!doctype html><html lang="en"><head><meta charset="utf-8">${fonts}<style>${boothCss}</style><style>${css}</style></head><body>${m.html}</body></html>`);
  await page.goto(`file://${file}`, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
  const dir = fs.mkdtempSync(path.join(out, `.${name}-`));
  const N = Math.round(m.length * 30);
  for (let i = 0; i < N; i++) {
    const t = i / 30;
    await page.evaluate((ms) => { document.getAnimations().forEach((a) => { a.currentTime = ms; }); window.__frame?.(ms / 1000); }, t * 1000);
    await page.screenshot({ path: path.join(dir, `${String(i).padStart(5, '0')}.png`) });
  }
  const mp4 = path.join(out, `${name}.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', path.join(dir, '%05d.png'), '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-pix_fmt', 'yuv420p', mp4]);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.rmSync(file, { force: true });
  console.log(`${name}: ${N} frames -> ${mp4}`);
  await ctx.close();
}
await browser.close();
