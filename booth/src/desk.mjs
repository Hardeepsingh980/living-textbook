// Two more sheets: the plan of the desk (for us, not for print at the venue) and a folded card that stands on the desk.
import path from 'node:path';
import { fonts, wordmark, underline, ring, asset, dots } from './parts.mjs';
import { hero } from './hero.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const print = (f) => `file://${path.resolve(here, '../print', f)}`;

const num = (n, x, y) => `<g transform="translate(${x - 21} ${y - 21}) scale(0.7)">${ring(n).replace(/<\/?svg[^>]*>/g, '')}</g>`;
const flag = (x, y, c) => `<rect x="${x}" y="${y}" width="16" height="7" fill="${c}" stroke="#2d2d2d" stroke-width="1.5"/>`;
const sticky = (x, y, r) => `<rect x="${x}" y="${y}" width="34" height="34" fill="#fff9c4" stroke="#2d2d2d" stroke-width="2" transform="rotate(${r} ${x + 17} ${y + 17})"/><path d="M${x + 7} ${y + 12} h20 M${x + 7} ${y + 20} h14" stroke="#2d2d2d" stroke-width="1.6" transform="rotate(${r} ${x + 17} ${y + 17})"/>`;

// The plan is for a ROUND event table (about 1.5 m across, 75 cm high) with chairs round it: no wall, no standee, no
// screen. Judges come one at a time. The table is set like a dinner table where every plate is a book.
// Left: the table from the front. Right: from above. About 267 units a metre.
const indiaFlag = (x, y, w) => { const h = w * 2 / 3, b = h / 3; return `<rect x="${x}" y="${y}" width="${w}" height="${b}" fill="#FF9933" stroke="none"/><rect x="${x}" y="${y + b}" width="${w}" height="${b}" fill="#fff" stroke="none"/><rect x="${x}" y="${y + 2 * b}" width="${w}" height="${b}" fill="#138808" stroke="none"/><circle cx="${x + w / 2}" cy="${y + h / 2}" r="${b * 0.38}" fill="none" stroke="#000080" stroke-width="1.4"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke-width="2"/>`; };
const chairSide = (x, y, flip) => `<g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)"><path d="M0 0 V-120 M0 -2 H70 M6 0 L10 100 M64 0 L60 100" fill="none" stroke-width="6"/><rect x="-6" y="-14" width="82" height="16" rx="4" fill="#c9d8ec" stroke-width="4"/></g>`;
const scene = `
<svg viewBox="0 40 1040 640" class="scene" aria-hidden="true">
  <defs><clipPath id="skirt"><path d="M60 440 A200 46 0 0 0 460 440 L460 640 A200 46 0 0 1 60 640 Z"/></clipPath></defs>
  <g stroke="#2d2d2d" stroke-linejoin="round" stroke-linecap="round">
    <text x="20" y="80" font-family="Kalam" font-weight="700" font-size="24" fill="#2d2d2d" stroke="none">From the front</text>
    <path d="M10 640 H515" stroke-width="4"/>
    <!-- chairs at the sides: the judge on the left -->
    ${chairSide(4, 540, false)}${chairSide(512, 540, true)}
    <!-- the round table: cloth top, and the banner bent round its front -->
    <ellipse cx="260" cy="440" rx="200" ry="46" fill="#fff" stroke-width="4"/>
    <image href="${print('preview-flex-1829x762mm.png')}" x="60" y="430" width="400" height="214" preserveAspectRatio="none" clip-path="url(#skirt)"/>
    <path d="M60 440 A200 46 0 0 0 460 440 L460 640 A200 46 0 0 1 60 640 Z" fill="none" stroke-width="4"/>
    <!-- at the back: the demo book under the phone on its arm, and the lamp -->
    <path d="M300 424 L372 424 L380 410 L308 410 Z" fill="#fff" stroke-width="2.5"/>
    <path d="M392 424 C 404 360, 380 330, 352 334" fill="none" stroke-width="5"/>
    <path d="M314 344 L360 344 L356 332 L310 332 Z" fill="#2d2d2d" stroke-width="2"/>
    <path d="M408 426 V372 L430 352" fill="none" stroke-width="4"/><path d="M420 340 L446 352 L438 368 L412 356 Z" fill="#fff9c4" stroke-width="2.5"/>
    <!-- the tower of books with the flag of India on top -->
    <rect x="166" y="414" width="76" height="13" fill="#b9d3f0" stroke-width="2.5"/><rect x="170" y="401" width="70" height="13" fill="#ffd9a8" stroke-width="2.5"/>
    <rect x="164" y="388" width="78" height="13" fill="#c9e7c6" stroke-width="2.5"/><rect x="172" y="375" width="66" height="13" fill="#f6c1c1" stroke-width="2.5"/><rect x="168" y="362" width="72" height="13" fill="#fff9c4" stroke-width="2.5"/>
    ${flag(238, 378, '#ff4d4d')}${flag(240, 404, '#2d5da1')}
    <path d="M204 362 V292" stroke-width="3"/>${indiaFlag(204, 292, 42)}
    <!-- the A3 poster on its easel, facing the walkway -->
    <path d="M262 446 L282 318 M330 446 L310 318 M296 318 V446" fill="none" stroke-width="3.5"/>
    <image href="${print('preview-flyer-A4.png')}" x="252" y="296" width="88" height="124"/><rect x="252" y="296" width="88" height="124" fill="none" stroke-width="2.5"/>
    <rect x="248" y="418" width="96" height="8" fill="#b98a5e" stroke-width="2.5"/>
    <!-- the judge's place, on the left edge: a book as the plate, a place card -->
    <path d="M78 448 L134 448 L140 438 L84 438 Z" fill="#fff" stroke-width="2.5"/><path d="M118 436 L128 418 L138 436" fill="#fff" stroke-width="2.5"/>
  </g>
  <!-- from above -->
  <g stroke="#2d2d2d" stroke-linejoin="round" stroke-linecap="round">
    <text x="560" y="80" font-family="Kalam" font-weight="700" font-size="24" fill="#2d2d2d" stroke="none">From above</text>
    <text x="780" y="128" text-anchor="middle" font-family="Kalam" font-size="17" fill="#2d2d2d" stroke="none">we stand here</text>
    <rect x="880" y="104" width="54" height="34" rx="6" fill="#e8e2d6" stroke-width="3"/><text x="907" y="126" text-anchor="middle" font-family="Kalam" font-size="13" fill="#2d2d2d" stroke="none">bags</text>
    <circle cx="780" cy="360" r="175" fill="#fff" stroke-width="4"/>
    <path d="M${780 + 186 * Math.cos(0.6)} ${360 + 186 * Math.sin(0.6)} A186 186 0 0 1 ${780 + 186 * Math.cos(Math.PI - 0.6)} ${360 + 186 * Math.sin(Math.PI - 0.6)}" fill="none" stroke="#2d5da1" stroke-width="12" stroke-linecap="butt"/>
    <!-- our side: the demo book, the arm and the lamp -->
    <rect x="730" y="212" width="100" height="62" fill="#fff" stroke-width="3"/><path d="M780 212 V274" stroke-width="2"/>
    <path d="M800 186 C 812 210, 806 232, 786 240" fill="none" stroke-width="4"/><rect x="790" y="180" width="20" height="10" fill="#2d2d2d"/>
    <circle cx="862" cy="232" r="13" fill="#fff9c4" stroke-width="3"/>
    <!-- the middle: the tower of books and the poster -->
    <rect x="752" y="320" width="56" height="40" fill="#ffd9a8" stroke-width="3" transform="rotate(-8 780 340)"/><rect x="757" y="324" width="56" height="40" fill="#c9e7c6" stroke-width="3" transform="rotate(6 785 344)"/>
    <circle cx="770" cy="334" r="5" fill="#FF9933" stroke-width="2"/>
    <path d="M740 392 H820" stroke-width="6"/><path d="M752 400 L760 392 M808 400 L800 392" stroke-width="3"/>
    <!-- the two places: book, place card, pencil, flyer -->
    <rect x="634" y="326" width="58" height="76" fill="#fff" stroke-width="3"/><path d="M634 364 H692" stroke-width="2"/>
    <path d="M704 344 V384" stroke-width="5"/><path d="M628 414 L686 414" stroke="#e0a800" stroke-width="5"/><rect x="640" y="290" width="38" height="26" fill="#eef4fb" stroke-width="2.5"/>
    <rect x="868" y="326" width="58" height="76" fill="#fff" stroke-width="3"/><path d="M868 364 H926" stroke-width="2"/>
    <path d="M856 344 V384" stroke-width="5"/><path d="M874 414 L932 414" stroke="#e0a800" stroke-width="5"/><rect x="882" y="290" width="38" height="26" fill="#eef4fb" stroke-width="2.5"/>
    <!-- chairs -->
    <rect x="534" y="334" width="56" height="54" rx="8" fill="#c9d8ec" stroke-width="3"/><path d="M534 334 V388" stroke-width="7"/>
    <rect x="982" y="340" width="56" height="54" rx="8" fill="#c9d8ec" stroke-width="3" transform="rotate(14 1010 367)"/>
    <text x="562" y="420" text-anchor="middle" font-family="Kalam" font-weight="700" font-size="16" fill="#2d2d2d" stroke="none">judge</text>
    <text x="1004" y="430" text-anchor="middle" font-family="Kalam" font-size="15" fill="#2d2d2d" stroke="none">next one</text>
    <path d="M560 616 H1010" stroke="#2d5da1" stroke-width="3" stroke-dasharray="9 8"/><path d="M996 606 L1012 616 L996 626" fill="none" stroke="#2d5da1" stroke-width="3"/>
    <text x="560" y="646" font-family="Kalam" font-weight="700" font-size="17" fill="#2d5da1" stroke="none">judges walk past</text>
  </g>
  ${num(1, 456, 600)}${num(2, 84, 470)}${num(3, 160, 300)}${num(4, 360, 300)}${num(5, 452, 336)}${num(6, 96, 404)}
  ${num(1, 870, 560)}${num(3, 730, 316)}${num(4, 838, 410)}${num(5, 712, 228)}${num(6, 612, 270)}${num(7, 950, 270)}${num(8, 820, 160)}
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
  <div class="left"><h1>How our table looks</h1><p class="lede">A round table, set like a dinner table where every plate is a book. No standee, no screen: the judge sits, picks a page and holds the phone.</p>${scene}</div>
  <div class="right">${wordmark}
    <ol>
      ${item(1, 'Banner round the front', 'The 6 ft x 2.5 ft flex, clipped to the table edge facing the walkway. It bends with the curve. The sides stay free for the chairs.')}
      ${item(2, 'A white cloth', 'A round white tablecloth to the floor. Ask the venue; if they have none, a white bedsheet works.')}
      ${item(3, 'A tower of books', 'Five school books in the middle, with flags on tested pages, and the flag of India on top.')}
      ${item(4, 'Poster on an easel', 'The flyer at A3, facing the walkway. It gives the table height, and its QR code works from a metre away.')}
      ${item(5, 'One book, always alive', 'On our side: the demo book under a phone on an arm, with a lamp. It runs all day, so a passing judge sees it move.')}
      ${item(6, "The judge's place", 'Set like a dinner place: an open book as the plate, a place card that names the page, a pencil, a flyer. The judge sits and holds the phone.')}
      ${item(7, 'A second place', 'Set the same way, the chair pulled out, for the next judge or a visitor.')}
      ${item(8, 'We stand', 'Behind our book, the bags under the cloth. Extra chairs go away from the table.')}
    </ol>
    <h2>Take with you</h2>
    <ul class="take">
      <li>Flex 6 x 2.5 ft, 12 binder clips, tape</li><li>White round cloth or a white bedsheet</li>
      <li>A3 print of the flyer, small tabletop easel</li><li>Place cards (2 sheets), cut and folded</li>
      <li>Demo book and 4 or 5 school books, flagged</li><li>Phone arm with a clamp, and a spare</li>
      <li>2 phones (and a tablet if you have one)</li><li>Clip lamp or small desk lamp</li>
      <li>Your own mobile hotspot</li><li>Extension board with a long cord, chargers, power bank</li>
      <li>Flyers, brochures, pencils</li><li>Small desk flag of India</li>
      <li>Chair sign, printed, and tape</li><li>Small speaker, so the voice is heard in the hall</li>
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


// Place cards for the judge's place: 4 on an A4 sheet, each 105 x 148.5 mm, folded across the middle into a small tent.
// The top half is upside down, so the card reads from both sides. Every page here was scanned on the live site.
const PLACES = [
  ['The demo book, page 18', 'Inside a volcano'],
  ['The demo book, page 17', 'How the heart pumps blood'],
  ['The demo book, page 13', 'The Pythagoras theorem'],
  ['The demo book, page 1', 'The solar system'],
  ['The demo book, page 19', 'A story that becomes a film'],
  ['Science, class 10, page 167', 'The prism and the rainbow'],
  ['Mathematics, class 10, page 133', 'How tall is the minar?'],
  ['Any book on the table', 'Any page you like'],
];
const placeFace = ([where, title], flip) => `<div class="pf${flip ? ' flip' : ''}"><span class="k">Your page</span><b>${title}</b><span class="w">${where}</span><span class="h">Point the phone at it. Then ask it a question.</span></div>`;
const placeCards = () => ({ name: 'place-cards-A4', W: 210, H: 297, pages: 2, jpg: false, html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Place cards</title>${fonts.replace('family=Kalam', 'family=Noto+Sans:wght@700&family=Kalam')}
<link rel="stylesheet" href="booth.css">
<style>
  :root { --W: 210mm; --H: 297mm; } @page { size: 210mm 297mm; margin: 0; }
  body { background: #fff; height: auto; overflow: visible; }
  .sheet { width: 210mm; height: 297mm; display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; position: relative; break-after: page; }
  .card { border: 0.2mm dashed rgba(45,45,45,0.35); display: grid; grid-template-rows: 1fr 1fr; }
  .pf { padding: 7mm 8mm 6mm; display: flex; flex-direction: column; gap: 1.6mm; }
  .pf.flip { transform: rotate(180deg); border-bottom: 0.2mm dashed rgba(45,45,45,0.35); }
  .k { align-self: flex-start; font: 700 8pt/1 'Noto Sans', sans-serif; letter-spacing: 0.12em; text-transform: uppercase; color: #fff; background: #ff4d4d; padding: 1.4mm 2.2mm; border-radius: 1.2mm; }
  .pf b { font-family: var(--font-head); font-size: 21pt; line-height: 1.05; margin-top: 1mm; }
  .w { font-size: 11pt; color: var(--pencil-soft); }
  .h { font-size: 11pt; margin-top: auto; }
</style></head><body>${[0, 4].map((i) => `<div class="sheet">${PLACES.slice(i, i + 4).map((p) => `<div class="card">${placeFace(p, true)}${placeFace(p, false)}</div>`).join('')}</div>`).join('')}</body></html>` });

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

export const sheets = () => [plan(), tent(), chair(), placeCards()];
