// Page: the area of a circle. The printed circle is cut into 16 equal slices. The slices are cut-outs: they lift out
// of the circle, turn, and line up point down and point up in turn, into a shape that is almost a rectangle of height r
// and width π × r. Then a slider changes r, and slices drawn from r fold out of the circle and back again.
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'circle-area';
const S = SUBJECTS.maths;
const O = { x: 300, y: 580 }, R = 200;        // the printed circle: r = 5 cm
const CM = R / 5;                              // page units for one centimetre
const NS = 16, AL = (2 * Math.PI) / NS;        // 16 slices, the angle of one slice
const CH = 2 * R * Math.sin(AL / 2);           // the widest part of a slice (its chord)
const ROW = { cx: 500, top: 850 };             // where the slices line up
const BLUE = '#7fb0ee', ORANGE = '#f7b560';
const f1 = (v) => Number(v.toFixed(1));
// a slice with its point at (ax, ay), opening towards the angle `axis` (radians, anticlockwise from the right)
const slice = (ax, ay, axis, fill) => { const a0 = axis - AL / 2, a1 = axis + AL / 2; return `<path d="M${f1(ax)} ${f1(ay)} L${f1(ax + R * Math.cos(a0))} ${f1(ay - R * Math.sin(a0))} A${R} ${R} 0 0 0 ${f1(ax + R * Math.cos(a1))} ${f1(ay - R * Math.sin(a1))} Z" fill="${fill}" stroke="#333" stroke-width="1.6" stroke-linejoin="round"/>`; };
const slotX = (j) => ROW.cx + (j - 7.5) * (CH / 2);
const KEY = [{ x: 600, top: 402, fill: BLUE }, { x: 706, top: 402, fill: ORANGE }];
const RECT = { x0: ROW.cx - (Math.PI * R) / 2, x1: ROW.cx + (Math.PI * R) / 2 };
const BOX = { x: 540, y: 632, w: 390, h: 150 };
const arrowV = (x, y0, y1) => `<path d="M${x} ${y0 + 4} V${y1 - 4}" stroke="#333" stroke-width="1.6"/><path d="M${x} ${y0} l-5 11 h10 z M${x} ${y1} l-5 -11 h10 z" fill="#333"/>`;
const arrowH = (y, x0, x1) => `<path d="M${f1(x0 + 4)} ${y} H${f1(x1 - 4)}" stroke="#333" stroke-width="1.6"/><path d="M${f1(x0)} ${y} l11 -5 v10 z M${f1(x1)} ${y} l-11 -5 v10 z" fill="#333"/>`;

