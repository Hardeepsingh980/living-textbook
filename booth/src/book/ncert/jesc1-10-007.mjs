// Class 10 Science, printed page 167: Figure 10.5 (dispersion of white light by the glass prism), Figure 10.6
// (recombination of the spectrum), Figure 10.7 (rainbow in the sky) and Figure 10.8 (rainbow formation).
// White beads of light run along the printed beam into the prism; inside, each bead turns into a colour and the seven
// colours fan out along the printed band, red bending least and violet most. Then the red and violet beads cross the
// two printed prisms of Figure 10.6 and leave as white light again, and in the raindrop of Figure 10.8 sunlight
// enters, reflects at the back of the drop and leaves along the printed red and violet rays; the printed rainbow in the
// photograph shimmers. Every coordinate below was read off the enlarged grid of the scan (tool.mjs grid --box).
export const id = 'jesc1-10-007';
export const image = 'data/library/books/jesc1/ch10/p007.jpg';
export const where = { book: 'Science, class 10', printedPage: 167, figure: 'Figures 10.5, 10.6 and 10.8', what: 'dispersion by a prism, recombination of the spectrum and rainbow formation' };

const f1 = (v) => Number(v.toFixed(1));
const r3 = (v) => Math.round(v * 1000) / 1000;

// ---- Figure 10.5 ----
const IN5 = [589.9, 244.4];   // where the printed white beam starts (left edge of the box)
const P5 = [653.2, 223.7];    // where the beam enters the prism (left face)
const DASH5 = [783.9, 180.6]; // the tip of the dashed line: the way the beam would go with no prism
// the right face of the prism runs from the apex (714, 122.5) down to (815.4, 299.4): x = 714 + (y - 122.5)*0.5732
const face = (y) => [f1(714 + (y - 122.5) * 0.5732), f1(y)];
// the seven colours, red at the top of the printed band and violet at the bottom
const COLS = [['red', '#e63946'], ['orange', '#ff8c1a'], ['yellow', '#ffd60a'], ['green', '#2a9d4b'], ['blue', '#1d9bf0'], ['indigo', '#3f37c9'], ['violet', '#8a2be2']];
const RAYS5 = COLS.map((c, k) => { const s = (k + 0.5) / 7; return [P5, face(207 + 57 * s), [f1(873 - 28 * s), f1(224 + 76 * s)]]; }); // band: face 207..264, outer edge (873,224)..(845,300)

// ---- Figure 10.6 ----
const IN6 = [551, 525.4], E6 = [654, 492], X6 = [791, 473], SCR6 = [864, 452.4]; // the white ray, where it enters P1, leaves P2, meets the screen
const RED6 = [IN6, E6, [729, 494.4], X6, SCR6], VIO6 = [IN6, E6, [738, 506], X6, SCR6];

// ---- Figure 10.8 ----
const SUN8 = [612.5, 954.6], E8 = [814.3, 977], B8 = [904.5, 1020.4];        // sunlight starts, enters the drop, reflects at its back
const RED8 = [SUN8, E8, B8, [814.3, 1060.9], [692, 1165.5]];                // the printed red ray
const VIO8 = [SUN8, E8, B8, [819.6, 1063.2], [698.8, 1170.9]];              // the printed violet ray
const DROP8 = [849.5, 1018.9, 56.6];                                         // the centre and radius of the drop

// ---- Figure 10.7: the middle of the printed rainbow in the photograph ----
const ARC7 = [[627.9, 639.1], [668.9, 657], [710, 678.4], [752.9, 698], [799.3, 717.7], [842.1, 744.5], [877.9, 773], [899.3, 794.5], [917.1, 814.1]];

// u (0 to 1) at each point of a route, by length
const params = (pts) => { const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return s.map((v) => v / s[s.length - 1]); };
const along = (pts, p, c) => { const u = params(pts); let e = `${pts[0][c]}`;
  for (let i = 1; i < pts.length; i++) { const d = f1(pts[i][c] - pts[i - 1][c]); if (d) e += `+${d}*clamp((${p}-${r3(u[i - 1])})/${r3(u[i] - u[i - 1])},0,1)`; }
  return e; };
