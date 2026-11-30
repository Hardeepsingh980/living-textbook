// The main drawing: a printed book lying open, and a phone held over it. The book is still. The phone shows the same
// lesson alive, with our own 3D volcano. Drawn in a 1000 x 800 box.
import { asset, flatVolcano, spark } from './parts.mjs';

const serif = (x, y, size, text, more = '') => `<text x="${x}" y="${y}" font-family="Noto Serif" font-size="${size}" fill="#1d1d1d" ${more}>${text}</text>`;
const lines = (x, y, step, size, rows, more = '') => rows.map((t, i) => serif(x, y + i * step, size, t, more)).join('');

const leftPage = `
${serif(64, 312, 10, 'Chapter 6', 'fill="#6b6b6b"')}${serif(362, 312, 10, 'Volcanoes', 'fill="#6b6b6b" text-anchor="end"')}
<path d="M64 319 H362" stroke="#1f6f8b" stroke-width="1.2"/>
${serif(64, 346, 19, '6.2  How a volcano erupts', 'font-weight="700" fill="#1f6f8b"')}
${lines(64, 372, 19, 13, ['Deep under the ground, rock is so hot that it', 'melts. The melted rock is called magma. It', 'collects in a magma chamber.'])}
<g transform="translate(66 428) scale(0.98)">${flatVolcano}</g>
${serif(64, 662, 11, '<tspan font-weight="700">Figure 6.3</tspan>  Inside a volcano', 'font-style="italic"')}
${lines(64, 686, 19, 13, ['Gas pushes the magma up through the vent. It', 'comes out at the crater as lava, ash and gas.'])}
${serif(64, 722, 10, '86', 'fill="#6b6b6b"')}`;

const rightPage = `
${serif(409, 312, 10, 'Science', 'fill="#6b6b6b"')}
<path d="M409 319 H706" stroke="#1f6f8b" stroke-width="1.2"/>
<rect x="409" y="332" width="297" height="118" fill="#eaf3f6" stroke="#1f6f8b" stroke-width="1"/>
${serif(420, 354, 14, 'Activity 6.1', 'font-weight="700" fill="#1f6f8b"')}
${lines(420, 376, 18, 12.5, ['Look at Figure 6.3. Find the', 'crater, the vent and the magma', 'chamber. Which one is deepest?'])}
${serif(409, 482, 15, 'When lava cools', 'font-weight="700" fill="#1f6f8b"')}
${lines(409, 506, 19, 13, ['Lava cools in the air and', 'turns hard. Each eruption', 'adds one more layer. After', 'many eruptions, the layers', 'make a mountain.'])}
${serif(409, 622, 15, 'Questions', 'font-weight="700" fill="#1f6f8b"')}
${lines(409, 646, 19, 13, ['1. What is magma?', '2. Where does lava come', '    out of a volcano?', '3. Why does it have layers?'])}`;

const book = `
<g transform="rotate(-5 385 520)">
  <rect x="54" y="294" width="690" height="450" rx="7" fill="#e5e0d8" stroke="#2d2d2d" stroke-width="3"/>
  <rect x="47" y="287" width="690" height="450" rx="7" fill="#efebe3" stroke="#2d2d2d" stroke-width="3"/>
  <rect x="40" y="280" width="690" height="450" rx="7" fill="#fffefb" stroke="#2d2d2d" stroke-width="4"/>
  <rect x="345" y="282" width="40" height="446" fill="url(#spineL)"/><rect x="385" y="282" width="40" height="446" fill="url(#spineR)"/>
  <path d="M385 281 V729" stroke="rgba(45,45,45,0.45)" stroke-width="2"/>
  ${leftPage}${rightPage}
</g>`;

const phone = `
<g transform="translate(748 392) rotate(6)">
  <rect x="-151" y="-316" width="330" height="660" rx="48" fill="rgba(45,45,45,0.22)"/>
  <rect x="-165" y="-330" width="330" height="660" rx="48" fill="#2d2d2d"/>
  <g clip-path="url(#screen)">
    <rect x="-152" y="-317" width="304" height="634" fill="#fdfbf7"/>
    <image href="file://${asset('model-volcano.png')}" x="-156" y="-214" width="312" height="333" style="mix-blend-mode:multiply"/>
    <g transform="rotate(-1.5)">
      <rect x="-113" y="-287" width="232" height="46" rx="13" fill="#2d2d2d"/>
      <rect x="-117" y="-291" width="232" height="46" rx="13" fill="#fff9c4" stroke="#2d2d2d" stroke-width="3"/>
      <text x="-1" y="-260" text-anchor="middle" font-family="Kalam" font-weight="700" font-size="21" fill="#2d2d2d">How a volcano erupts</text>
    </g>
    <g transform="rotate(1)">
      <rect x="-131" y="137" width="270" height="84" rx="16" fill="#2d2d2d"/>
      <rect x="-136" y="132" width="270" height="84" rx="16" fill="#fff" stroke="#2d2d2d" stroke-width="3"/>
      <g transform="translate(-108 174) scale(1.05)">${spark()}</g>
      <text font-family="Patrick Hand" font-size="21" fill="#2d2d2d"><tspan x="-84" y="167">Gas pushes the magma</tspan><tspan x="-84" y="193">up through the vent.</tspan></text>
    </g>
    <circle cx="3" cy="270" r="30" fill="#2d2d2d"/><circle cx="0" cy="267" r="30" fill="#fff9c4" stroke="#2d2d2d" stroke-width="3"/>
    <g transform="translate(0 267) scale(1.25)" fill="none" stroke="#2d2d2d" stroke-width="2.4" stroke-linecap="round"><rect x="-4.5" y="-12" width="9" height="15" rx="4.5"/><path d="M-9 -1 C -9 12, 9 12, 9 -1 M0 9 V14"/></g>
  </g>
  <rect x="-30" y="-311" width="60" height="11" rx="5.5" fill="#2d2d2d"/>
</g>`;

const notes = `
<g fill="none" stroke="#2d5da1" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
  <path d="M150 214 C 132 236, 136 262, 158 292"/><path d="M140 276 L158 292 L164 268"/>
  <path d="M452 96 C 492 76, 532 82, 566 104"/><path d="M546 84 L566 104 L540 110"/>
</g>
<g font-family="Kalam" font-weight="700" fill="#2d5da1">
  <text x="52" y="196" font-size="38" transform="rotate(-4 52 196)">a page in your book</text>
  <text font-size="38" transform="rotate(-3 190 100)"><tspan x="150" y="76">the same page,</tspan><tspan x="150" y="120">in your phone</tspan></text>
</g>
<g fill="none" stroke="#ff4d4d" stroke-width="7" stroke-linecap="round">
  <path d="M938 78 L968 52"/><path d="M950 118 L990 108"/><path d="M908 50 L920 14"/>
</g>`;

export const hero = (id = 'hero') => `<svg class="${id}" viewBox="0 0 1000 800" aria-hidden="true">
<defs>
  <linearGradient id="spineL" x1="0" x2="1"><stop offset="0" stop-color="rgba(45,45,45,0)"/><stop offset="1" stop-color="rgba(45,45,45,0.13)"/></linearGradient>
  <linearGradient id="spineR" x1="0" x2="1"><stop offset="0" stop-color="rgba(45,45,45,0.13)"/><stop offset="1" stop-color="rgba(45,45,45,0)"/></linearGradient>
  <clipPath id="screen"><rect x="-152" y="-317" width="304" height="634" rx="36"/></clipPath>
</defs>
${book}${phone}${notes}
</svg>`;
