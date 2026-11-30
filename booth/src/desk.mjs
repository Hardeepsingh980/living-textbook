// Two more sheets: the plan of the desk (for us, not for print at the venue) and a folded card that stands on the desk.
import path from 'node:path';
import { fonts, wordmark, underline, ring, asset, dots } from './parts.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const print = (f) => `file://${path.resolve(here, '../print', f)}`;

const num = (n, x, y) => `<g transform="translate(${x - 21} ${y - 21}) scale(0.7)">${ring(n).replace(/<\/?svg[^>]*>/g, '')}</g>`;
const flag = (x, y, c) => `<rect x="${x}" y="${y}" width="16" height="7" fill="${c}" stroke="#2d2d2d" stroke-width="1.5"/>`;
const sticky = (x, y, r) => `<rect x="${x}" y="${y}" width="34" height="34" fill="#fff9c4" stroke="#2d2d2d" stroke-width="2" transform="rotate(${r} ${x + 17} ${y + 17})"/><path d="M${x + 7} ${y + 12} h20 M${x + 7} ${y + 20} h14" stroke="#2d2d2d" stroke-width="1.6" transform="rotate(${r} ${x + 17} ${y + 17})"/>`;

const scene = `
<svg viewBox="0 70 1040 800" class="scene" aria-hidden="true">
  <g stroke="#2d2d2d" stroke-linejoin="round" stroke-linecap="round">
    <path d="M10 846 H1030" stroke-width="4"/>
    <!-- the wall panel, its name sign and the TV -->
    <rect x="360" y="150" width="640" height="696" fill="#f3dcc8" stroke-width="4"/>
    <rect x="500" y="98" width="360" height="56" rx="12" fill="#fff" stroke-width="4"/>
    <text x="680" y="138" text-anchor="middle" font-family="Kalam" font-weight="700" font-size="34" fill="#2d2d2d" stroke="none">LIVING TEXTBOOK</text>
    <rect x="520" y="178" width="340" height="204" rx="6" fill="#2d2d2d" stroke-width="4"/>
    <rect x="532" y="190" width="316" height="180" fill="#fdfbf7" stroke="none"/>
    <image href="file://${asset('model-volcano.png')}" x="640" y="194" width="160" height="171"/>
    <text font-family="Kalam" font-weight="700" font-size="17" fill="#2d5da1" stroke="none"><tspan x="546" y="220">the phone's</tspan><tspan x="546" y="241">screen, live</tspan></text>
    <!-- sticky notes from visitors -->
    <text x="382" y="232" font-family="Kalam" font-weight="700" font-size="17" fill="#2d2d2d" stroke="none"><tspan x="378" dy="0">What should</tspan><tspan x="378" dy="20">come alive</tspan><tspan x="378" dy="20">next?</tspan></text>
    ${sticky(380, 300, -6)}${sticky(424, 318, 5)}${sticky(386, 348, 4)}${sticky(432, 366, -4)}${sticky(396, 398, 7)}
    <!-- the counter: top, front, side -->
    <path d="M580 560 L900 560 L940 512 L620 512 Z" fill="#f7e6d6" stroke-width="4"/>
    <rect x="580" y="560" width="320" height="286" fill="#edcdb3" stroke-width="4"/>
    <path d="M900 560 L940 512 V798 L900 846 Z" fill="#dfb999" stroke-width="4"/>
    <image href="${print('preview-flex-1829x914mm.png')}" x="592" y="610" width="296" height="148"/>
    <rect x="592" y="610" width="296" height="148" fill="none" stroke-width="3"/>
    <!-- pile of books with flags -->
    <rect x="606" y="528" width="78" height="12" fill="#b9d3f0" stroke-width="3"/><rect x="610" y="516" width="74" height="12" fill="#ffd9a8" stroke-width="3"/>
    <rect x="604" y="504" width="80" height="12" fill="#c9e7c6" stroke-width="3"/><rect x="612" y="492" width="70" height="12" fill="#f6c1c1" stroke-width="3"/>
    ${flag(680, 494, '#ff4d4d')}${flag(682, 507, '#fff9c4')}${flag(680, 519, '#ff4d4d')}${flag(682, 531, '#fff9c4')}
    <!-- the open book, and the phone on its arm above it -->
    <path d="M706 548 L800 548 L816 522 L722 522 Z" fill="#fff" stroke-width="3"/><path d="M753 548 L769 522" stroke-width="2"/>
    <path d="M770 541 l10 -12 l10 12 z" fill="none" stroke-width="1.6"/><path d="M716 541 h26 M720 534 h24 M724 528 h22" stroke-width="1.4"/>
    <path d="M838 520 C 842 470, 836 432, 800 428" fill="none" stroke-width="5"/><rect x="826" y="516" width="24" height="12" fill="#2d2d2d"/>
    <path d="M736 436 L806 436 L800 418 L730 418 Z" fill="#2d2d2d" stroke-width="3"/><path d="M741 432 L800 432 L796 422 L737 422 Z" fill="#fff9c4" stroke="none"/>
    <path d="M748 446 L738 508 M790 446 L802 508" stroke="#2d5da1" stroke-width="2" stroke-dasharray="6 6" fill="none"/>
    <!-- lamp -->
    <path d="M896 520 h34 M913 520 V452 L880 424" fill="none" stroke-width="5"/><path d="M866 412 L898 432 L884 452 L852 432 Z" fill="#fff9c4" stroke-width="3"/>
    <!-- brochures, pencils, the standing card -->
    <path d="M596 556 h56 l8 -14 h-56 Z" fill="#fff9c4" stroke-width="3"/><path d="M599 551 h56 l8 -14 h-56 Z" fill="#fff9c4" stroke-width="3"/>
    <path d="M846 556 L890 556 L884 532 L852 532 Z" fill="#fff" stroke-width="3"/><path d="M857 546 h22 M859 540 h18" stroke-width="1.6"/>
    <!-- the standee -->
    <image href="${print('preview-standee-914x1829mm.png')}" x="56" y="290" width="270" height="540"/>
    <rect x="56" y="290" width="270" height="540" fill="none" stroke-width="4"/><rect x="44" y="828" width="294" height="18" rx="6" fill="#2d2d2d"/>
    <path d="M191 290 V262" stroke-width="3"/>
  </g>
  ${num(1, 40, 300)}${num(2, 884, 176)}${num(3, 770, 396)}${num(4, 596, 478)}${num(5, 938, 420)}${num(6, 958, 560)}${num(7, 574, 690)}${num(8, 368, 300)}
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
  ol { list-style: none; margin: 3mm 0 0; padding: 0; display: grid; gap: 2.2mm; }
  ol li { display: grid; grid-template-columns: 9.5mm 1fr; gap: 3mm; align-items: start; }
  li svg { width: 9.5mm; height: 9.5mm; }
  li b { font-family: var(--font-head); font-size: 13.5pt; line-height: 1.15; display: block; }
  li p { font-size: 12pt; line-height: 1.2; }
  .right .wordmark { font-size: 15pt; }
  h2 { font-size: 17pt; margin-top: 6mm; }
  .take { list-style: none; margin: 2mm 0 0; padding: 0; display: grid; gap: 1.5mm; }
  .take li { display: block; font-size: 12.5pt; line-height: 1.2; padding-left: 7mm; position: relative; }
  .take li::before { content: ''; position: absolute; left: 0; top: 0.5mm; width: 3.6mm; height: 3.6mm; border: 0.5mm solid var(--pencil); border-radius: 0.8mm; background: #fff; }
</style></head><body>${dots(9, 0.4)}
<div class="sheet">
  <div class="left"><h1>How our desk looks</h1><p class="lede">It looks like a school desk: paper, pencils, books, and one phone that makes them move.</p>${scene}</div>
  <div class="right">${wordmark}
    <ol>
      ${item(1, 'Standee', 'On the walkway side, turned a little to the people who walk past.')}
      ${item(2, 'TV shows the phone', 'The judge and the people behind see the same screen. With no visitor, it plays the demo video with captions.')}
      ${item(3, 'One book, always alive', 'A book lies open under a phone on an arm. It runs all day. A judge sees it work in the first five seconds.')}
      ${item(4, 'Four more books', 'Flags mark good pages. But the judge can pick any page.')}
      ${item(5, 'Lamp', 'The camera needs even light on the page. Hall light is not enough.')}
      ${item(6, 'To take away', 'Brochures, pencils and the standing card.')}
      ${item(7, 'Flex', 'On the front of the counter. If they give a wall, it goes on the wall.')}
      ${item(8, 'Sticky notes', 'Each visitor writes a page they want to see alive. By noon the wall is full.')}
    </ol>
    <h2>Take with you</h2>
    <ul class="take">
      <li>4 or 5 books, flags on the pages you tested</li><li>Phone arm with a clamp, and a spare one</li>
      <li>2 phones: one on the arm, one for the judge</li><li>Clip lamp or small desk lamp</li>
      <li>Cable from phone or laptop to the TV (HDMI)</li><li>Small speaker and one pair of headphones</li>
      <li>Your own mobile hotspot</li><li>Extension board, chargers, power bank, travel plug</li>
      <li>Binder clips, to hold the pages flat</li><li>Sticky notes, marker pens, tape, scissors</li>
      <li>Brochures, pencils, the standing card</li><li>Laptop with the demo video saved on it</li>
    </ul>
  </div>
</div></body></html>` });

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

export const sheets = () => [plan(), tent()];
