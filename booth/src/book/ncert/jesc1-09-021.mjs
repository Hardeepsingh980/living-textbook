// Class 10 Science, printed page 154: Figures 9.14 and 9.15 (rays through a convex and a concave lens) and Figure 9.16
// (a) to (d) (image formation by a convex lens). Diagram after diagram (a soft box shows which), beads of light run
// along the printed rays, the lens flashes as they bend in it, and in Figure 9.16 the beads of the two rays reach the
// meeting point together, where the printed image lights up. Notes give the place and nature of the image in the
// book's words (Table 9.4). Every coordinate below was read off the enlarged grid of the scan (tool.mjs grid --box).
export const id = 'jesc1-09-021';
export const image = 'data/library/books/jesc1/ch09/p021.jpg';
export const where = { book: 'Science, class 10', printedPage: 154, figure: 'Figures 9.14 to 9.16', what: 'rays through lenses and image formation by a convex lens' };

const f1 = (v) => Number(v.toFixed(1));
const GOLD = '#ffb703', PINK = '#ff4f8b', CYAN = '#12b5cb', GREEN = '#2fbf4a';
const COLS = [GOLD, PINK, CYAN, GREEN];
const LINE = ['rgba(255,170,0,0.65)', 'rgba(255,79,139,0.6)', 'rgba(18,181,203,0.6)', 'rgba(47,191,74,0.6)'];

// Each part of the lesson: its box, its printed rays (from where the light starts to where the printed line ends,
// with the point where the ray bends in the lens), the index of the meeting point on each ray (the image), the lens
// (centre x, top and bottom y, half width), points to pulse (a focus, the centre O), and the notes.
const D = [
  { // Figure 9.14: (a) a ray through F1 (137.5, 212.9) of the convex lens leaves parallel; (b) a ray aimed at F2 (580, 213.8) of the concave lens leaves parallel
    box: [78, 104, 646, 302],
    rays: [
      { pts: [[91.1, 190.7], [219, 252], [348, 253]], bend: 1 },
      { pts: [[386.1, 120.5], [497.1, 173], [626, 173.2]], bend: 1 },
    ],
    pulse: [[137.5, 212.9], [580, 213.8]],
    virt: [[497.1, 173], [580, 213.8]],   // the printed dotted line back to F2
    notes: [{ x: 165, y: 346, w: 240, text: 'Through F: out parallel' }],
  },
  { // Figure 9.15: rays through the optical centre O of each lens, (a) O (208, 451.8), (b) O (486.8, 449.1)
    box: [68, 380, 626, 530],
    rays: [
      { pts: [[105, 391.4], [208, 451.6], [312.1, 512.1]], bend: 1 },
      { pts: [[383, 389], [486.8, 449.1], [591.4, 509.7]], bend: 1 },
    ],
    pulse: [[208, 451.8], [486.8, 449.1]],
    notes: [{ x: 150, y: 598, w: 210, text: 'Through O: no deviation' }],
  },
  { // Figure 9.16 (a): object at infinity; four rays parallel to the axis (y 811.3) bend at the lens (x 285) and meet at F2 (342.9, 811.3)
    box: [170, 738, 420, 872],
    lens: [285.2, 755.2, 864.1, 10],
    rays: [
      { pts: [[182.9, 773.4], [285.2, 773.4], [342.9, 811.3], [393.2, 844.3]], bend: 1, meet: 2 },
      { pts: [[181.6, 791.3], [285.2, 791.3], [342.9, 811.3], [398.9, 830.7]], bend: 1, meet: 2 },
      { pts: [[182.9, 829.3], [283.4, 829.3], [342.9, 811.3], [397.7, 794.7]], bend: 1, meet: 2 },
      { pts: [[185.2, 848.4], [283.4, 848.4], [342.9, 811.3], [389.3, 782.4]], bend: 1, meet: 2 },
    ],
    img: { dot: [342.9, 811.3] },
    notes: [{ x: 82, y: 760, w: 150, text: 'Object: at infinity' }, { x: 82, y: 900, w: 150, text: 'Image: at F2, point-sized. Real and inverted', img: true }],
  },
  { // Figure 9.16 (b): object beyond 2F1, A (533.3, 766.3); C (669.5, 765.8); O (670.4, 810.3); F2 (727.6, 810.3); A' (772.5, 844)
    box: [520, 742, 842, 886],
    lens: [670.6, 755.7, 864.7, 10.5],
    rays: [
      { pts: [[533.3, 766.3], [669.5, 765.8], [727.6, 810.3], [772.5, 844.3], [818, 879.5]], bend: 1, meet: 3 },
      { pts: [[533.3, 766.3], [670.4, 810.3], [772.5, 843.4], [825.3, 860.4]], bend: 1, meet: 2 },
    ],
    img: { arrow: [[772.5, 810.3], [772.5, 844]] },
    notes: [{ x: 920, y: 760, w: 150, text: 'Object: beyond 2F1' }, { x: 920, y: 920, w: 150, text: 'Image: between F2 and 2F2, diminished. Real and inverted', img: true }],
  },
  { // Figure 9.16 (c): object at 2F1, A (172.3, 1037.5); bend (285.9, 1037.3); O (286.6, 1090.7); A' (398.8, 1142.7)
    box: [140, 1014, 422, 1172],
    lens: [286.2, 1026.8, 1155.4, 10.5],
    rays: [
      { pts: [[172.3, 1037.5], [285.9, 1037.3], [398.8, 1142.6]], bend: 1, meet: 2 },
      { pts: [[172.3, 1037.5], [286.6, 1090.7], [398.8, 1142.9]], bend: 1, meet: 2 },
    ],
    img: { arrow: [[398.8, 1090.7], [398.8, 1142.7]] },
    notes: [{ x: 250, y: 972, w: 300, text: 'Object: at 2F1' }, { x: 640, y: 972, w: 360, text: 'Image: at 2F2, same size. Real and inverted', img: true }],
  },
  { // Figure 9.16 (d): object between F1 and 2F1, A (584.3, 1038.9); bend (667.4, 1038.5); O (668.9, 1092.5); F2 (726.4, 1092.5); A' (831, 1192)
    box: [562, 1014, 852, 1214],
    lens: [668.6, 1028.5, 1156.8, 10.5],
    rays: [
      { pts: [[584.3, 1038.9], [667.4, 1038.5], [726.4, 1092.5], [831, 1191]], bend: 1, meet: 3 },
      { pts: [[584.3, 1038.9], [668.9, 1092.5], [831, 1193]], bend: 1, meet: 2 },
    ],
    img: { arrow: [[832.5, 1092.5], [832.5, 1192]] },
    notes: [{ x: 250, y: 972, w: 300, text: 'Object: between F1 and 2F1' }, { x: 640, y: 972, w: 360, text: 'Image: beyond 2F2, enlarged. Real and inverted', img: true }],
  },
];
const UM = 0.7; // the moment (as a share of the loop) when the beads reach the meeting point together

