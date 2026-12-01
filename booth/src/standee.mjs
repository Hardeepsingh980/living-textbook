// Roll-up standee, portrait. 3 ft x 6 ft by default (914 x 1829 mm); the same layout holds for 850 x 2000 mm.
import { fonts, dots, wordmark, underline, tick, qr } from './parts.mjs';
import { hero } from './hero.mjs';

export const sheet = (W = 914, H = 1829) => ({ name: `standee-${W}x${H}mm`, W, H, html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Living Textbook standee</title>${fonts}
<link rel="stylesheet" href="booth.css">
<style>
  :root { --W: ${W}mm; --H: ${H}mm; }
  .sheet { display: flex; flex-direction: column; padding: calc(var(--u) * 8) calc(var(--u) * 7) calc(var(--u) * 17); }
  .top { font-size: calc(var(--u) * 5.6); }
  h1 { font-size: calc(var(--u) * 10.6); line-height: 1.06; margin-top: calc(var(--u) * 5); letter-spacing: -0.01em; }
  .hero { width: calc(100% + var(--u) * 12); margin: calc(var(--u) * 1.5) calc(var(--u) * -6) 0; flex: 1 1 auto; min-height: 0; }
  .row { display: flex; align-items: center; gap: calc(var(--u) * 4); margin-top: calc(var(--u) * 2); }
  .points { flex: 1; display: grid; gap: calc(var(--u) * 3.4); }
  .points li { display: flex; gap: calc(var(--u) * 2.2); align-items: flex-start; font-size: calc(var(--u) * 4.3); line-height: 1.16; }
  .points ul { list-style: none; margin: 0; padding: 0; display: grid; gap: calc(var(--u) * 3.2); }
  .points svg { width: calc(var(--u) * 4.6); height: calc(var(--u) * 4.6); flex: none; margin-top: calc(var(--u) * 0.3); }
  .try { width: calc(var(--u) * 31); padding: calc(var(--u) * 2.6) calc(var(--u) * 2.6) calc(var(--u) * 2.2); transform: rotate(2deg); text-align: center; flex: none; }
  .try h2 { font-size: calc(var(--u) * 4.8); line-height: 1; white-space: nowrap; margin-bottom: calc(var(--u) * 1.8); }
  .try .qr { padding: calc(var(--u) * 1.4); border: calc(var(--u) * 0.3) solid var(--pencil); }
  .try p { font-size: calc(var(--u) * 2.75); line-height: 1.15; margin-top: calc(var(--u) * 1.6); }
  .foot { margin-top: calc(var(--u) * 5); padding-top: calc(var(--u) * 2.6); border-top: calc(var(--u) * 0.35) dashed var(--pencil-faint); display: flex; justify-content: space-between; align-items: baseline; gap: calc(var(--u) * 3); }
  .foot b { font-family: var(--font-head); font-size: calc(var(--u) * 3.5); white-space: nowrap; }
  .foot span { font-size: calc(var(--u) * 2.7); color: var(--pencil-soft); text-align: right; }
</style></head><body>
${dots(26, 1.15)}
<div class="sheet">
  <div class="top">${wordmark}</div>
  <h1>Point your phone<br>at a page.<br>It <span class="under">comes alive.${underline}</span></h1>
  ${hero('hero')}
  <div class="row">
    <div class="points"><ul>
      <li>${tick}<span>Any printed book. AI makes the lesson in seconds.</span></li>
      <li>${tick}<span>A tutor explains it out loud. Ask it anything.</span></li>
      <li>${tick}<span>Diagrams stand up in 3D on your desk.</span></li>
    </ul></div>
    <div class="postit try"><span class="tape"></span><h2>Try it now</h2><div class="qr">${qr('home')}</div><p>Point your camera here.<br>No app to install.</p></div>
  </div>
  <div class="foot"><b>Made with Gemini on Google Cloud</b><span>AI Builder Cup 2026</span></div>
</div>
</body></html>` });