const PH = ['pA', 'pB'];
// a bead on a route, shown only while the phase is between u0 and u1 (white before the glass, a colour inside and after)
const bead = (id, pts, p, col, u0, u1, vis, extra = {}) => ({ id, type: 'shape', shape: 'circle', x: `${along(pts, p, 0)}-5.5`, y: `${along(pts, p, 1)}-5.5`, w: 11, fill: col === '#ffffff' ? '#ffffff' : '#fffbe6', stroke: col === '#ffffff' ? '#f2a900' : col, strokeW: 3.5, visible: vis, opacity: `step(${r3(u0)},${p})*(1-step(${r3(u1)},${p}))*min(1,${p}*14,(1-${p})*14)`, z: 4, ...extra });
const flash = (u, k = 14) => PH.map((p) => `exp(-((${p}-${u.toFixed(3)})*${k})^2)`).join('+');
const V1 = 'sel == 1', V2 = 'sel == 2', V3 = 'sel == 3';

const els = [];
// Figure 10.5
const uP = params(RAYS5[0].length ? [IN5, ...RAYS5[0]] : [])[1];
els.push({ id: 'box5', type: 'shape', shape: 'rect', x: 584, y: 108, w: 346, h: 218, radius: 14, fill: 'rgba(255,214,90,0.10)', stroke: 'rgba(242,169,0,0.75)', strokeW: 4, visible: V1, opacity: '0.75+0.25*sin(t*2.4)', hidden: true, layer: 'under', z: -2, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.6 }] });
els.push({ id: 'beam5', type: 'shape', shape: 'line', points: [IN5, P5], stroke: 'rgba(255,196,40,0.8)', strokeW: 5, visible: V1, opacity: '0.75+0.25*sin(t*5)', z: 1 });
els.push({ id: 'dash5', type: 'path', points: [P5, DASH5], stroke: '#555b63', strokeW: 3.5, dashed: true, visible: V1, opacity: 0.85, hidden: true, z: 1 });
els.push({ id: 'entry5', type: 'shape', shape: 'circle', x: `${P5[0]}-(12+4*sin(t*6))`, y: `${P5[1]}-(12+4*sin(t*6))`, w: '24+8*sin(t*6)', fill: 'rgba(255,214,64,0.65)', glow: true, visible: V1, z: 3 });
const col5 = [];
RAYS5.forEach((r, k) => { col5.push(`col5_${k}`); els.push({ id: `col5_${k}`, type: 'shape', shape: 'line', points: r, stroke: COLS[k][1], strokeW: 4, visible: V1, opacity: 0, hidden: true, z: 2, anim: [{ prop: 'opacity', from: 0, to: 0.95, dur: 0.5, delay: 0.35 * k }] }); });
PH.forEach((p, b) => els.push(bead(`w5_${b}`, [IN5, ...RAYS5[3]], p, '#ffffff', 0, uP, V1)));
const cb5 = [];
RAYS5.forEach((r, k) => PH.forEach((p, b) => { const route = [IN5, ...r], u = params(route)[1]; cb5.push(`c5_${k}${b}`); els.push(bead(`c5_${k}${b}`, route, p, COLS[k][1], u, 1, V1, { hidden: true })); }));
els.push({ id: 'note5', type: 'label', text: 'Red bends the least, violet the most', x: 735, y: 78, size: 18, maxW: 500, bg: '#ffe1e1', visible: V1, hidden: true, z: 9, anim: [{ prop: 'scale', from: 0, to: 1, dur: 0.5, delay: 2.6, ease: 'back' }] });

