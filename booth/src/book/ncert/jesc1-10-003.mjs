// Class 10 Science, printed page 163: Figure 10.2 (the myopic eye and its correction) and Figure 10.3 (the
// hypermetropic eye and its correction). Eye after eye (a soft box shows which), beads of light run along the printed
// rays into the eye and arrive together where the rays meet: on the retina (a green glow), in front of it or behind it
// (an orange glow at the meeting point and a red blur mark on the retina). When the printed concave or convex lens
// lights up, a ring slides from where the rays met without it back onto the retina.
// Every coordinate below was read off the enlarged grid of the scan (tool.mjs grid --box).
export const id = 'jesc1-10-003';
export const image = 'data/library/books/jesc1/ch10/p003.jpg';
export const where = { book: 'Science, class 10', printedPage: 163, figure: 'Figures 10.2 and 10.3', what: 'the myopic and the hypermetropic eye and their correction with lenses' };

const f1 = (v) => Number(v.toFixed(1));
const r3 = (v) => Math.round(v * 1000) / 1000;
const GOLD = '#ffb703', PINK = '#ff4f8b';

// Each eye: its box, its two printed rays (top and bottom; from the object to where they meet), the meeting point,
// the retina point on the axis, a blur mark (when the rays do not meet on the retina), and the note.
const D = [
  { // 10.2 (a): O (573.3, 165.6), the far point; the eye lens at x 832.3; the rays meet on the retina at (918, 165.6)
    box: [560, 108, 930, 226],
    rays: [[[573.3, 165.6], [832.3, 151.2], [918, 165.6]], [[573.3, 165.6], [832.3, 179.6], [918, 165.6]]],
    meet: [918, 165.6], sharp: true,
    note: 'From O: image on the retina',
  },
  { // 10.2 (b): parallel rays (y 268.8 and 297.5) meet at (873.8, 283), in front of the retina at x 918; they would
    // reach the retina spread from y 268 to 298
    box: [488, 232, 930, 336],
    rays: [[[566.3, 268.8], [832.5, 268.8], [873.8, 283]], [[566.3, 297.5], [832.5, 297.5], [873.8, 283]]],
    meet: [873.8, 283], blur: [918, 283, 30],
    note: 'Image in front of the retina',
  },
  { // 10.2 (c): the concave lens at x 769.5 (y 377 to 430) spreads the rays; the eye lens at x 831.8; they meet on the retina at (917.7, 403.4)
    box: [556, 356, 930, 462],
    rays: [[[574.3, 394.3], [769.5, 394.3], [831.8, 389.1], [917.7, 403.4]], [[574.3, 411.6], [769.5, 411.6], [831.8, 417.1], [917.7, 403.4]]],
    meet: [917.7, 403.4], sharp: true, lens: { x: 758, y: 377, w: 23, h: 53, concave: true }, slide: -44,
    note: 'Concave lens: image on retina',
  },
  { // 10.3 (a): N (608.75, 663.2), the near point of the hypermetropic eye; the eye lens at x 794.5; the rays meet on the retina at (880.7, 663.2)
    box: [596, 606, 925, 735],
    rays: [[[608.8, 663.2], [794.5, 646.8], [880.7, 663.2]], [[608.8, 663.2], [794.5, 678.9], [880.7, 663.2]]],
    meet: [880.7, 663.2], sharp: true,
    note: 'From N: image on the retina',
  },
  { // 10.3 (b): rays from N' (700.5, 801.7) meet at (917.7, 801.7), behind the retina at x 880.9 (where they are spread from y 796.7 to 806.7)
    box: [596, 742, 925, 870],
    rays: [[[700.5, 801.7], [795, 785], [917.7, 801.7]], [[700.5, 801.7], [795, 818.1], [917.7, 801.7]]],
    meet: [917.7, 801.7], blur: [880.9, 801.7, 26],
    note: 'Image behind the retina',
  },
  { // 10.3 (c): the convex lens at x 754.3 (y 906.6 to 967.3) bends the rays from N' (700.4, 936.1); they meet on the retina at (880.7, 936.1)
    box: [596, 874, 925, 1006],
    rays: [[[700.4, 936.1], [750.7, 916.1], [794.5, 917.3], [880.7, 936.1]], [[700.4, 936.1], [750.7, 957.1], [794.5, 955.4], [880.7, 936.1]]],
    meet: [880.7, 936.1], sharp: true, lens: { x: 745, y: 906.6, w: 19, h: 60.7 }, slide: 37,
    note: 'Convex lens: image on retina',
  },
];
const NOTE_AT = [{ x: 745, y: 72, w: 460 }, { x: 765, y: 572, w: 400 }]; // above Figure 10.2, and between Figure 10.2's caption and Figure 10.3
const UM = 0.72; // the moment (as a share of the loop) when the beads of both rays reach the meeting point

const params = (pts) => { const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return s.map((v) => (UM * v) / s[s.length - 1]); };
const along = (pts, p, c) => { const u = params(pts); let e = `${pts[0][c]}`;
  for (let i = 1; i < pts.length; i++) { const d = f1(pts[i][c] - pts[i - 1][c]); if (d) e += `+${d}*clamp((${p}-${r3(u[i - 1])})/${r3(u[i] - u[i - 1])},0,1)`; }
  return e; };
const PH = ['pA', 'pB'];
const flash = (u, k) => PH.map((p) => `exp(-((${p}-${u.toFixed(3)})*${k})^2)`).join('+');
const arrive = `min(1,${flash(UM + 0.03, 7)})`;

