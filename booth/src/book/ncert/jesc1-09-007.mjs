// Class 10 Science, printed page 140: Figure 9.7, ray diagrams for the image formation by a concave mirror.
// One diagram after another (a soft box shows which), beads of light run along the two printed rays, flash where they
// strike the mirror, and arrive together at the point where the printed rays meet; there the printed image lights up.
// A note beside each diagram gives the position of the object and the image in the book's words (Table 9.1).
// Every coordinate below was read off the enlarged grid of the scan (tool.mjs grid --box).
export const id = 'jesc1-09-007';
export const image = 'data/library/books/jesc1/ch09/p007.jpg';
export const where = { book: 'Science, class 10', printedPage: 140, figure: 'Figure 9.7', what: 'ray diagrams for the image formation by a concave mirror' };

const f1 = (v) => Number(v.toFixed(1));
const GOLD = '#ffb703', PINK = '#ff4f8b';

// Each diagram: its box, its two printed rays as polylines (from where the light starts to where the printed line
// ends), the index of the point on each ray where the rays meet (the image), the index of the point on the mirror,
// the image (a printed arrow from B' to A', or a point), and the note.
const D = [
  { // (a) object at infinity: two rays parallel to the axis (y 147.9 and 228.8) strike the mirror at D and N and pass through F
    box: [176, 112, 428, 264],
    rays: [
      { pts: [[240, 147.9], [394.3, 147.9], [361.6, 190.2], [333.8, 226.2]], meet: 2, hit: 1 },
      { pts: [[240, 228.8], [394.8, 228.8], [361.6, 190.2], [349.6, 176.2]], meet: 2, hit: 1 },
    ],
    img: { dot: [361.6, 190.2] },
    note: { x: 86, y: 120, obj: 'Object: at infinity', img: 'Image: at F, point-sized. Real and inverted' },
  },
  { // (b) object beyond C: A (561.2, 134.5); C (637.3, 190.2); F (688.1, 190.2); A' (670.7, 213.9); B' (670.7, 190.2)
    box: [546, 108, 802, 286],
    rays: [
      { pts: [[561.2, 134.3], [731, 134.3], [688.1, 190.2], [670.7, 213.6], [621.8, 278.4]], meet: 3, hit: 1 },
      { pts: [[561.2, 134.5], [637.3, 190.2], [731.8, 258.9], [670.7, 214.2], [637.3, 190.2]], meet: 3, hit: 2 },
    ],
    img: { arrow: [[670.7, 190.2], [670.7, 213.9]] },
    note: { x: 893, y: 120, obj: 'Object: beyond C', img: 'Image: between F and C, diminished. Real and inverted' },
  },
  { // (c) object at C: A (280.9, 358.9); F (340.7, 389.1); D (399.6, 358.9); E (399.6, 419.6); A' (280.9, 419.6)
    box: [238, 316, 428, 456],
    rays: [
      { pts: [[280.9, 358.9], [399.6, 358.9], [340.7, 389.1], [280.9, 419.6]], meet: 3, hit: 1 },
      { pts: [[280.9, 358.9], [340.7, 389.1], [399.6, 419.6], [280.9, 419.6], [252, 419.6]], meet: 3, hit: 2 },
    ],
    img: { arrow: [[280.9, 389.1], [280.9, 419.6]] },
    note: { x: 86, y: 340, obj: 'Object: at C', img: 'Image: at C, same size. Real and inverted' },
  },
  { // (d) object between C and F: A (658.6, 371.6); C (622.5, 389.3); F (684.6, 389.3); D (749.3, 371.6); E (738.2, 330.9); A' (544, 428.6)
    box: [512, 304, 790, 466],
    rays: [
      { pts: [[658.6, 371.6], [749.3, 371.6], [684.6, 389.3], [544, 427.8], [522.1, 433.8]], meet: 3, hit: 1 },
      { pts: [[658.6, 371.3], [738.2, 330.9], [622.5, 389.3], [544, 428.9], [527, 437.5]], meet: 3, hit: 1 },
    ],
    img: { arrow: [[544, 389.3], [544, 428.4]] },
    note: { x: 893, y: 330, obj: 'Object: between C and F', img: 'Image: beyond C, enlarged. Real and inverted' },
  },
  { // (e) object at F: A (331.6, 537.3); D (400.9, 537.3); E (395.5, 518.6); C (259.5, 558.4); the rays leave parallel
    box: [204, 494, 428, 624],
    rays: [
      { pts: [[331.6, 537.3], [400.9, 537.3], [331.6, 556.9], [239.6, 582.7], [216.4, 589.2]], hit: 1 },
      { pts: [[331.6, 537.3], [395.5, 518.6], [259.5, 558.4], [237.5, 564.6], [215.7, 570.8]], hit: 1 },
    ],
    note: { x: 86, y: 500, obj: 'Object: at F', img: 'Image: at infinity. The rays leave parallel' },
  },
  { // (f) object between P and F: A (667.3, 531.4); E (699.8, 521.6); P (708.2, 557.3); C (573.2, 557.3); A' (756.4, 508.4) behind the mirror
    box: [552, 494, 790, 626],
    rays: [
      { pts: [[667.3, 531.4], [699.8, 521.6], [667.3, 531.4], [573.2, 557.3], [557.9, 560.9]], hit: 1 },
      { pts: [[667.3, 531.4], [708.2, 557.3], [652.5, 616.3]], hit: 1 },
    ],
    img: { arrow: [[756.4, 557.3], [756.4, 508.4]] },
    virt: [[699.8, 521.6], [756.4, 508.4], [708.2, 557.3]], // the reflected rays traced back, as the dotted printed lines
    note: { x: 893, y: 390, obj: 'Object: between P and F', img: 'Image: behind the mirror, enlarged. Virtual and erect' },
  },
];
const UM = 0.7; // the moment (as a share of the loop) when both beads reach the meeting point together