// Figure 10.6
const u6 = params(RED6), v6 = params(VIO6);
els.push({ id: 'box6', type: 'shape', shape: 'rect', x: 540, y: 425, w: 390, h: 122, radius: 14, fill: 'rgba(255,214,90,0.10)', stroke: 'rgba(242,169,0,0.75)', strokeW: 4, visible: V2, opacity: '0.75+0.25*sin(t*2.4)', hidden: true, layer: 'under', z: -2, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.6 }] });
els.push({ id: 'in6', type: 'shape', shape: 'line', points: [IN6, E6], stroke: 'rgba(255,196,40,0.8)', strokeW: 4.5, visible: V2, opacity: '0.75+0.25*sin(t*5)', z: 1 });
els.push({ id: 'red6', type: 'shape', shape: 'line', points: RED6.slice(1, 4), stroke: 'rgba(230,57,70,0.85)', strokeW: 4, visible: V2, z: 1 });
els.push({ id: 'vio6', type: 'shape', shape: 'line', points: VIO6.slice(1, 4), stroke: 'rgba(138,43,226,0.85)', strokeW: 4, visible: V2, z: 1 });
els.push({ id: 'out6', type: 'shape', shape: 'line', points: [X6, SCR6], stroke: 'rgba(255,196,40,0.8)', strokeW: 4.5, visible: V2, opacity: '0.75+0.25*sin(t*5)', z: 1 });
PH.forEach((p, b) => {
  els.push(bead(`w6a_${b}`, RED6, p, '#ffffff', 0, u6[1], V2));
  els.push(bead(`r6_${b}`, RED6, p, COLS[0][1], u6[1], u6[3], V2));
  els.push(bead(`v6_${b}`, VIO6, p, COLS[6][1], v6[1], v6[3], V2));
  els.push(bead(`w6b_${b}`, RED6, p, '#ffffff', u6[3], 1, V2));
});
els.push({ id: 'scr6', type: 'shape', shape: 'circle', x: `${SCR6[0]}-(10+8*min(1,${flash(0.99, 8)}))`, y: `${SCR6[1]}-(10+8*min(1,${flash(0.99, 8)}))`, w: `20+16*min(1,${flash(0.99, 8)})`, fill: 'rgba(255,235,150,0.9)', glow: true, visible: V2, z: 3 });
els.push({ id: 'note6', type: 'label', text: 'White light again', x: 934, y: 505, size: 18, maxW: 110, bg: '#fff6d5', visible: V2, hidden: true, z: 9, anim: [{ prop: 'scale', from: 0, to: 1, dur: 0.5, delay: 2.4, ease: 'back' }] });

// Figure 10.8
const u8 = params(RED8), w8 = params(VIO8);
els.push({ id: 'box8', type: 'shape', shape: 'rect', x: 600, y: 935, w: 315, h: 248, radius: 14, fill: 'rgba(255,214,90,0.10)', stroke: 'rgba(242,169,0,0.75)', strokeW: 4, visible: V3, opacity: '0.75+0.25*sin(t*2.4)', hidden: true, layer: 'under', z: -2, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.6 }] });
els.push({ id: 'drop8', type: 'shape', shape: 'circle', x: DROP8[0] - DROP8[2], y: DROP8[1] - DROP8[2], w: 2 * DROP8[2], fill: 'rgba(120,200,255,0.45)', glow: true, visible: V3, opacity: `0.3+0.7*min(1,${PH.map((p) => `step(${r3(u8[1])},${p})*(1-step(${r3(u8[3])},${p}))`).join('+')})`, layer: 'under', z: -1 });
els.push({ id: 'sun8', type: 'shape', shape: 'line', points: [SUN8, E8], stroke: 'rgba(255,196,40,0.8)', strokeW: 4.5, visible: V3, opacity: '0.75+0.25*sin(t*5)', z: 1 });
els.push({ id: 'red8', type: 'shape', shape: 'line', points: RED8.slice(1), stroke: 'rgba(230,57,70,0.8)', strokeW: 4, visible: V3, z: 1 });
els.push({ id: 'vio8', type: 'shape', shape: 'line', points: VIO8.slice(2), stroke: 'rgba(138,43,226,0.7)', strokeW: 4, visible: V3, z: 1 });
PH.forEach((p, b) => {
  els.push(bead(`w8_${b}`, RED8, p, '#ffffff', 0, u8[1], V3));
  els.push(bead(`r8_${b}`, RED8, p, COLS[0][1], u8[1], 1, V3));
  els.push(bead(`v8_${b}`, VIO8, p, COLS[6][1], w8[2], 1, V3));
});
els.push({ id: 'back8', type: 'shape', shape: 'circle', x: B8[0] - 13, y: B8[1] - 13, w: 26, fill: 'rgba(255,255,255,0.95)', glow: true, visible: V3, opacity: `min(1,${flash(u8[2])})`, z: 3 });
els.push({ id: 'note8', type: 'label', text: 'Reflected inside', x: 680, y: 1045, size: 18, maxW: 150, bg: '#fff6d5', visible: V3, hidden: true, z: 9, anim: [{ prop: 'scale', from: 0, to: 1, dur: 0.5, delay: 2.4, ease: 'back' }] });
// Figure 10.7: the printed rainbow shimmers
els.push({ id: 'arc7', type: 'path', points: ARC7, stroke: 'rgba(255,255,255,0.4)', strokeW: 6, visible: V3, opacity: '0.45+0.35*sin(t*3)', hidden: true, z: 2 });
els.push({ id: 'spark7', type: 'particles', preset: 'sparkle', path: ARC7, color: '#fff6c2', rate: 14, speed: 0.6, visible: V3, hidden: true, z: 3 });
els.push({ id: 'note7', type: 'label', text: 'Drops act like prisms', x: 845, y: 668, size: 18, maxW: 160, bg: '#e2f5e3', visible: V3, hidden: true, z: 9, anim: [{ prop: 'scale', from: 0, to: 1, dur: 0.5, delay: 1, ease: 'back' }] });

