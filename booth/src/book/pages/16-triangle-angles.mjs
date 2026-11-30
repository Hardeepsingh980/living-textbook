// Page: the angles of a triangle add up to 180°. The three printed corners are cut-outs: two slide down to a point on
// the printed straight line and the top one turns half round and drops between them. They fill the half turn exactly.
// Then a slider moves the top corner: the triangle, its three angles (atan2) and the half turn are drawn again from it.
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'triangle-angles';
const S = SUBJECTS.maths;
const rad = (d) => (d * Math.PI) / 180, f1 = (v) => Number(v.toFixed(1));
const B = { x: 150, y: 760 }, L = 505, C = { x: B.x + L, y: B.y };          // the base
const HT = L / (1 / Math.tan(rad(60)) + 1);                                   // the height that makes b = 60° and c = 45°
const A = { x: B.x + HT / Math.tan(rad(60)), y: B.y - HT };                   // the top corner: a = 75°
const RHO = 90;                                                               // radius of a coloured corner
const M = { x: 402, y: 1080 };                                                // the point on the straight line
const COL = { a: '#f39a8f', b: '#7fb0ee', c: '#8fd39a' }, SOFT = { a: '#fde0dc', b: '#dbe7f7', c: '#dff3e4' };
// a corner: its point (vx, vy), from angle d0 to d1 (degrees, anticlockwise from the right)
const wedgePath = (vx, vy, d0, d1) => `M${f1(vx)} ${f1(vy)} L${f1(vx + RHO * Math.cos(rad(d0)))} ${f1(vy - RHO * Math.sin(rad(d0)))} A${RHO} ${RHO} 0 0 0 ${f1(vx + RHO * Math.cos(rad(d1)))} ${f1(vy - RHO * Math.sin(rad(d1)))} Z`;
const wedgeBox = (d0, d1) => { let x0 = 0, x1 = 0, y0 = 0, y1 = 0; for (let d = d0; d <= d1 + 1e-9; d += 0.25) { const x = RHO * Math.cos(rad(d)), y = -RHO * Math.sin(rad(d)); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 }; };
const CORNERS = [
  { k: 'b', v: B, d0: 0, d1: 60, deg: 60 },
  { k: 'c', v: C, d0: 135, d1: 180, deg: 45 },
  { k: 'a', v: A, d0: 240, d1: 315, deg: 75 },
].map((c) => ({ ...c, box: wedgeBox(c.d0, c.d1) }));
const KEYX = 752, KEYROW = 112, KEYTOP = 420;
// the key: the same three corners, each alone on clear paper (the cut-outs are copied from these)
const KEYS = Object.fromEntries(['a', 'b', 'c'].map((k, i) => { const c = CORNERS.find((q) => q.k === k); return [k, { x: KEYX + 10 - c.box.x0, y: KEYTOP + i * KEYROW + KEYROW / 2 - c.box.cy }]; }));
const corner = (c, v) => { const mid = rad((c.d0 + c.d1) / 2); return `<path d="${wedgePath(v.x, v.y, c.d0, c.d1)}" fill="${COL[c.k]}" stroke="#333" stroke-width="1.6" stroke-linejoin="round"/>${tag(f1(v.x + 0.62 * RHO * Math.cos(mid)), f1(v.y - 0.62 * RHO * Math.sin(mid) + 8), c.k, 'text-anchor="middle" font-size="24" font-style="italic" font-weight="700"')}`; };
const SUM = { x: 612, y: 934, w: 318, h: 152 };