// u (0 to 1) at each point of a ray: the bead reaches the meeting point at u = UM on both rays
const params = (r) => {
  const s = [0]; for (let i = 1; i < r.pts.length; i++) s.push(s[i - 1] + Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]));
  const L = s[s.length - 1];
  if (r.meet == null) return s.map((v) => v / L);
  const sm = s[r.meet];
  return s.map((v) => (v <= sm ? (UM * v) / sm : UM + ((1 - UM) * (v - sm)) / (L - sm)));
};
// the position along a ray at phase p, as a sum of clamped pieces (one per segment)
const along = (r, p, c) => { const u = params(r); let e = `${r.pts[0][c]}`;
  for (let i = 1; i < r.pts.length; i++) { const d = f1(r.pts[i][c] - r.pts[i - 1][c]); if (d) e += `+${d}*clamp((${p}-${f1(u[i - 1] * 1000) / 1000})/${f1((u[i] - u[i - 1]) * 1000) / 1000},0,1)`; }
  return e; };
const PH = ['pA', 'pB'];
const flash = (u, k = 16) => PH.map((p) => `exp(-((${p}-${u.toFixed(3)})*${k})^2)`).join('+');

const els = [];
const boxIds = [], noteIds = [];
D.forEach((d, k) => {
  const n = k + 1, vis = `sel == ${n}`, L = 'abcdef'[k];
  const [x0, y0, x1, y1] = d.box;
  boxIds.push(`box_${L}`); noteIds.push(`note_${L}`, `inote_${L}`);
  els.push({ id: `box_${L}`, type: 'shape', shape: 'rect', x: x0, y: y0, w: x1 - x0, h: y1 - y0, radius: 14, fill: 'rgba(255,214,90,0.13)', stroke: 'rgba(242,169,0,0.75)', strokeW: 4, visible: vis, opacity: '0.75+0.25*sin(t*2.4)', hidden: true, layer: 'under', z: -2, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.6 }] });
  d.rays.forEach((r, j) => {
    const col = j ? PINK : GOLD, glowCol = j ? 'rgba(255,79,139,0.6)' : 'rgba(255,170,0,0.65)';
    els.push({ id: `ray_${L}${j}`, type: 'shape', shape: 'line', points: r.pts, stroke: glowCol, strokeW: 4.5, visible: vis, opacity: '0.75+0.25*sin(t*3)', z: 1 });
    const u = params(r);
    els.push({ id: `hit_${L}${j}`, type: 'shape', shape: 'circle', x: f1(r.pts[r.hit][0] - 13), y: f1(r.pts[r.hit][1] - 13), w: 26, fill: 'rgba(255,255,255,0.9)', glow: true, visible: vis, opacity: `min(1,${flash(u[r.hit], 14)})`, z: 3 });
    PH.forEach((p, b) => els.push({ id: `bead_${L}${j}${b}`, type: 'shape', shape: 'circle', x: `${along(r, p, 0)}-5.5`, y: `${along(r, p, 1)}-5.5`, w: 11, fill: '#fffbe6', stroke: col, strokeW: 3.5, visible: vis, opacity: `min(1,${p}*14,(1-${p})*14)`, z: 4 }));
  });
  const arrive = `min(1,${flash(UM, 9)})`;
  if (d.img?.dot) els.push({ id: `img_${L}`, type: 'shape', shape: 'circle', x: `${d.img.dot[0]}-(9+11*(${arrive}))`, y: `${d.img.dot[1]}-(9+11*(${arrive}))`, w: `18+22*(${arrive})`, fill: 'rgba(255,90,60,0.8)', glow: true, visible: vis, z: 5 });
  if (d.img?.arrow) {
    const lit = d.virt ? '0.55+0.45*sin(t*4)' : `0.35+0.65*(${arrive})`;
    els.push({ id: `img_${L}`, type: 'shape', shape: 'line', points: d.img.arrow, stroke: d.virt ? '#8a3ffc' : '#ff3b2f', strokeW: 5, visible: vis, opacity: lit, z: 5 });
    els.push({ id: `tip_${L}`, type: 'shape', shape: 'circle', x: `${d.img.arrow[1][0]}-(8+8*(${lit}))`, y: `${d.img.arrow[1][1]}-(8+8*(${lit}))`, w: `16+16*(${lit})`, fill: d.virt ? 'rgba(170,110,255,0.75)' : 'rgba(255,200,60,0.8)', glow: true, visible: vis, z: 6 });
  }
  // the reflected rays traced back behind the mirror: a dashed line that draws itself when the diagram comes up
  if (d.virt) { boxIds.push(`virt_${L}`); els.push({ id: `virt_${L}`, type: 'path', points: d.virt, stroke: '#8a3ffc', strokeW: 4, dashed: true, visible: vis, opacity: '0.65+0.35*sin(t*4)', hidden: true, z: 2 }); }
  // two notes in the margin beside the diagram: where the object is, and what the image is like
  const left = d.note.x < 500, mw = left ? 150 : 166;
  els.push({ id: `note_${L}`, type: 'label', text: d.note.obj, x: d.note.x, y: d.note.y, size: 18, maxW: mw, bg: '#fff6d5', visible: vis, hidden: true, z: 9, anim: [{ prop: 'scale', from: 0.6, to: 1, dur: 0.5, ease: 'back' }] });
  els.push({ id: `inote_${L}`, type: 'label', text: d.note.img, x: d.note.x, y: d.note.y + 200, size: 18, maxW: mw, bg: d.virt ? '#ece1ff' : '#ffe1e1', visible: vis, hidden: true, z: 9, anim: [{ prop: 'scale', from: 0, to: 1, dur: 0.5, delay: 2.2, ease: 'back' }] });
});