// u (0 to 1) at each point of a ray: with a meeting point, every bead reaches it at u = UM
const params = (r) => {
  const s = [0]; for (let i = 1; i < r.pts.length; i++) s.push(s[i - 1] + Math.hypot(r.pts[i][0] - r.pts[i - 1][0], r.pts[i][1] - r.pts[i - 1][1]));
  const L = s[s.length - 1];
  if (r.meet == null) return s.map((v) => v / L);
  const sm = s[r.meet];
  return s.map((v) => (v <= sm ? (UM * v) / sm : UM + ((1 - UM) * (v - sm)) / (L - sm)));
};
const r3 = (v) => Math.round(v * 1000) / 1000;
// the position along a ray at phase p, as a sum of clamped pieces (one per segment)
const along = (r, p, c) => { const u = params(r); let e = `${r.pts[0][c]}`;
  for (let i = 1; i < r.pts.length; i++) { const d = f1(r.pts[i][c] - r.pts[i - 1][c]); if (d) e += `+${d}*clamp((${p}-${r3(u[i - 1])})/${r3(u[i] - u[i - 1])},0,1)`; }
  return e; };
const PH = ['pA', 'pB'];
const flash = (u, k = 16) => PH.map((p) => `exp(-((${p}-${u.toFixed(3)})*${k})^2)`).join('+');