const figure = `
<polygon points="${f1(A.x)},${f1(A.y)} ${B.x},${B.y} ${C.x},${C.y}" fill="#fff6d6" stroke="#2b2b2b" stroke-width="2.6" stroke-linejoin="round"/>
${CORNERS.map((c) => corner(c, c.v)).join('')}
<polygon points="${f1(A.x)},${f1(A.y)} ${B.x},${B.y} ${C.x},${C.y}" fill="none" stroke="#2b2b2b" stroke-width="2.6" stroke-linejoin="round"/>
${tag(f1(A.x), f1(A.y - 16), 'A', 'text-anchor="middle" font-size="22" font-weight="700"')}${tag(B.x - 14, B.y + 8, 'B', 'text-anchor="end" font-size="22" font-weight="700"')}${tag(C.x + 14, C.y + 8, 'C', 'font-size="22" font-weight="700"')}

<rect x="${KEYX - 8}" y="${KEYTOP - 36}" width="${930 - KEYX + 8}" height="${KEYROW * 3 + 44}" fill="#fff" stroke="${S.ink}" stroke-width="1.6"/>
${tag(KEYX + 6, KEYTOP - 12, 'THE THREE ANGLES', `font-weight="700" letter-spacing="0.6" style="fill:${S.ink};font-size:15px"`)}
${['a', 'b', 'c'].map((k, i) => { const c = CORNERS.find((q) => q.k === k); return `${i ? `<path d="M${KEYX - 8} ${KEYTOP + i * KEYROW} H930" stroke="${S.ink}" stroke-width="0.8"/>` : `<path d="M${KEYX - 8} ${KEYTOP} H930" stroke="${S.ink}" stroke-width="0.8"/>`}${corner(c, KEYS[k])}${tag(KEYX + 132, KEYTOP + i * KEYROW + KEYROW / 2 + 8, `${c.deg}°`, 'font-size="24" font-weight="700"')}`; }).join('')}

<path d="M${M.x - 100} ${M.y} A100 100 0 0 1 ${M.x + 100} ${M.y}" fill="none" stroke="#8f99a8" stroke-width="1.4"/>
<g stroke="#2b2b2b" stroke-width="1.4">${Array.from({ length: 19 }, (_, i) => { const a = rad(i * 10), r1 = i % 3 === 0 ? 116 : 109; return `<path d="M${f1(M.x + 100 * Math.cos(a))} ${f1(M.y - 100 * Math.sin(a))} L${f1(M.x + r1 * Math.cos(a))} ${f1(M.y - r1 * Math.sin(a))}"/>`; }).join('')}</g>
${[0, 30, 60, 90, 120, 150, 180].map((d) => tag(f1(M.x + 136 * Math.cos(rad(d))), f1(M.y - 133 * Math.sin(rad(d)) + (d === 0 || d === 180 ? -4 : 5)), `${d}°`, `text-anchor="middle" font-size="${d % 90 === 0 ? 17 : 14}" ${d % 90 === 0 ? 'font-weight="700"' : 'style="fill:#555"'}`)).join('')}
<path d="M${M.x - 176} ${M.y} H${M.x + 176}" stroke="#2b2b2b" stroke-width="2.8" stroke-linecap="round"/>
<circle cx="${M.x}" cy="${M.y}" r="5" fill="#2b2b2b"/>
${tag(M.x, M.y + 30, 'a straight line: a half turn is 180°', 'text-anchor="middle" font-size="18"')}
${['Put the three', 'corners here,', 'point to point.'].map((s, i) => tag(74, 990 + i * 25, s, 'font-size="18"')).join('')}
<path d="M208 1047 q17 11 32 15 l-10 -9 m10 9 l-13 4" fill="none" stroke="#333" stroke-width="1.6"/>
<rect x="${SUM.x}" y="${SUM.y}" width="${SUM.w}" height="${SUM.h}" fill="${S.wash}" stroke="${S.ink}" stroke-width="1.6"/>
${tag(SUM.x + 18, SUM.y + 30, 'THE SUM OF THE ANGLES', `font-weight="700" font-size="15" letter-spacing="1.2" style="fill:${S.ink}"`)}
${text(SUM.x + SUM.w / 2, SUM.y + 72, '<tspan font-style="italic">a</tspan> + <tspan font-style="italic">b</tspan> + <tspan font-style="italic">c</tspan> = 180°', 30, 'text-anchor="middle" font-weight="700"')}
${text(SUM.x + SUM.w / 2, SUM.y + 114, '75° + 60° + 45° = 180°', 24, 'text-anchor="middle"')}
${tag(SUM.x + SUM.w / 2, SUM.y + 140, 'This is true for every triangle.', 'text-anchor="middle" font-size="16"')}
`;