const figure = `
${Array.from({ length: NS }, (_, k) => slice(O.x, O.y, (k + 0.5) * AL, k % 2 ? ORANGE : BLUE)).join('')}
${KEY.map((k) => slice(k.x, k.top + R, Math.PI / 2, k.fill)).join('')}
${arrowV(536, KEY[0].top, KEY[0].top + R)}
${tag(0, 0, '<tspan font-style="italic" font-weight="700">r</tspan> = 5 cm', `text-anchor="middle" transform="translate(522 ${KEY[0].top + R / 2}) rotate(-90)"`)}
${['Two of the', '16 equal slices.', 'Each straight', 'edge is as long', 'as the radius <tspan font-style="italic" font-weight="700">r</tspan>.'].map((s, i) => tag(772, 452 + i * 27, s)).join('')}
<rect x="${BOX.x}" y="${BOX.y}" width="${BOX.w}" height="${BOX.h}" fill="${S.wash}" stroke="${S.ink}" stroke-width="1.6"/>
${tag(BOX.x + 18, BOX.y + 34, 'All the way round the circle = 2 × π × <tspan font-style="italic" font-weight="700">r</tspan>')}
${tag(BOX.x + 18, BOX.y + 70, 'Half of the way round = π × <tspan font-style="italic" font-weight="700">r</tspan>', 'font-weight="700"')}
<path d="M${BOX.x + 18} ${BOX.y + 90} H${BOX.x + BOX.w - 18}" stroke="${S.ink}" stroke-width="1"/>
${tag(BOX.x + 18, BOX.y + 124, 'π is a number: π ≈ 3.14')}
<rect x="${f1(RECT.x0)}" y="${ROW.top}" width="${f1(RECT.x1 - RECT.x0)}" height="${R}" fill="#f6f8fc" stroke="#6b7785" stroke-width="1.8" stroke-dasharray="10 7"/>
${tag(ROW.cx, ROW.top + R / 2 - 6, 'the 16 slices fit here, side by side', 'text-anchor="middle" font-size="20" style="fill:#7a8594"')}
${tag(ROW.cx, ROW.top + R / 2 + 24, 'one point down, the next point up', 'text-anchor="middle" font-size="20" style="fill:#7a8594"')}
${arrowV(140, ROW.top, ROW.top + R)}
${tag(0, 0, 'height = <tspan font-style="italic" font-weight="700">r</tspan> = 5 cm', `text-anchor="middle" transform="translate(124 ${ROW.top + R / 2}) rotate(-90)"`)}
${arrowH(ROW.top + R + 22, RECT.x0, RECT.x1)}
${tag(ROW.cx, ROW.top + R + 50, 'width = π × <tspan font-style="italic" font-weight="700">r</tspan> = 3.14 × 5 = 15.7 cm', 'text-anchor="middle"')}
${text(ROW.cx, ROW.top + R + 86, 'Area of the circle = <tspan font-style="italic">r</tspan> × π × <tspan font-style="italic">r</tspan> = 5 × 15.7 = 78.5 cm²', 23, 'text-anchor="middle" font-weight="700"')}
`;