const own = (k) => [boxIds[k], noteIds[2 * k], noteIds[2 * k + 1]];
const showOnly = (k) => ({ show: own(k), hide: [...boxIds, ...noteIds].filter((x) => !own(k).includes(x)) });

export const scene = {
  kind: 'simulation', title: 'Image formation by a concave mirror', lang: 'en',
  vars: [{ id: 'sel', label: 'Diagram (a) to (f)', min: 1, max: 6, init: 1, step: 1 }],
  derived: [
    { id: 'pA', expr: 'mod(t*0.3, 1)' },
    { id: 'pB', expr: 'mod(t*0.3 + 0.5, 1)' },
  ],
  elements: els,
  steps: [
    { id: 's1', title: 'Object at infinity', narration: 'Rays from an object at infinity come in parallel to the axis. The concave mirror reflects them, and they meet at the focus F. The image is at F, highly diminished and point-sized.', set: { sel: 1 }, ...showOnly(0) },
    { id: 's2', title: 'Object beyond C', narration: 'Now the object is beyond C. One ray reflects through F. The other goes through C and comes straight back. They meet between F and C. The image is diminished, real and inverted.', set: { sel: 2 }, ...showOnly(1) },
    { id: 's3', title: 'Object at C', narration: 'With the object at C, the reflected rays meet at C too. The image is the same size as the object, real and inverted.', set: { sel: 3 }, ...showOnly(2) },
    { id: 's4', title: 'Object between C and F', narration: 'Move the object between C and F. Now the rays meet beyond C. The image is enlarged, real and inverted.', set: { sel: 4 }, ...showOnly(3) },
    { id: 's5', title: 'Object at F', narration: 'With the object at F, the reflected rays leave the mirror parallel to each other. They never meet. The image is at infinity.', set: { sel: 5 }, ...showOnly(4) },
    { id: 's6', title: 'Object between P and F', narration: 'Between P and F, the reflected rays spread out. Traced back behind the mirror, they meet. The image is virtual, erect and enlarged. Drag the slider to see each diagram again.', set: { sel: 6 }, show: [...boxIds, ...noteIds] },
  ],
  interactions: [{ type: 'slider', var: 'sel', label: 'Diagram (a) to (f)' }],
  audio: { narrator: { style: 'warm, clear teacher' } },
};