export const head = {
  n: 16, subject: 'maths', chapter: 'Triangles', title: 'The angles of a triangle',
  intro: 'A triangle has three corners, and at each corner there is an <b>angle</b>. Cut off the three corners and put them together, point to point, on a straight line. They fit exactly. The three angles of a triangle add up to <b>180°</b>, a half turn.',
  caption: 'A triangle with angles of 75°, 60° and 45°, and a straight line where its three corners fit', captionY: 1152,
  think: 'Two angles of a triangle are 90° and 35°. How large is the third angle?', thinkY: 1178, thinkH: 92,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const LX = 1.5, LY = 2.4;                 // a cut-out floats a little up and left of its place; this puts it back
const U = L / 100;                        // the slider counts the base as 100: page units for 1
const TOP0 = 36.6;                        // where the printed top corner is, on that scale
const piece = (c, order) => {
  const w = c.box.w + 6, h = c.box.h + 6, flip = c.k === 'a';
  const home = [c.v.x + c.box.cx, c.v.y + c.box.cy], target = flip ? [M.x - c.box.cx, M.y - c.box.cy] : [M.x + c.box.cx, M.y + c.box.cy];
  const delay = 1.0 + order * 1.25, dur = 1.25;
  return { id: `cut_${c.k}`, type: 'sprite', asset: `key_${c.k}`, x: f1(home[0] - w / 2 + LX), y: f1(home[1] - h / 2 + LY), w: f1(w), h: f1(h), z: 30 + order, hidden: true,
    anim: [
      { prop: 'x', from: f1(home[0] - w / 2 + LX), to: f1(target[0] - w / 2 + LX), dur, delay, ease: 'inout' },
      { prop: 'y', from: f1(home[1] - h / 2 + LY), to: f1(target[1] - h / 2 + LY), dur, delay, ease: 'inout' },
      { prop: 'rot', from: 0, to: flip ? 180 : 0, dur, delay, ease: 'inout' },
      { prop: 'scale', keys: [{ t: 0, v: 1 }, { t: 0.5, v: 1.25 }, { t: 1, v: 1 }], dur, delay },
    ] };
};
const pieces = CORNERS.map((c, i) => piece(c, i));
const holes = CORNERS.map((c) => ({ id: `hole_${c.k}`, type: 'shape', shape: 'polygon', points: [[f1(c.v.x), f1(c.v.y)], ...Array.from({ length: 13 }, (_, i) => { const a = rad(c.d0 + ((c.d1 - c.d0) * i) / 12); return [f1(c.v.x + (RHO + 1.5) * Math.cos(a)), f1(c.v.y - (RHO + 1.5) * Math.sin(a))]; })], fill: '#fff6d6', opacity: 0, z: 10, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.25, delay: 0.55 }] }));
const halo = (c, i) => ({ id: `halo_${c.k}`, type: 'shape', shape: 'circle', x: `${f1(c.v.x)} - (${RHO + 8} + 8*sin(t*3 + ${i * 2}))`, y: `${f1(c.v.y)} - (${RHO + 8} + 8*sin(t*3 + ${i * 2}))`, w: `${2 * RHO + 16} + 16*sin(t*3 + ${i * 2})`, stroke: COL[c.k], strokeW: 6, opacity: 0.7, glow: true, z: 5, hidden: true });
// a corner drawn from the sliders: its point (vx, vy), from angle a0 to a1 (expressions, radians), radius r
const wedge = (name, vx, vy, a0, a1, r, fill, z, n = 12) => ({ id: name, type: 'shape', shape: 'polygon', points: [[vx, vy], ...Array.from({ length: n + 1 }, (_, i) => [`${vx} + ${r}*cos(${a0} + (${a1} - (${a0}))*${(i / n).toFixed(4)})`, `${vy} - ${r}*sin(${a0} + (${a1} - (${a0}))*${(i / n).toFixed(4)})`])], fill, stroke: '#333333', strokeW: 3.5, z, hidden: true });
const rim = (name, a0, a1, col, ph) => ({ id: name, type: 'shape', shape: 'line', points: Array.from({ length: 11 }, (_, i) => [`${M.x} + 100*cos(${a0} + (${a1} - (${a0}))*${i / 10})`, `${M.y} - 100*sin(${a0} + (${a1} - (${a0}))*${i / 10})`]), stroke: col, strokeW: 9, opacity: `0.55 + 0.45*sin(t*3 - ${ph})`, z: 60, hidden: true });
const pop = (delay) => [{ prop: 'opacity', from: 0, to: 1, dur: 0.3, delay }, { prop: 'scale', from: 0.3, to: 1, dur: 0.5, delay, ease: 'back' }];
const ids = (list) => list.map((e) => e.id);
const AY = f1(A.y);
const live = [
  { id: 'patch', type: 'shape', shape: 'polygon', points: [[72, 394], [738, 394], [738, 772], [72, 772]], fill: 'rgba(255,255,255,0.93)', z: 40, hidden: true },
  { id: 'tri', type: 'shape', shape: 'polygon', points: [['ax', AY], [B.x, B.y], [C.x, C.y]], fill: 'rgba(255,240,190,0.9)', stroke: '#2b2b2b', strokeW: 5, z: 42, hidden: true },
  wedge('wB', B.x, B.y, '0', 'be', RHO, COL.b, 44), wedge('wC', C.x, C.y, '(pi - ga)', 'pi', RHO, COL.c, 44), wedge('wA', 'ax', AY, '(pi + be)', '(2*pi - ga)', RHO, COL.a, 44),
  wedge('fB', M.x, M.y, '0', 'be', RHO, COL.b, 46), wedge('fA', M.x, M.y, 'be', '(be + al)', RHO, COL.a, 46), wedge('fC', M.x, M.y, '(pi - ga)', 'pi', RHO, COL.c, 46),
  { id: 'grip', type: 'shape', shape: 'circle', x: 'ax - (20 + 5*sin(t*5))', y: `${AY} - (20 + 5*sin(t*5))`, w: '40 + 10*sin(t*5)', stroke: '#e63946', strokeW: 5, z: 64, hidden: true },
  { id: 'gripDot', type: 'shape', shape: 'circle', x: 'ax - 9', y: AY - 9, w: 18, fill: '#e63946', z: 65, hidden: true },
  { id: 'labA', type: 'label', text: 'a = {adeg:0.1}°', x: 'ax', y: AY - 52, size: 26, weight: 'bold', bg: SOFT.a, z: 80, hidden: true },
  { id: 'labB', type: 'label', text: 'b = {bdeg:0.1}°', x: B.x + 50, y: B.y + 44, size: 26, weight: 'bold', bg: SOFT.b, z: 80, hidden: true },
  { id: 'labC', type: 'label', text: 'c = {cdeg:0.1}°', x: C.x - 50, y: C.y + 44, size: 26, weight: 'bold', bg: SOFT.c, z: 80, hidden: true },
  { id: 'liveSum', type: 'label', text: '{cdeg:0.1}° + {adeg:0.1}° + {bdeg:0.1}° = 180°', x: M.x, y: 880, size: 28, weight: 'bold', bg: '#fff9c4', z: 82, hidden: true },
];
const arrows = [
  { id: 'goLeft', type: 'shape', shape: 'arrow', points: [['ax - 30', AY], ['ax - 74 - 8*sin(t*4)', AY]], stroke: '#e63946', strokeW: 6, z: 64, hidden: true },
  { id: 'goRight', type: 'shape', shape: 'arrow', points: [['ax + 30', AY], ['ax + 74 + 8*sin(t*4)', AY]], stroke: '#e63946', strokeW: 6, z: 64, hidden: true },
];
const why = [
  { id: 'level', type: 'shape', shape: 'line', points: [['ax - 190', AY], ['ax + 190', AY]], stroke: '#e63946', strokeW: 5, z: 43, hidden: true },
  wedge('altB', 'ax', AY, 'pi', '(pi + be)', 66, COL.b, 45), wedge('altC', 'ax', AY, '(2*pi - ga)', '(2*pi)', 66, COL.c, 45),
  { id: 'whyCard', type: 'label', text: 'the same half turn, up here', x: 545, y: 410, size: 22, bg: '#ffe1e1', z: 82, hidden: true, anim: pop(0.3) },
];
const rims = [rim('rimB', '0', 'be', '#1d4fa8', 0), rim('rimA', 'be', '(be + al)', '#c2372b', 1.2), rim('rimC', '(pi - ga)', 'pi', '#1f7a3d', 2.4)];
const addCards = [
  { id: 'addC', type: 'label', text: '45°', x: 196, y: 852, size: 30, weight: 'bold', bg: SOFT.c, opacity: 0, z: 81, hidden: true, anim: pop(0.3) },
  { id: 'addA', type: 'label', text: '+ 75°', x: 318, y: 852, size: 30, weight: 'bold', bg: SOFT.a, opacity: 0, z: 81, hidden: true, anim: pop(1.3) },
  { id: 'addB', type: 'label', text: '+ 60°', x: 458, y: 852, size: 30, weight: 'bold', bg: SOFT.b, opacity: 0, z: 81, hidden: true, anim: pop(2.3) },
  { id: 'addSum', type: 'label', text: '= 180°', x: 604, y: 852, size: 30, weight: 'bold', bg: '#fff9c4', opacity: 0, z: 81, hidden: true, anim: pop(3.3) },
];
const halfTurn = [
  { id: 'arc', type: 'shape', shape: 'line', points: Array.from({ length: 25 }, (_, i) => [f1(M.x + 100 * Math.cos(rad(i * 7.5))), f1(M.y - 100 * Math.sin(rad(i * 7.5)))]), stroke: '#7b2cbf', strokeW: 8, opacity: '0.5 + 0.4*sin(t*3)', glow: true, z: 58, hidden: true },
  { id: 'sweepLine', type: 'shape', shape: 'line', points: [[M.x, M.y], [`${M.x} + 118*cos(sw)`, `${M.y} - 118*sin(sw)`]], stroke: '#7b2cbf', strokeW: 4, z: 59, hidden: true },
  { id: 'sweepDot', type: 'shape', shape: 'circle', x: `${M.x} + 118*cos(sw) - 10`, y: `${M.y} - 118*sin(sw) - 10`, w: 20, fill: '#7b2cbf', z: 61, hidden: true },
  { id: 'halfCard', type: 'label', text: 'a half turn: 180°', x: M.x, y: 880, size: 28, bg: '#ecdcfa', z: 82, hidden: true, anim: pop(0.2) },
  { id: 'fits', type: 'particles', preset: 'sparkle', region: [M.x - 130, M.y - 130, M.x + 130, M.y + 10], rate: 18, color: '#ffb703', z: 85, hidden: true },
];