const G5 = ['box5', 'dash5', 'note5', ...col5, ...cb5], G6 = ['box6', 'note6'], G8 = ['box8', 'note8'], G7 = ['arc7', 'spark7', 'note7'];
const ALL = [...G5, ...G6, ...G8, ...G7];
const only = (show) => ({ show, hide: ALL.filter((x) => !show.includes(x)) });

export const scene = {
  kind: 'simulation', title: 'Dispersion of white light by a glass prism', lang: 'en',
  vars: [{ id: 'sel', label: 'Figure', min: 1, max: 3, init: 1, step: 1 }],
  derived: [
    { id: 'pA', expr: 'mod(t*0.3, 1)' },
    { id: 'pB', expr: 'mod(t*0.3 + 0.5, 1)' },
  ],
  elements: els,
  steps: [
    { id: 's1', title: 'White light meets a prism', narration: 'A beam of white light enters a glass prism. Watch it travel along the printed ray. With no prism, it would go straight on, along the dotted line.', set: { sel: 1 }, ...only(['box5', 'dash5']) },
    { id: 's2', title: 'The spectrum', narration: 'In the glass the light splits into seven colours: violet, indigo, blue, green, yellow, orange and red. Red bends the least, violet the most. This band is the spectrum.', set: { sel: 1 }, ...only(G5.filter((x) => x !== 'dash5')) },
    { id: 's3', title: 'Recombination', narration: 'Newton placed a second identical prism upside down. The colours pass through it and come together again. A beam of white light comes out on the other side.', set: { sel: 2 }, ...only(G6) },
    { id: 's4', title: 'A raindrop', narration: 'Water droplets act like small prisms. Sunlight is refracted as it enters a drop, reflected inside, and refracted again as it comes out, split into colours.', set: { sel: 3 }, ...only(G8) },
    { id: 's5', title: 'A rainbow', narration: 'Tiny water droplets in the air all do this together, and different colours reach your eye. A rainbow is a natural spectrum in the sky.', set: { sel: 3 }, ...only([...G8, ...G7]) },
    { id: 's6', title: 'Your turn', narration: 'Now drag the slider to watch each figure again: the prism, the two prisms, and the raindrop.', set: { sel: 1 }, show: ALL.filter((x) => x !== 'dash5') },
  ],
  interactions: [{ type: 'slider', var: 'sel', label: 'Figure' }],
  audio: { narrator: { style: 'warm, clear teacher' } },
};
