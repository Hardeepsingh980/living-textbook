// One printed page of the demo book, drawn as SVG in page units: 1000 wide, 1414 high (the shape of A4 and A5).
// A lesson's animation uses the same units, so every moving part can sit exactly on the printed drawing.
export const PAGE = { w: 1000, h: 1414 };
export const SUBJECTS = {
  maths: { name: 'Mathematics', ink: '#27508f', wash: '#e6eefb' },
  physics: { name: 'Physics', ink: '#17695e', wash: '#e2f3ef' },
  chemistry: { name: 'Chemistry', ink: '#a8480f', wash: '#fbeadd' },
  colour: { name: 'Light and colour', ink: '#8a2a6b', wash: '#f7e6f1' },
  literature: { name: 'Literature', ink: '#6a3d12', wash: '#f6ecdc' },
  life: { name: 'Life and Earth', ink: '#2f6b24', wash: '#e7f3e2' },
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** text that wraps, set in the page's printed face; x, y, w in page units */
export const para = (x, y, w, html, size = 23, more = '') => `<foreignObject x="${x}" y="${y}" width="${w}" height="400"><div xmlns="http://www.w3.org/1999/xhtml" style="font: 400 ${size}px/1.42 'Noto Serif', Georgia, serif; color: #1c1c1c; ${more}">${html}</div></foreignObject>`;
/** one line of printed text */
export const text = (x, y, s, size = 20, more = '') => `<text x="${x}" y="${y}" font-family="Noto Serif" font-size="${size}" fill="#1c1c1c" ${more}>${s}</text>`;
/** a label of a drawing, in the sans face that textbooks use inside figures */
export const tag = (x, y, s, more = '') => `<text x="${x}" y="${y}" font-family="Noto Sans" font-size="19" fill="#1c1c1c" ${more}>${s}</text>`;

/**
 * The frame every page shares. `figure` is the page's own SVG. `fig` is the box of the drawing in page units.
 * head: { n, subject, chapter, title, intro, caption, think }
 */
export function frame(head, figure) {
  const s = SUBJECTS[head.subject];
  const n = String(head.n).padStart(2, '0');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE.w} ${PAGE.h}" width="${PAGE.w}" height="${PAGE.h}">
<rect width="${PAGE.w}" height="${PAGE.h}" fill="#ffffff"/>
<rect x="0" y="0" width="${PAGE.w}" height="86" fill="${s.wash}"/>
<rect x="0" y="86" width="${PAGE.w}" height="5" fill="${s.ink}"/>
<rect x="70" y="0" width="96" height="124" fill="${s.ink}"/>
<text x="118" y="92" text-anchor="middle" font-family="Noto Serif" font-weight="700" font-size="56" fill="#ffffff">${n}</text>
<text x="190" y="54" font-family="Noto Sans" font-weight="700" font-size="22" letter-spacing="2" fill="${s.ink}">${esc(s.name.toUpperCase())}</text>
<text x="930" y="54" text-anchor="end" font-family="Noto Sans" font-size="20" fill="${s.ink}">${esc(head.chapter)}</text>
<text x="70" y="196" font-family="Noto Serif" font-weight="700" font-size="50" fill="${s.ink}">${esc(head.title)}</text>
${para(70, 218, 860, head.intro)}
${figure}
${head.caption ? `<text x="500" y="${head.captionY}" text-anchor="middle" font-family="Noto Serif" font-style="italic" font-size="19" fill="#1c1c1c"><tspan font-weight="700">Figure ${head.n}.1</tspan>  ${esc(head.caption)}</text>` : ''}
${head.think ? `<rect x="70" y="${head.thinkY}" width="860" height="${head.thinkH || 96}" fill="${s.wash}" stroke="${s.ink}" stroke-width="2"/>
<text x="92" y="${head.thinkY + 34}" font-family="Noto Sans" font-weight="700" font-size="19" letter-spacing="1.5" fill="${s.ink}">THINK</text>
${para(180, head.thinkY + 12, 730, head.think, 22)}` : ''}
<path d="M70 1340 H930" stroke="${s.ink}" stroke-width="1.5"/>
<text x="70" y="1372" font-family="Noto Sans" font-size="17" fill="#555">Living Textbook: the demo book</text>
<text x="930" y="1372" text-anchor="end" font-family="Noto Serif" font-weight="700" font-size="20" fill="${s.ink}">${head.n}</text>
</svg>`;
}
