// Two more sheets: the plan of the desk (for us, not for print at the venue) and a folded card that stands on the desk.
import path from 'node:path';
import { fonts, wordmark, underline, ring, asset, dots } from './parts.mjs';
import { hero } from './hero.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const print = (f) => `file://${path.resolve(here, '../print', f)}`;

const num = (n, x, y) => `<g transform="translate(${x - 21} ${y - 21}) scale(0.7)">${ring(n).replace(/<\/?svg[^>]*>/g, '')}</g>`;
const flag = (x, y, c) => `<rect x="${x}" y="${y}" width="16" height="7" fill="${c}" stroke="#2d2d2d" stroke-width="1.5"/>`;
const sticky = (x, y, r) => `<rect x="${x}" y="${y}" width="34" height="34" fill="#fff9c4" stroke="#2d2d2d" stroke-width="2" transform="rotate(${r} ${x + 17} ${y + 17})"/><path d="M${x + 7} ${y + 12} h20 M${x + 7} ${y + 20} h14" stroke="#2d2d2d" stroke-width="1.6" transform="rotate(${r} ${x + 17} ${y + 17})"/>`;

// The plan is for a plain event table (about 1.8 m x 0.75 m, 75 cm high) with two chairs: no wall, no standee, no screen.
// Drawn at 400 units a metre. Front view below, the table seen from above in the corner.
const scene = `
<svg viewBox="0 20 1040 720" class="scene" aria-hidden="true">
  <g stroke="#2d2d2d" stroke-linejoin="round" stroke-linecap="round">
    <path d="M10 720 H1030" stroke-width="4"/>
    <!-- the table: top and its front, covered by the table-front flex -->
    <path d="M60 420 L780 420 L812 388 L92 388 Z" fill="#fff" stroke-width="4"/>
    <path d="M110 418 L118 390" stroke="#ff4d4d" stroke-width="3"/>
    <image href="${print('preview-flex-1829x762mm.png')}" x="60" y="420" width="720" height="300" preserveAspectRatio="none"/>
    <rect x="60" y="420" width="720" height="300" fill="none" stroke-width="4"/>
    <path d="M780 420 L812 388 V690 L780 720 Z" fill="#e8e2d6" stroke-width="4"/>
    <!-- topics that visitors wrote on the paper top -->
    <text font-family="Kalam" font-size="13" fill="#2d5da1" stroke="none"><tspan x="510" y="417">black holes</tspan><tspan x="652" y="417">fractions</tspan></text>
    <!-- the A3 poster on a small easel, at the back -->
    <path d="M540 390 L566 236 M624 390 L598 236 M582 236 V392" fill="none" stroke-width="4"/>
    <image href="${print('preview-flyer-A4.png')}" x="524" y="200" width="116" height="164"/>
    <rect x="524" y="200" width="116" height="164" fill="none" stroke-width="3"/>
    <rect x="518" y="362" width="128" height="9" fill="#b98a5e" stroke-width="3"/>
    <!-- the open book, the phone on its arm, the lamp -->
    <path d="M300 414 L460 414 L476 396 L316 396 Z" fill="#fff" stroke-width="3"/><path d="M380 414 L396 396" stroke-width="2"/>
    <path d="M410 409 l12 -9 l12 9 z" fill="#ffd9a8" stroke-width="1.6"/><path d="M322 409 h40 M328 403 h36" stroke-width="1.4"/>
    <path d="M494 404 C 506 330, 484 288, 456 292" fill="none" stroke-width="6"/><rect x="482" y="400" width="26" height="14" fill="#2d2d2d"/>
    <path d="M364 304 L452 304 L446 286 L358 286 Z" fill="#2d2d2d" stroke-width="3"/><path d="M370 300 L446 300 L442 290 L366 290 Z" fill="#fff9c4" stroke="none"/>
    <path d="M378 312 L360 392 M436 312 L452 392" stroke="#2d5da1" stroke-width="2.4" stroke-dasharray="6 6" fill="none"/>
    <path d="M250 404 h40 M270 404 V318 L304 292" fill="none" stroke-width="5"/><path d="M290 280 L326 296 L314 318 L278 302 Z" fill="#fff9c4" stroke-width="3"/>
    <!-- books with flags, and the tent card -->
    <rect x="92" y="392" width="110" height="16" fill="#b9d3f0" stroke-width="3"/><rect x="98" y="376" width="104" height="16" fill="#ffd9a8" stroke-width="3"/>
    <rect x="90" y="360" width="112" height="16" fill="#c9e7c6" stroke-width="3"/><rect x="100" y="344" width="98" height="16" fill="#f6c1c1" stroke-width="3"/><rect x="94" y="328" width="106" height="16" fill="#fff9c4" stroke-width="3"/>
    ${flag(198, 347, '#ff4d4d')}${flag(200, 364, '#2d5da1')}${flag(198, 380, '#ff4d4d')}${flag(200, 396, '#2d5da1')}
    <path d="M216 412 L246 352 L276 412" fill="#fff" stroke-width="3"/><path d="M232 392 h28 M236 382 h20" stroke-width="1.6"/>
    <!-- flyers in a holder, pencils, the flag of India -->
    <path d="M656 404 L656 346 L702 346 L702 404 Z" fill="#eef4fb" stroke-width="3"/><image href="${print('preview-flyer-A4.png')}" x="660" y="350" width="38" height="54"/>
    <path d="M712 404 L712 368 L738 368 L738 404 Z" fill="#fff" stroke-width="3"/><path d="M717 368 L713 336 M725 368 L725 332 M733 368 L738 338" stroke="#e0a800" stroke-width="5"/>
    <path d="M746 404 h26 M759 404 V318" fill="none" stroke-width="3"/>
    <rect x="759" y="318" width="45" height="10" fill="#FF9933" stroke="none"/><rect x="759" y="328" width="45" height="10" fill="#fff" stroke="none"/><rect x="759" y="338" width="45" height="10" fill="#138808" stroke="none"/>
    <circle cx="781.5" cy="333" r="3.8" fill="none" stroke="#000080" stroke-width="1.4"/><rect x="759" y="318" width="45" height="30" fill="none" stroke-width="2"/>
    <!-- the student's chair, in front, turned to the book; its sign -->
    <path d="M884 556 H970 L962 720 M892 556 L900 720 M884 556 V430 L900 428 L900 556" fill="none" stroke-width="6"/>
    <rect x="876" y="540" width="104" height="18" rx="4" fill="#c9d8ec" stroke-width="4"/>
    <rect x="862" y="436" width="56" height="78" fill="#fff" stroke-width="3" transform="rotate(-3 890 475)"/>
    <text x="890" y="470" text-anchor="middle" font-family="Kalam" font-weight="700" font-size="12" fill="#2d2d2d" stroke="none" transform="rotate(-3 890 475)"><tspan x="890" dy="0">Take a</tspan><tspan x="890" dy="14">seat.</tspan></text>
  </g>
  <!-- seen from above -->
  <g transform="translate(40 24) scale(0.7)" stroke="#2d2d2d" stroke-linejoin="round" stroke-linecap="round">
    <text x="0" y="16" font-family="Kalam" font-weight="700" font-size="22" fill="#2d2d2d" stroke="none">Seen from above</text>
    <text x="196" y="52" text-anchor="middle" font-family="Kalam" font-size="15" fill="#2d2d2d" stroke="none">we stand here, no chairs</text>
    <rect x="300" y="38" width="44" height="40" rx="6" fill="#e8e2d6" stroke-width="3"/><text x="322" y="62" text-anchor="middle" font-family="Kalam" font-size="11" fill="#2d2d2d" stroke="none">bags</text>
    <rect x="16" y="84" width="360" height="150" fill="#fff" stroke-width="4"/><path d="M32 84 V234" stroke="#ff4d4d" stroke-width="2.5"/>
    <rect x="44" y="100" width="56" height="74" fill="#ffd9a8" stroke-width="3"/><rect x="50" y="106" width="56" height="74" fill="#c9e7c6" stroke-width="3"/>
    <rect x="164" y="92" width="64" height="18" fill="#b98a5e" stroke-width="3"/>
    <rect x="146" y="150" width="100" height="70" fill="#fff" stroke-width="3"/><path d="M196 150 V220" stroke-width="2"/>
    <circle cx="214" cy="140" r="7" fill="#2d2d2d" stroke="none"/><path d="M214 140 C 250 140, 268 170, 268 230" fill="none" stroke-width="4"/>
    <circle cx="128" cy="150" r="10" fill="#fff9c4" stroke-width="3"/>
    <rect x="284" y="110" width="40" height="54" fill="#eef4fb" stroke-width="3"/><circle cx="342" cy="186" r="12" fill="#fff" stroke-width="3"/><circle cx="358" cy="104" r="5" fill="#FF9933" stroke-width="2"/>
    <path d="M120 206 l14 -14 l14 14 Z" fill="#fff" stroke-width="2.4"/>
    <rect x="170" y="252" width="54" height="50" rx="8" fill="#c9d8ec" stroke-width="3" transform="rotate(-10 197 277)"/>
    <text x="250" y="284" font-family="Kalam" font-size="15" fill="#2d2d2d" stroke="none">the student's chair</text>
    <path d="M10 330 H380" stroke="#2d5da1" stroke-width="3" stroke-dasharray="9 8"/><path d="M366 320 L382 330 L366 340" fill="none" stroke="#2d5da1" stroke-width="3"/>
    <text x="10" y="356" font-family="Kalam" font-weight="700" font-size="16" fill="#2d5da1" stroke="none">judges walk past</text>
  </g>
  ${num(1, 80, 560)}${num(2, 132, 434)}${num(3, 664, 214)}${num(4, 300, 426)}${num(5, 246, 286)}${num(6, 352, 260)}${num(7, 74, 322)}${num(8, 680, 324)}${num(9, 830, 304)}${num(10, 994, 452)}
</svg>`;