const els = [], groups = [];
D.forEach((d, k) => {
  const vis = `sel == ${k + 1}`, L = 'abcdef'[k], g = [];
  const [x0, y0, x1, y1] = d.box;
  g.push(`box_${L}`);
  els.push({ id: `box_${L}`, type: 'shape', shape: 'rect', x: x0, y: y0, w: x1 - x0, h: y1 - y0, radius: 14, fill: 'rgba(255,214,90,0.13)', stroke: 'rgba(242,169,0,0.75)', strokeW: 4, visible: vis, opacity: '0.75+0.25*sin(t*2.4)', hidden: true, layer: 'under', z: -2, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.6 }] });
  if (d.lens) { const [lx, ly0, ly1, hw] = d.lens, u = params(d.rays[0])[d.rays[0].bend];
    els.push({ id: `lens_${L}`, type: 'shape', shape: 'ellipse', x: lx - hw - 4, y: ly0, w: 2 * hw + 8, h: ly1 - ly0, fill: 'rgba(110,190,255,0.5)', glow: true, visible: vis, opacity: `0.25+0.75*min(1,${flash(u, 10)})`, z: 0 }); }
  d.rays.forEach((r, j) => {
    const u = params(r);
    els.push({ id: `ray_${L}${j}`, type: 'shape', shape: 'line', points: r.pts, stroke: LINE[j], strokeW: 4.5, visible: vis, opacity: '0.75+0.25*sin(t*3)', z: 1 });
    const phases = d.rays.length > 2 ? PH : PH;
    phases.forEach((p, b) => els.push({ id: `bead_${L}${j}${b}`, type: 'shape', shape: 'circle', x: `${along(r, p, 0)}-5.5`, y: `${along(r, p, 1)}-5.5`, w: 11, fill: '#fffbe6', stroke: COLS[j], strokeW: 3.5, visible: vis, opacity: `min(1,${p}*14,(1-${p})*14)`, z: 4 }));
    if (!d.lens) els.push({ id: `hit_${L}${j}`, type: 'shape', shape: 'circle', x: f1(r.pts[r.bend][0] - 12), y: f1(r.pts[r.bend][1] - 12), w: 24, fill: 'rgba(255,255,255,0.9)', glow: true, visible: vis, opacity: `min(1,${flash(u[r.bend], 14)})`, z: 3 });
  });
  (d.pulse || []).forEach(([px, py], j) => els.push({ id: `pulse_${L}${j}`, type: 'shape', shape: 'circle', x: `${px}-(7+4*sin(t*5))`, y: `${py}-(7+4*sin(t*5))`, w: '14+8*sin(t*5)', stroke: '#ff7a00', strokeW: 3.5, visible: vis, z: 5 }));
  if (d.virt) { g.push(`virt_${L}`); els.push({ id: `virt_${L}`, type: 'path', points: d.virt, stroke: '#8a3ffc', strokeW: 4, dashed: true, visible: vis, opacity: '0.65+0.35*sin(t*4)', hidden: true, z: 2 }); }
  const arrive = `min(1,${flash(UM, 9)})`;
  if (d.img?.dot) els.push({ id: `img_${L}`, type: 'shape', shape: 'circle', x: `${d.img.dot[0]}-(9+11*(${arrive}))`, y: `${d.img.dot[1]}-(9+11*(${arrive}))`, w: `18+22*(${arrive})`, fill: 'rgba(255,90,60,0.8)', glow: true, visible: vis, z: 5 });
  if (d.img?.arrow) {
    const lit = `0.35+0.65*(${arrive})`;
    els.push({ id: `img_${L}`, type: 'shape', shape: 'line', points: d.img.arrow, stroke: '#ff3b2f', strokeW: 5, visible: vis, opacity: lit, z: 5 });
    els.push({ id: `tip_${L}`, type: 'shape', shape: 'circle', x: `${d.img.arrow[1][0]}-(8+8*(${lit}))`, y: `${d.img.arrow[1][1]}-(8+8*(${lit}))`, w: `16+16*(${lit})`, fill: 'rgba(255,200,60,0.8)', glow: true, visible: vis, z: 6 });
  }
  d.notes.forEach((n, j) => { g.push(`note_${L}${j}`); els.push({ id: `note_${L}${j}`, type: 'label', text: n.text, x: n.x, y: n.y, size: 18, maxW: n.w, bg: n.img ? '#ffe1e1' : '#fff6d5', visible: vis, hidden: true, z: 9, anim: [{ prop: 'scale', from: n.img ? 0 : 0.6, to: 1, dur: 0.5, delay: n.img ? 2.2 : 0, ease: 'back' }] }); });
  groups.push(g);
});
const all = groups.flat();
const showOnly = (k) => ({ show: groups[k], hide: all.filter((x) => !groups[k].includes(x)) });

export const scene = {
  kind: 'simulation', title: 'Image formation by a convex lens', lang: 'en',
  vars: [{ id: 'sel', label: 'Diagram', min: 1, max: 6, init: 1, step: 1 }],
  derived: [
    { id: 'pA', expr: 'mod(t*0.3, 1)' },
    { id: 'pB', expr: 'mod(t*0.3 + 0.5, 1)' },
  ],
  elements: els,
  steps: [
    { id: 's1', title: 'A ray through the focus', narration: 'A ray through the principal focus of a convex lens comes out parallel to the principal axis. A ray that appears to meet at the focus of a concave lens also comes out parallel.', set: { sel: 1 }, ...showOnly(0) },
    { id: 's2', title: 'A ray through the optical centre', narration: 'A ray of light passing through the optical centre of a lens comes out without any deviation. It goes straight on, through both lenses.', set: { sel: 2 }, ...showOnly(1) },
    { id: 's3', title: 'Object at infinity', narration: 'Now a convex lens makes images. Rays from an object at infinity come in parallel. They bend and meet at the focus F2. The image is highly diminished and point-sized.', set: { sel: 3 }, ...showOnly(2) },
    { id: 's4', title: 'Object beyond 2F1', narration: 'With the object beyond 2F1, two rays from its top bend and meet below the axis. The image is between F2 and 2F2. It is diminished, real and inverted.', set: { sel: 4 }, ...showOnly(3) },
    { id: 's5', title: 'Object at 2F1', narration: 'With the object at 2F1, the image is at 2F2. It is the same size as the object, real and inverted.', set: { sel: 5 }, ...showOnly(4) },
    { id: 's6', title: 'Object between F1 and 2F1', narration: 'With the object between F1 and 2F1, the image is beyond 2F2. It is enlarged, real and inverted. Drag the slider to see each diagram again.', set: { sel: 6 }, show: all },
  ],
  interactions: [{ type: 'slider', var: 'sel', label: 'Diagram' }],
  audio: { narrator: { style: 'warm, clear teacher' } },
};