export const head = {
  n: 15, subject: 'maths', chapter: 'Circles', title: 'The area of a circle',
  intro: 'Cut a circle into equal slices, like a pizza. Put the slices side by side, one point down and the next point up. They make a shape that is almost a rectangle. The area of that rectangle is the <b>area of the circle</b>.',
  caption: 'A circle of radius 5 cm, cut into 16 equal slices, and the place where the slices line up', captionY: 1172,
  think: 'A circle has a radius of 10 cm. How long is half of the way round it? What is its area? Use π ≈ 3.14.', thinkY: 1198, thinkH: 96,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const SW = CH + 6, SH = R + 6;          // the box of a cut-out slice (the slice, its edge and the trim)
const LX = 1.5, LY = 2.4;               // a cut-out floats a little up and left of its place; this puts it back
const near = (from, a, b) => (Math.abs(a - from) <= Math.abs(b - from) ? a : b);
const slices = Array.from({ length: NS }, (_, k) => {
  const phi = (k + 0.5) * AL;                                           // where the slice points in the circle
  const home = [O.x + (R / 2) * Math.cos(phi), O.y - (R / 2) * Math.sin(phi)], rot0 = 90 - (phi * 180) / Math.PI;
  const target = [slotX(k), ROW.top + R / 2], rot1 = k % 2 ? near(rot0, 180, -180) : near(rot0, 0, -360);
  const delay = 0.9 + k * 0.17, dur = 1.3;
  return { id: `sl${k}`, type: 'sprite', asset: k % 2 ? 'cutB' : 'cutA', x: f1(home[0] - SW / 2 + LX), y: f1(home[1] - SH / 2 + LY), w: f1(SW), h: SH, rot: f1(rot0), z: 30 + k, hidden: true,
    anim: [
      { prop: 'x', from: f1(home[0] - SW / 2 + LX), to: f1(target[0] - SW / 2 + LX), dur, delay, ease: 'inout' },
      { prop: 'y', from: f1(home[1] - SH / 2 + LY), to: f1(target[1] - SH / 2 + LY), dur, delay, ease: 'inout' },
      { prop: 'rot', from: f1(rot0), to: rot1, dur, delay, ease: 'inout' },
      { prop: 'scale', keys: [{ t: 0, v: 1 }, { t: 0.5, v: 1.18 }, { t: 1, v: 1 }], dur, delay },
    ] };
});
const ids = (list) => list.map((e) => e.id);
const disc = (r) => Array.from({ length: 48 }, (_, i) => [f1(O.x + r * Math.cos((i * Math.PI) / 24)), f1(O.y + r * Math.sin((i * Math.PI) / 24))]);
// the curved edges along the top (the 8 blue slices) and along the bottom (the 8 orange slices) of the row
const scallop = (odd) => Array.from({ length: 8 }, (_, i) => { const j = 2 * i + (odd ? 1 : 0); return [-2, -1, 0, 1, 2].map((m) => { const a = (odd ? -1 : 1) * (Math.PI / 2 - (m * AL) / 4); return [f1(slotX(j) + R * Math.cos(a)), f1((odd ? ROW.top : ROW.top + R) - R * Math.sin(a))]; }); }).flat();
// slices drawn from r: slice j folds out of the circle to its place in the row and back, a little after slice j - 1
const FOLD = (j) => `(smoothstep(${(0.06 + 0.012 * j).toFixed(3)}, ${(0.3 + 0.012 * j).toFixed(3)}, u) - smoothstep(0.84, 0.98, u))`;
const dyn = Array.from({ length: NS }, (_, j) => {
  const phi = (j + 0.5) * AL, odd = j % 2, goal = odd ? near(phi, (3 * Math.PI) / 2, -Math.PI / 2) : near(phi, Math.PI / 2, (5 * Math.PI) / 2), p = FOLD(j);
  const ax = `${O.x} + (${ROW.cx - O.x} + ${((j - 7.5) * Math.sin(AL / 2)).toFixed(4)}*rr)*${p}`;
  const ay = `${O.y} + (${ROW.top + R / 2 - O.y} ${odd ? '-' : '+'} rr/2)*${p}`;
  const ang = (m) => `${phi.toFixed(4)} + ${(goal - phi).toFixed(4)}*${p} + ${((m * AL) / 4).toFixed(4)}`;
  return { id: `dy${j}`, type: 'shape', shape: 'polygon', points: [[ax, ay], ...[-2, -1, 0, 1, 2].map((m) => [`${ax} + rr*cos(${ang(m)})`, `${ay} - rr*sin(${ang(m)})`])], fill: odd ? ORANGE : BLUE, stroke: '#333333', strokeW: 3.5, z: 50 + j, hidden: true };
});
const pop = (delay) => [{ prop: 'opacity', from: 0, to: 1, dur: 0.3, delay }, { prop: 'scale', from: 0.3, to: 1, dur: 0.5, delay, ease: 'back' }];
const live = ['patchA', 'patchB', 'rim', ...ids(dyn), 'dynH', 'dynW', 'liveR', 'liveW', 'liveA'];
const heightParts = ['rCircle', 'rRow', 'dotC', 'dotR', 'hCard'], widthParts = ['topEdge', 'botEdge', 'ringC', 'wCard', 'wRing'], areaParts = ['aCard', 'aRing', 'done'];

export const scene = {
  kind: 'simulation', title: 'The area of a circle', lang: 'en',
  vars: [{ id: 'r', label: 'Radius r', min: 2, max: 5, init: 5, step: 0.5, unit: 'cm' }],
  derived: [
    { id: 'rr', expr: `${CM}*r` },                                        // the radius in page units
    { id: 'wd', expr: '3.14*r', label: 'Width, π × r', unit: 'cm' },
    { id: 'ar', expr: '3.14*r*r', label: 'Area, π × r × r', unit: 'cm²' },
    { id: 'u', expr: 'mod(t, 9)/9' },                                     // the slices fold out and back every 9 seconds
    { id: 'p', expr: 'smoothstep(0.24, 0.48, u) - smoothstep(0.84, 0.98, u)' },
    { id: 'q', expr: '0.5 - 0.5*cos(t*2.2)' },                            // a dot that goes there and back along a length r
  ],
  assets: KEY.map((k, i) => ({ id: i ? 'cutB' : 'cutA', type: 'crop', box: [Math.round(k.x - CH / 2 - 9), k.top - 9, Math.round(k.x + CH / 2 + 9), k.top + R + 9], tight: true })),
  elements: [
    // the place in the circle that the slices leave
    { id: 'hole', type: 'shape', shape: 'polygon', points: disc(R - 2), fill: 'rgba(255,255,255,0.86)', opacity: 0, z: 10, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.25, delay: 0.55 }] },
    // the printed slices: cut-outs that lift out, turn and line up
    ...slices,
    { id: 'cutCard', type: 'label', text: '16 equal slices', x: 300, y: 816, size: 28, bg: '#fff9c4', z: 80, hidden: true },
    { id: 'done', type: 'particles', preset: 'sparkle', region: [170, 830, 830, 1060], rate: 22, color: '#ffb703', opacity: 0, z: 85, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.4, delay: 0.3 }] },
    // the height is r
    { id: 'rCircle', type: 'shape', shape: 'line', points: [[O.x, O.y], [O.x + R, O.y]], stroke: '#e63946', strokeW: 7, opacity: '0.7 + 0.3*sin(t*4)', z: 60, hidden: true },
    { id: 'rRow', type: 'shape', shape: 'line', points: [[140, ROW.top], [140, ROW.top + R]], stroke: '#e63946', strokeW: 7, opacity: '0.7 + 0.3*sin(t*4)', z: 60, hidden: true },
    { id: 'dotC', type: 'shape', shape: 'circle', x: `${O.x} + ${R}*q - 11`, y: O.y - 11, w: 22, fill: '#e63946', z: 62, hidden: true },
    { id: 'dotR', type: 'shape', shape: 'circle', x: 140 - 11, y: `${ROW.top} + ${R}*q - 11`, w: 22, fill: '#e63946', z: 62, hidden: true },
    { id: 'hCard', type: 'label', text: 'height = r', x: 300, y: 814, size: 28, weight: 'bold', bg: '#ffe1e1', z: 81, hidden: true, anim: pop(0.2) },
    // the width is half of the way round
    { id: 'topEdge', type: 'shape', shape: 'line', points: scallop(false), stroke: '#1d4fa8', strokeW: 8, opacity: '0.55 + 0.45*sin(t*3)', z: 64, hidden: true },
    { id: 'botEdge', type: 'shape', shape: 'line', points: scallop(true), stroke: '#c46a00', strokeW: 8, opacity: '0.55 - 0.45*sin(t*3)', z: 64, hidden: true },
    { id: 'ringC', type: 'shape', shape: 'circle', x: O.x - R, y: O.y - R, w: R * 2, stroke: '#7b2cbf', strokeW: 7, opacity: '0.5 + 0.4*sin(t*3)', glow: true, z: 12, hidden: true },
    { id: 'wCard', type: 'label', text: '8 curved edges: half of the way round', x: 560, y: 816, size: 26, bg: '#dbe7f7', z: 81, hidden: true, anim: pop(0.2) },
    { id: 'wRing', type: 'shape', shape: 'rect', x: 310, y: ROW.top + R + 30, w: 380, h: 30, stroke: '#e63946', strokeW: 5, opacity: '0.6 + 0.4*sin(t*4)', z: 66, hidden: true },
    // the area
    { id: 'aCard', type: 'label', text: 'area = r × π × r = π r²', x: 500, y: 816, size: 30, weight: 'bold', bg: '#e2f5e3', z: 82, hidden: true, anim: pop(0.2) },
    { id: 'aRing', type: 'shape', shape: 'rect', x: 196, y: ROW.top + R + 62, w: 608, h: 34, stroke: '#2a9d4b', strokeW: 5, opacity: '0.6 + 0.4*sin(t*4)', z: 66, hidden: true },
    // another radius: paper over the print, then the circle and its slices drawn from r
    { id: 'patchA', type: 'shape', shape: 'polygon', points: [[92, 372], [508, 372], [508, 788], [92, 788]], fill: 'rgba(255,255,255,0.9)', z: 40, hidden: true },
    { id: 'patchB', type: 'shape', shape: 'polygon', points: [[100, 838], [900, 838], [900, 1150], [100, 1150]], fill: 'rgba(255,255,255,0.96)', z: 40, hidden: true },
    { id: 'rim', type: 'shape', shape: 'circle', x: `${O.x} - rr`, y: `${O.y} - rr`, w: '2*rr', stroke: '#27508f', strokeW: 4, opacity: '0.25 + 0.75*p', z: 44, hidden: true },
    ...dyn,
    { id: 'dynH', type: 'shape', shape: 'line', points: [[`${ROW.cx} - ${(4.25 * 2 * Math.sin(AL / 2)).toFixed(4)}*rr - 22`, `${ROW.top + R / 2} - rr/2`], [`${ROW.cx} - ${(4.25 * 2 * Math.sin(AL / 2)).toFixed(4)}*rr - 22`, `${ROW.top + R / 2} + rr/2`]], stroke: '#e63946', strokeW: 6, opacity: 'p', z: 70, hidden: true },
    { id: 'dynW', type: 'shape', shape: 'line', points: [[`${ROW.cx} - 1.5708*rr`, `${ROW.top + R / 2} + rr/2 + 20`], [`${ROW.cx} + 1.5708*rr`, `${ROW.top + R / 2} + rr/2 + 20`]], stroke: '#1d4fa8', strokeW: 6, opacity: 'p', z: 70, hidden: true },
    { id: 'liveR', type: 'label', text: 'r = {r:0.1} cm', x: 300, y: 816, size: 28, weight: 'bold', bg: '#ffe1e1', z: 86, hidden: true },
    { id: 'liveW', type: 'label', text: 'width = π × r = {wd:0.01} cm', x: 330, y: 1108, size: 26, bg: '#dbe7f7', z: 86, hidden: true },
    { id: 'liveA', type: 'label', text: 'area = {ar:0.01} cm²', x: 730, y: 1108, size: 26, weight: 'bold', bg: '#e2f5e3', z: 86, hidden: true },
    // the two slices of the key stay in their places (so the page's own copies stay in view under them)
    ...KEY.map((k, i) => ({ id: i ? 'keyB' : 'keyA', type: 'sprite', asset: i ? 'cutB' : 'cutA', x: f1(k.x - SW / 2 + LX), y: f1(k.top + R / 2 - SH / 2 + LY), w: f1(SW), h: SH, z: 95, anim: [{ prop: 'scale', from: 1, to: 1.04, dur: 1.1, delay: i * 0.55, loop: 'pingpong' }] })),
  ],
  steps: [
    { id: 's1', title: 'Cut the circle into slices', narration: 'This circle is cut into sixteen equal slices, like a pizza. Watch the slices lift out and line up, one point down and the next point up.',
      set: { r: 5 }, show: ['hole', ...ids(slices), 'cutCard'], hide: [...live, ...heightParts, ...widthParts, ...areaParts] },
    { id: 's2', title: 'Almost a rectangle', narration: 'Together the slices make a shape that is almost a rectangle. Its height is one straight edge of a slice. That is the radius of the circle, r.',
      show: heightParts, hide: ['cutCard'] },
    { id: 's3', title: 'Half of the way round', narration: 'Eight curved edges lie along the top, and eight along the bottom. So the width of the shape is half of the way round the circle. That is pi times r.',
      show: widthParts, hide: heightParts },
    { id: 's4', title: 'The area', narration: 'The area of a rectangle is its height times its width. Here that is r times pi times r. So the area of a circle is pi times r squared. For r equal to 5 centimetres, it is 78.5 square centimetres.',
      show: areaParts, hide: widthParts },
    { id: 's5', title: 'A smaller circle', narration: 'Now the radius is 3 centimetres. The slices make the same shape, but it is smaller. Its area is 3.14 times 3 times 3. That is 28.26 square centimetres.',
      set: { r: 3 }, show: live, hide: ['hole', ...ids(slices), ...areaParts] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to change the radius. Watch the width and the area change. When the radius is twice as long, the area is four times as large.',
      set: { r: 4 } },
  ],
  interactions: [{ type: 'slider', var: 'r', label: 'Radius r' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s4', name: 'ding' }] },
};