const els = [], groups = [];
D.forEach((d, k) => {
  const vis = `sel == ${k + 1}`, L = 'abcdef'[k], g = [`box_${L}`, `note_${L}`];
  const [x0, y0, x1, y1] = d.box;
  els.push({ id: `box_${L}`, type: 'shape', shape: 'rect', x: x0, y: y0, w: x1 - x0, h: y1 - y0, radius: 14, fill: 'rgba(255,214,90,0.10)', stroke: 'rgba(242,169,0,0.75)', strokeW: 4, visible: vis, opacity: '0.75+0.25*sin(t*2.4)', hidden: true, layer: 'under', z: -2, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.6 }] });
  d.rays.forEach((r, j) => {
    els.push({ id: `ray_${L}${j}`, type: 'shape', shape: 'line', points: r, stroke: j ? 'rgba(255,79,139,0.6)' : 'rgba(255,170,0,0.65)', strokeW: 4, visible: vis, opacity: '0.75+0.25*sin(t*3)', z: 1 });
    PH.forEach((p, b) => els.push({ id: `bead_${L}${j}${b}`, type: 'shape', shape: 'circle', x: `${along(r, p, 0)}-5`, y: `${along(r, p, 1)}-5`, w: 10, fill: '#fffbe6', stroke: j ? PINK : GOLD, strokeW: 3.5, visible: vis, opacity: `min(1,${p}*14,(1-${p})*5)`, z: 4 }));
  });
  // where the rays meet: green on the retina, orange in front of it or behind it
  const [mx, my] = d.meet;
  els.push({ id: `meet_${L}`, type: 'shape', shape: 'circle', x: `${mx}-(7+9*${arrive})`, y: `${my}-(7+9*${arrive})`, w: `14+18*${arrive}`, fill: d.sharp ? 'rgba(40,200,90,0.85)' : 'rgba(255,140,0,0.85)', glow: true, visible: vis, z: 5 });
  if (d.blur) { const [bx, by, bh] = d.blur; g.push(`blur_${L}`);
    els.push({ id: `blur_${L}`, type: 'shape', shape: 'ellipse', x: bx - 8, y: by - bh / 2, w: 16, h: bh, fill: 'rgba(230,40,40,0.6)', visible: vis, opacity: `0.35+0.65*${arrive}`, hidden: true, z: 5, anim: [{ prop: 'scale', from: 0, to: 1, dur: 0.6, delay: 1.2, ease: 'back' }] }); }
  if (d.lens) { const { x, y, w, h, concave } = d.lens; g.push(`lens_${L}`, `slide_${L}`);
    els.push({ id: `lens_${L}`, type: 'shape', shape: concave ? 'rect' : 'ellipse', x: x - 4, y: y - 4, w: w + 8, h: h + 8, radius: 6, fill: 'rgba(18,181,203,0.45)', glow: true, visible: vis, opacity: '0.6+0.4*sin(t*4)', hidden: true, z: 0, anim: [{ prop: 'scale', from: 0, to: 1, dur: 0.7, ease: 'back' }] });
    // a ring starts where the rays met with no lens and slides onto the retina
    els.push({ id: `slide_${L}`, type: 'shape', shape: 'circle', x: mx - 11, y: my - 11, w: 22, stroke: '#2a9d4b', strokeW: 4, visible: vis, hidden: true, z: 6, anim: [{ prop: 'x', from: d.slide, to: 0, dur: 1.6, delay: 0.9, relative: true, ease: 'inout' }] }); }
  const n = NOTE_AT[k < 3 ? 0 : 1];
  els.push({ id: `note_${L}`, type: 'label', text: d.note, x: n.x, y: n.y, size: 18, maxW: n.w, bg: d.sharp ? '#e2f5e3' : '#ffe1e1', visible: vis, hidden: true, z: 9, anim: [{ prop: 'scale', from: 0, to: 1, dur: 0.5, delay: 1.6, ease: 'back' }] });
  groups.push(g);
});
const all = groups.flat();
const only = (k) => ({ show: groups[k], hide: all.filter((x) => !groups[k].includes(x)) });

export const scene = {
  kind: 'simulation', title: 'Myopia and hypermetropia', lang: 'en',
  vars: [{ id: 'sel', label: 'Eye', min: 1, max: 6, init: 1, step: 1 }],
  derived: [
    { id: 'pA', expr: 'mod(t*0.32, 1)' },
    { id: 'pB', expr: 'mod(t*0.32 + 0.5, 1)' },
  ],
  elements: els,
  steps: [
    { id: 's1', title: 'The far point of a myopic eye', narration: 'Rays from the far point O of a myopic eye meet on the retina. A person with myopia sees clearly only up to this far point.', set: { sel: 1 }, ...only(0) },
    { id: 's2', title: 'A myopic eye', narration: 'Rays from a distant object come in parallel. In a myopic eye they meet in front of the retina, so the image on the retina is a blur.', set: { sel: 2 }, ...only(1) },
    { id: 's3', title: 'Correction with a concave lens', narration: 'A concave lens of suitable power spreads the rays a little. Now they meet on the retina, and the defect is corrected.', set: { sel: 3 }, ...only(2) },
    { id: 's4', title: 'The near point of a hypermetropic eye', narration: 'A hypermetropic eye has its near point N farther away than the normal near point of 25 centimetres. Rays from N meet on the retina.', set: { sel: 4 }, ...only(3) },
    { id: 's5', title: 'A hypermetropic eye', narration: 'Rays from a closeby object at the normal near point meet behind the retina. The image on the retina is a blur.', set: { sel: 5 }, ...only(4) },
    { id: 's6', title: 'Correction with a convex lens', narration: 'A convex lens of appropriate power adds focussing power, and the rays now meet on the retina. Drag the slider to see each eye again.', set: { sel: 6 }, show: all },
  ],
  interactions: [{ type: 'slider', var: 'sel', label: 'Eye' }],
  audio: { narrator: { style: 'warm, clear teacher' } },
};