const item = (n, head, text) => `<li>${ring(n)}<div><b>${head}</b><p>${text}</p></div></li>`;

const plan = () => ({ name: 'desk-plan-A3', W: 420, H: 297, jpg: false, html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Desk plan</title>${fonts}
<link rel="stylesheet" href="booth.css">
<style>
  :root { --W: 420mm; --H: 297mm; }
  .sheet { display: grid; grid-template-columns: 252mm 1fr; gap: 6mm; padding: 13mm 14mm 11mm; }
  .left { display: flex; flex-direction: column; min-height: 0; }
  h1 { font-size: 30pt; line-height: 1.05; }
  .lede { font-size: 15pt; color: var(--pencil-soft); margin-top: 1.5mm; }
  .scene { flex: 1; min-height: 0; width: 100%; margin-top: 2mm; }
  ol { list-style: none; margin: 3mm 0 0; padding: 0; display: grid; gap: 1.6mm; }
  ol li { display: grid; grid-template-columns: 8.5mm 1fr; gap: 2.6mm; align-items: start; }
  li svg { width: 8.5mm; height: 8.5mm; }
  li b { font-family: var(--font-head); font-size: 12.6pt; line-height: 1.15; display: block; }
  li p { font-size: 11pt; line-height: 1.18; }
  .right .wordmark { font-size: 15pt; }
  h2 { font-size: 16pt; margin-top: 4mm; }
  .take { list-style: none; margin: 1.6mm 0 0; padding: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 1.2mm 4mm; }
  .take li { display: block; font-size: 10.6pt; line-height: 1.18; padding-left: 6mm; position: relative; }
  .take li::before { content: ''; position: absolute; left: 0; top: 0.4mm; width: 3.2mm; height: 3.2mm; border: 0.5mm solid var(--pencil); border-radius: 0.8mm; background: #fff; }
</style></head><body>${dots(9, 0.4)}
<div class="sheet">
  <div class="left"><h1>How our table looks</h1><p class="lede">A plain event table, made into a school desk. No standee, no screen: the book and the phone in the judge's hand do the work.</p>${scene}</div>
  <div class="right">${wordmark}
    <ol>
      ${item(1, 'Flex on the front', 'The 6 ft x 2.5 ft flex, clipped along the front edge, top to floor. It hides the legs and our bags.')}
      ${item(2, 'A notebook on top', 'White chart paper taped over the top, a red margin line on the left. Visitors write a topic they want to see alive.')}
      ${item(3, 'Poster on an easel', 'The flyer printed at A3 on a small easel at the back. It gives the table height, and its QR code works from a metre away.')}
      ${item(4, 'One book, always alive', 'The demo book lies open under a phone on an arm. It runs all day, so a passing judge sees it move.')}
      ${item(5, 'Lamp', 'Even, warm light on the page. The camera needs it; hall light is not enough.')}
      ${item(6, "The phone goes in the judge's hand", 'With no screen, the judge holds the second phone and points it at a page they choose. A tablet is even better, if you have one.')}
      ${item(7, 'Books to pick from', 'School books with flags on tested pages, and the card: "Pick any page."')}
      ${item(8, 'To take away', 'Flyers in a stand, brochures, a mug of pencils.')}
      ${item(9, 'Flag of India', 'A small desk flag on the right corner.')}
      ${item(10, "The student's chair", 'One chair in front, turned to the book, with its sign: "Take a seat. You are the student." We stand behind the table.')}
    </ol>
    <h2>Take with you</h2>
    <ul class="take">
      <li>Flex 6 x 2.5 ft, 8 binder clips, zip ties</li><li>3 sheets of white chart paper, masking tape</li>
      <li>Red marker, 4 black markers for visitors</li><li>A3 print of the flyer, small tabletop easel</li>
      <li>Demo book and 4 or 5 school books, flagged</li><li>Phone arm with a clamp, and a spare</li>
      <li>2 phones (and a tablet if you have one)</li><li>Clip lamp or small desk lamp</li>
      <li>Your own mobile hotspot</li><li>Extension board with a long cord, chargers, power bank</li>
      <li>A4 stand for flyers, brochures, pencils, a mug</li><li>Small desk flag of India</li>
      <li>Chair sign and the table card, printed</li><li>Small speaker, so the voice is heard in the hall</li>
    </ul>
  </div>
</div></body></html>` });

const chair = () => ({ name: 'chair-sign-A4', W: 210, H: 297, jpgScale: 2, html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Chair sign</title>${fonts}
<link rel="stylesheet" href="booth.css">
<style>
  :root { --W: 210mm; --H: 297mm; }
  body { background: #fff; }
  .sign { position: absolute; inset: 0; padding: 26mm 20mm 18mm; display: flex; flex-direction: column; }
  h1 { font-size: 66pt; line-height: 1.02; }
  .sign p { font-size: 27pt; line-height: 1.2; margin-top: 9mm; }
  .sign .steps { font-size: 20pt; color: var(--pencil-soft); margin-top: auto; }
  .by { margin-top: 8mm; font-size: 16pt; }
  .art { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; margin: 2mm -8mm 0; }
  .art svg { width: 100%; height: auto; max-height: 100%; }
</style></head><body>
<div class="sign"><h1>Take a seat.<br>You are the <span class="under">student.${underline}</span></h1>
<p>Pick any book on the table. Open any page. Point the phone at it.</p>
<div class="art">${hero('chair')}</div>
<p class="steps">Ask the page a question out loud. It answers.</p>
<div class="by">${wordmark}</div></div>
</body></html>` });

const face = (head, sub, flip) => `<section class="face${flip ? ' flip' : ''}"><h1>${head}</h1><p>${sub}</p><div class="by">${wordmark}</div></section>`;
const tent = () => ({ name: 'table-card-A4-fold-in-half', W: 210, H: 297, jpgScale: 3, html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Table card</title>${fonts}
<link rel="stylesheet" href="booth.css">
<style>
  :root { --W: 210mm; --H: 297mm; }
  body { background: #fff; }
  .face { position: absolute; left: 0; width: 210mm; height: 148.5mm; padding: 20mm 18mm 14mm; display: flex; flex-direction: column; }
  .face.flip { top: 0; transform: rotate(180deg); } .face:not(.flip) { top: 148.5mm; }
  h1 { font-size: 62pt; line-height: 1.02; }
  .face p { font-size: 25pt; line-height: 1.18; margin-top: 7mm; max-width: 160mm; }
  .by { margin-top: auto; font-size: 15pt; }
  .fold { position: absolute; top: 148.5mm; left: 0; width: 4mm; border-top: 0.2mm solid rgba(45, 45, 45, 0.5); } .fold.r { left: auto; right: 0; }
</style></head><body>
${face(`Pick <span class="under">any page.${underline}</span>`, 'We have not seen it before. The lesson is made while you watch.', true)}
${face(`Ask the book <span class="under">a question.${underline}</span>`, 'Say it out loud. The tutor stops and answers you.', false)}
<span class="fold"></span><span class="fold r"></span>
</body></html>` });

export const sheets = () => [plan(), tent(), chair()];