export const scene = {
  kind: 'simulation', title: 'The angles of a triangle', lang: 'en',
  vars: [{ id: 'top', label: 'Move the top corner', min: -12, max: 112, init: TOP0, step: 0.1 }],
  derived: [
    { id: 'ax', expr: `${B.x} + ${U}*top` },                                                // the top corner, in page units
    { id: 'be', expr: `atan2(${HT.toFixed(3)}, ax - ${B.x})` },                               // angle b, in radians
    { id: 'ga', expr: `atan2(${HT.toFixed(3)}, ${C.x} - ax)` },                               // angle c
    { id: 'al', expr: `atan2(ax - ${B.x}, ${HT.toFixed(3)}) + atan2(${C.x} - ax, ${HT.toFixed(3)})` },   // angle a: the two parts on each side of the upright line
    { id: 'bdeg', expr: 'round(deg(be)*10)/10', label: 'Angle b', unit: '°' },
    { id: 'cdeg', expr: 'round(deg(ga)*10)/10', label: 'Angle c', unit: '°' },
    { id: 'adeg', expr: '180 - bdeg - cdeg', label: 'Angle a', unit: '°' },
    { id: 'sw', expr: 'pi*(0.5 - 0.5*cos(t*1.3))' },                                          // a hand that sweeps the half turn, there and back
    { id: 'swdeg', expr: 'deg(sw)' },
  ],
  assets: CORNERS.map((c) => ({ id: `key_${c.k}`, type: 'crop', box: [Math.round(KEYS[c.k].x + c.box.x0 - 9), Math.round(KEYS[c.k].y + c.box.y0 - 9), Math.round(KEYS[c.k].x + c.box.x1 + 9), Math.round(KEYS[c.k].y + c.box.y1 + 9)], tight: true })),
  elements: [
    ...CORNERS.map(halo), ...holes, ...pieces,
    { id: 'cutCard', type: 'label', text: 'three corners', x: M.x, y: 852, size: 28, bg: '#fff9c4', z: 81, hidden: true },
    ...halfTurn, ...rims, ...addCards, ...live, ...arrows, ...why,
    // the three corners of the key stay in their places (so the page's own copies stay in view under them)
    ...CORNERS.map((c, i) => { const w = c.box.w + 6, h = c.box.h + 6; return { id: `keep_${c.k}`, type: 'sprite', asset: `key_${c.k}`, x: f1(KEYS[c.k].x + c.box.cx - w / 2 + LX), y: f1(KEYS[c.k].y + c.box.cy - h / 2 + LY), w: f1(w), h: f1(h), z: 95, anim: [{ prop: 'scale', from: 1, to: 1.06, dur: 1, delay: i * 0.33, loop: 'pingpong' }] }; }),
  ],
  steps: [
    { id: 's1', title: 'Three corners', narration: 'This triangle has three corners. Watch the coloured corners lift off the triangle. Two of them slide down to the point on the straight line. The top one turns half round and drops between them.',
      set: { top: TOP0 }, show: [...ids(CORNERS.map(halo)), ...ids(holes), ...ids(pieces), 'cutCard'], hide: [...ids(halfTurn), ...ids(rims), ...ids(addCards), ...ids(live), ...ids(arrows), ...ids(why)] },
    { id: 's2', title: 'A half turn', narration: 'The three corners fit together exactly. There is no gap, and no corner lies on another. Together they fill one side of the straight line. That is a half turn.',
      show: ids(halfTurn), hide: ['cutCard', ...ids(CORNERS.map(halo))] },
    { id: 's3', title: 'Add the angles', narration: 'A half turn is 180 degrees. So add the three angles. 45 degrees plus 75 degrees plus 60 degrees makes 180 degrees.',
      show: [...ids(rims), ...ids(addCards)], hide: ['halfCard', 'sweepLine', 'sweepDot', 'arc'] },
    { id: 's4', title: 'Move the top corner', narration: 'Is this true for another triangle? The top corner now moves to the right. Angle b is smaller and angle c is larger. But the three corners still fill the half turn exactly.',
      set: { top: 70 }, show: [...ids(live), ...ids(arrows)], hide: [...ids(holes), ...ids(pieces), ...ids(addCards), 'fits'] },
    { id: 's5', title: 'Why it is always true', narration: 'Here is the reason. The red line through the top corner is level with the base. So angle b appears again on its left, and angle c on its right. With angle a they make a half turn.',
      set: { top: 22 }, show: ids(why), hide: ids(arrows) },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to move the top corner. Here angle b is a right angle, 90 degrees. The three angles change, but their sum is always 180 degrees.',
      set: { top: 0 }, show: ids(arrows), hide: ['whyCard'] },
  ],
  interactions: [{ type: 'slider', var: 'top', label: 'Move the top corner' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s3', name: 'ding' }] },
};
