// Flex banner, landscape, 6 ft x 3 ft by default (1829 x 914 mm). Any 2:1 size prints from the same file (4x2, 8x4 ft).
// A second file, 6 ft x 2.5 ft (1829 x 762 mm), covers the front of a plain event table from its top edge to the floor:
// the same page, pressed flat (every height and the pictures scaled by k = (H / W) / 0.5).
// It is a page of a ruled school notebook: three steps in handwriting, and pictures of our 3D models taped on.
import { fonts, wordmark, underline, ring, qr, asset } from './parts.mjs';

const rules = (W, H, k) => {
  const u = W / 100, out = [];
  for (let y = 6 * k; y < (H / W) * 100; y += 5.5 * k) out.push(`<line x1="0" y1="${(y * u).toFixed(1)}mm" x2="100%" y2="${(y * u).toFixed(1)}mm" stroke="#b7c9e4" stroke-width="${(0.11 * u).toFixed(2)}mm"/>`);
  out.push(`<line x1="${9.2 * u}mm" y1="0" x2="${9.2 * u}mm" y2="100%" stroke="#ff7373" stroke-width="${(0.16 * u).toFixed(2)}mm"/>`);
  for (const y of [9 * k, 25 * k, 41 * k]) out.push(`<circle cx="${4.6 * u}mm" cy="${y * u}mm" r="${1.25 * u}mm" fill="#e5e0d8" stroke="rgba(45,45,45,0.35)" stroke-width="${0.1 * u}mm"/>`);
  return `<svg class="dots" aria-hidden="true">${out.join('')}</svg>`;
};
const card = (id, label, x, y, w, rot) => `<figure class="card" style="left:calc(var(--u)*${x});top:calc(var(--u)*${y});width:calc(var(--u)*${w});transform:rotate(${rot}deg)"><span class="tape"></span><img src="file://${asset(`model-${id}.png`)}" alt=""><figcaption>${label}</figcaption></figure>`;

export const sheets = () => [sheet(), sheet(1829, 762)];
export const sheet = (W = 1829, H = 914, k = (H / W) / 0.5) => ({ name: `flex-${W}x${H}mm`, W, H, html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Living Textbook flex</title>${fonts}
<link rel="stylesheet" href="booth.css">
<style>
  :root { --W: ${W}mm; --H: ${H}mm; }
  .abs { position: absolute; }
  .brand { left: calc(var(--u) * 12.5); top: calc(var(--u) * 1.9); font-size: calc(var(--u) * 3); }
  .step { left: calc(var(--u) * 12); display: flex; align-items: center; gap: calc(var(--u) * 1.6); font-family: var(--font-head); font-weight: 700; font-size: calc(var(--u) * 5.3); line-height: 1; white-space: nowrap; }
  .step svg.n { width: calc(var(--u) * 5.6); height: calc(var(--u) * 5.6); flex: none; }
  .step span { display: inline-block; }
  .s1 { top: calc(var(--u) * ${12.5 * k}); } .s2 { top: calc(var(--u) * ${23.5 * k}); } .s3 { top: calc(var(--u) * ${34.5 * k}); }
  .foot { left: calc(var(--u) * 12.5); top: calc(var(--u) * ${45 * k}); font-family: var(--font-head); font-weight: 700; font-size: calc(var(--u) * 1.9); color: var(--pencil-soft); }
  .card { position: absolute; margin: 0; background: #fff; border: calc(var(--u) * 0.2) solid var(--pencil); border-radius: var(--wobbly-md); box-shadow: calc(var(--u) * 0.45) calc(var(--u) * 0.45) 0 0 var(--pencil); padding: calc(var(--u) * 1) calc(var(--u) * 1) calc(var(--u) * 0.5); text-align: center; }
  .card img { width: 100%; display: block; }
  .card figcaption { font-family: var(--font-head); font-weight: 700; font-size: calc(var(--u) * 1.75); line-height: 1.3; }
  .card .tape, .try .tape { height: calc(var(--u) * 1.5); width: 30%; }
  .try { right: calc(var(--u) * 3.6); top: calc(var(--u) * ${25.6 * k - (k < 1 ? 3.4 : 0)}); width: calc(var(--u) * ${15.6 * k}); padding: calc(var(--u) * 1.3) calc(var(--u) * 1.3) calc(var(--u) * 1); transform: rotate(-2deg); text-align: center; border-width: calc(var(--u) * 0.2); box-shadow: calc(var(--u) * 0.45) calc(var(--u) * 0.45) 0 0 var(--pencil); }
  .try h2 { font-size: calc(var(--u) * ${2.5 * Math.min(1, k * 0.96)}); line-height: 1; margin-bottom: calc(var(--u) * 0.9); white-space: nowrap; }
  .try .qr { padding: calc(var(--u) * 0.7); border: calc(var(--u) * 0.15) solid var(--pencil); }
  .try p { font-size: calc(var(--u) * ${1.45 * Math.min(1, k)}); line-height: 1.15; margin-top: calc(var(--u) * 0.7); }
</style></head><body>
${rules(W, H, k)}
<div class="abs brand">${wordmark}</div>
<div class="abs step s1">${ring(1).replace('<svg', '<svg class="n"')}<span>Pick up a book.</span></div>
<div class="abs step s2">${ring(2).replace('<svg', '<svg class="n"')}<span>Point the phone.</span></div>
<div class="abs step s3">${ring(3).replace('<svg', '<svg class="n"')}<span>It <span class="under">comes alive.${underline}</span></span></div>
<div class="abs foot">Any printed book. AI makes every lesson, with Gemini on Google Cloud.</div>
${card('solar-system', 'the solar system', 60.6, 3.4 * k, 20.4 * k, -2.5)}
${card('heart', 'the heart', 60.6 + 21.8 * k, 3 * k, 14.4 * k, 3)}
${card('volcano', 'a volcano', 64.4, 23 * k, 15.6 * k, 2)}
<div class="abs postit try"><span class="tape"></span><h2>Try it now</h2><div class="qr">${qr('home')}</div><p>Point your camera here.</p></div>
</body></html>` });
