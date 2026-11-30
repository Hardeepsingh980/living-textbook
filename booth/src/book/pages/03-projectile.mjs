// Page: projectile motion. The printed ball is cut out of the page and flies along its parabola in real time, again
// and again. Its two velocity arrows travel with it (the sideways one never changes, the upward one shrinks, turns
// over and grows), dots mark equal steps of time, and sliders set the angle and the speed. g = 10 m/s^2.
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'projectile';
const INK = SUBJECTS.physics.ink, WASH = SUBJECTS.physics.wash;
const O = { x: 150, y: 1040 };      // the centre of the ball when it is thrown, and when it lands
const S = 16;                       // page units for one metre
const G = 10, U0 = 20;              // g in m/s^2; the speed of the printed throws in m/s
const BALL = 17, GRASS = O.y + 20;  // the ball's radius; the top of the grass
const AX = 108;                     // the height scale
const T = { x: 352, y: 404, c0: 242, c: 112, row: 36 };
const f1 = (v) => Number(v.toFixed(1));
const rad = (d) => (d * Math.PI) / 180;
const range = (deg, u = U0) => (u * u * Math.sin(2 * rad(deg))) / G, top = (deg, u = U0) => (u * Math.sin(rad(deg))) ** 2 / (2 * G), air = (deg, u = U0) => (2 * u * Math.sin(rad(deg))) / G;
const COL = { 30: '#1f8a70', 45: '#d9730d', 60: '#6a4fc4' };
const BLUE = '#1d6fd6', RED = '#e63946';

const curve = (deg) => { const R = range(deg), c = Math.cos(rad(deg)), tn = Math.tan(rad(deg)); const pts = [];
  for (let j = 0; j <= 60; j++) { const X = (R * j) / 60, h = X * tn - (G * X * X) / (2 * U0 * U0 * c * c); const x = O.x + S * X, y = O.y - S * h; if (Math.hypot(x - O.x, y - O.y) > 36) pts.push(`${f1(x)} ${f1(y)}`); }
  return `<path d="M${pts.join(' L')}" fill="none" stroke="${COL[deg]}" stroke-width="2.6" stroke-dasharray="${deg === 45 ? 'none' : '9 6'}"/>`; };
const peak = (deg) => ({ x: O.x + (S * range(deg)) / 2, y: O.y - S * top(deg) });

const figure = `
<!-- the two parts of the velocity -->
<path d="M90 530 H224" stroke="${BLUE}" stroke-width="4"/><path d="M238 530 l-18 -9 v18 z" fill="${BLUE}"/>
<path d="M238 516 V452" stroke="${RED}" stroke-width="4" stroke-dasharray="8 5"/><path d="M238 436 l-9 18 h18 z" fill="${RED}"/>
<path d="M90 530 L226 444" stroke="#222" stroke-width="4"/><path d="M238 436 l-20 2 l10 16 z" fill="#222"/>
<path d="M142 530 A52 52 0 0 0 134 502" fill="none" stroke="#222" stroke-width="1.6"/>
${text(150, 521, 'θ', 19, 'font-style="italic"')}${text(136, 468, 'u', 24, 'font-style="italic" font-weight="700"')}
${tag(158, 553, 'u cos θ', 'text-anchor="middle" font-size="17" fill="' + BLUE + '" font-weight="700"')}${tag(250, 490, 'u sin θ', 'font-size="17" fill="' + RED + '" font-weight="700"')}
${tag(70, 392, 'The two parts of u', 'font-size="18" font-weight="700"')}
<!-- the table -->
${tag(T.x, 392, 'A ball thrown at u = 20 m/s', 'font-size="18" font-weight="700"')}
<rect x="${T.x}" y="${T.y}" width="${T.c0 + 3 * T.c}" height="${4 * T.row}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
<rect x="${T.x}" y="${T.y}" width="${T.c0}" height="${4 * T.row}" fill="${WASH}" stroke="${INK}" stroke-width="1.5"/>
<path d="${[1, 2, 3].map((r) => `M${T.x} ${T.y + r * T.row} h${T.c0 + 3 * T.c}`).join(' ')} ${[1, 2].map((i) => `M${T.x + T.c0 + i * T.c} ${T.y} v${4 * T.row}`).join(' ')}" stroke="${INK}" stroke-width="1.2"/>
${['Angle of throw θ', 'Range R (m)', 'Greatest height H (m)', 'Time in the air T (s)'].map((s, r) => tag(T.x + 12, T.y + 25 + r * T.row, s, 'font-weight="700" font-size="17"')).join('')}
${[30, 45, 60].map((d, i) => [`${d}°`, range(d).toFixed(1), top(d).toFixed(1), air(d).toFixed(1)].map((s, r) => tag(T.x + T.c0 + (i + 0.5) * T.c, T.y + 25 + r * T.row, s, `text-anchor="middle" font-size="18" ${r === 0 ? `font-weight="700" fill="${COL[d]}"` : ''}`)).join('')).join('')}
<!-- the formulas -->
<rect x="70" y="562" width="860" height="46" fill="${WASH}" stroke="${INK}" stroke-width="1.5"/>
${text(92, 593, '<tspan font-style="italic">g</tspan> = 10 m/s²', 21, 'font-weight="700"')}
${text(292, 593, '<tspan font-style="italic">R</tspan> = <tspan font-style="italic">u</tspan>² sin 2<tspan font-style="italic">θ</tspan> ÷ <tspan font-style="italic">g</tspan>', 21)}
${text(520, 593, '<tspan font-style="italic">H</tspan> = <tspan font-style="italic">u</tspan>² sin² <tspan font-style="italic">θ</tspan> ÷ 2<tspan font-style="italic">g</tspan>', 21)}
${text(752, 593, '<tspan font-style="italic">T</tspan> = 2<tspan font-style="italic">u</tspan> sin <tspan font-style="italic">θ</tspan> ÷ <tspan font-style="italic">g</tspan>', 21)}
<!-- the sky: a grid of 5 metre squares -->
<g stroke="#dfe6e3" stroke-width="1">${Array.from({ length: 10 }, (_, i) => `<path d="M${O.x + (i + 1) * 5 * S} ${O.y} V${O.y - 25 * S}"/>`).filter((_, i) => O.x + (i + 1) * 5 * S <= 930).join('')}${[1, 2, 3, 4, 5].map((i) => `<path d="M${AX} ${O.y - i * 5 * S} H930"/>`).join('')}</g>
<path d="M${AX} ${O.y + 8} V${O.y - 25 * S - 14}" stroke="#222" stroke-width="2"/><path d="M${AX} ${O.y - 25 * S - 24} l-6 13 h12 z" fill="#222"/>
${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${AX - 7} ${O.y - i * 5 * S} h7" stroke="#222" stroke-width="2"/>${tag(AX - 12, O.y - i * 5 * S + 6, String(i * 5), 'text-anchor="end" font-size="16"')}`).join('')}
${tag(AX + 10, O.y - 25 * S - 12, 'height (m)', 'font-size="16"')}
${[30, 45, 60].map((d) => `<path d="M${AX} ${f1(peak(d).y)} H${f1(peak(d).x)}" stroke="${COL[d]}" stroke-width="1.3" stroke-dasharray="3 5"/>`).join('')}
${[30, 60, 45].map(curve).join('')}
${[30, 45, 60].map((d) => `<circle cx="${f1(peak(d).x)}" cy="${f1(peak(d).y)}" r="4.5" fill="${COL[d]}"/>${tag(f1(peak(d).x), f1(peak(d).y) - 12, `${d}°`, `text-anchor="middle" font-weight="700" font-size="18" fill="${COL[d]}"`)}`).join('')}
<!-- the ground and its scale -->
<rect x="70" y="${GRASS}" width="860" height="15" fill="#9bd27a"/><path d="M70 ${GRASS} H930" stroke="#3d8b37" stroke-width="2.5"/>
<path d="${Array.from({ length: 28 }, (_, i) => { const x = 84 + i * 30.5 + (i % 3) * 4; return `M${x} ${GRASS + 12} l3 -9 l3 9 M${x + 9} ${GRASS + 13} l2 -6 l3 6`; }).join(' ')}" stroke="#3d8b37" stroke-width="1.6" fill="none"/>
${Array.from({ length: 10 }, (_, i) => { const x = O.x + i * 5 * S; return x > 930 ? '' : `<path d="M${x} ${GRASS + 15} v${i % 2 ? 6 : 10}" stroke="#222" stroke-width="2"/>${i % 2 ? '' : tag(x, GRASS + 44, String(i * 5), 'text-anchor="middle" font-size="16"')}`; }).join('')}
${tag(540, GRASS + 70, 'distance along the ground (m)', 'text-anchor="middle" font-size="16"')}
${[30, 45].map((d) => { const x = f1(O.x + S * range(d)); return `<path d="M${x} ${GRASS - 1} l-8 -15 h16 z" fill="${COL[d]}" stroke="#222" stroke-width="1.2"/>`; }).join('')}
<path d="M${f1(O.x + S * range(60)) + 2} ${GRASS - 20} l-8 -15 h16 z" fill="${COL[60]}" stroke="#222" stroke-width="1.2"/>
<!-- the ball: nothing touches it, so that it can be lifted off the page -->
<circle cx="${O.x}" cy="${O.y}" r="${BALL}" fill="#d62828" stroke="#222" stroke-width="2"/>
<path d="M${O.x - 14} ${O.y - 9} q14 11 28 0 M${O.x - 14} ${O.y + 9} q14 -11 28 0" fill="none" stroke="#fff" stroke-width="2.4"/>
`;

export const head = {
  n: 3, subject: 'physics', chapter: 'Motion in a plane', title: 'Projectile motion',
  intro: 'A thrown ball is a <b>projectile</b>. After it leaves the hand, only gravity acts on it (we leave out the air). So its sideways velocity stays the same, and its upward velocity falls by 10 m/s every second. The two together bend its path into a curve, a <b>parabola</b>.',
  caption: 'Three throws at the same speed. The ball goes farthest when it is thrown at 45°.', captionY: 1162,
  think: 'Look at the table. Two angles give the same range. What do these two angles add up to? Try other pairs with the sliders.', thinkY: 1184, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const NT = 12, frac = (k) => f1((k + 1) / (NT + 1) * 1000) / 1000;
const px = (fr) => `${O.x} + ${S}*vx*T*${fr}`, py = (fr) => `${O.y} - ${S}*(vy0*T*${fr} - 5*(T*${fr})^2)`;
const CARD = { x: 782, y: [650, 712, 774, 836] };
const land = `${O.x} + ${S}*R`;
const K = 4; // page units of arrow for 1 m/s

export const scene = {
  kind: 'simulation', title: 'Projectile motion', lang: 'en',
  vars: [
    { id: 'ang', label: 'Angle of throw', min: 15, max: 75, init: 45, step: 1, unit: '°' },
    { id: 'u', label: 'Speed of throw', min: 10, max: 22, init: 20, step: 1, unit: 'm/s' },
  ],
  derived: [
    { id: 'a', expr: 'rad(ang)' },
    { id: 'vx', expr: 'u*cos(a)', label: 'Sideways velocity', unit: 'm/s' },
    { id: 'vy0', expr: 'u*sin(a)', label: 'Upward velocity at the start', unit: 'm/s' },
    { id: 'T', expr: `2*vy0/${G}`, label: 'Time in the air', unit: 's' },
    { id: 'R', expr: 'vx*T', label: 'Range', unit: 'm' },
    { id: 'Hm', expr: `vy0*vy0/${2 * G}`, label: 'Greatest height', unit: 'm' },
    { id: 'lt', expr: 'mod(t, T + 1.1)' },                 // one throw, then a short rest on the ground
    { id: 'tf', expr: 'min(lt, T)', label: 'Time since the throw', unit: 's' },
    { id: 'bx', expr: `${O.x} + ${S}*vx*tf` },
    { id: 'by', expr: `${O.y} - ${S}*(vy0*tf - ${G / 2}*tf*tf)` },
    { id: 'vy', expr: `vy0 - ${G}*tf`, label: 'Upward velocity', unit: 'm/s' },
  ],
  assets: [{ id: 'cut_ball', type: 'crop', box: [O.x - 21, O.y - 21, O.x + 21, O.y + 19], tight: true }],
  elements: [
    // the whole path for the angle and speed of the sliders
    { id: 'arc', type: 'shape', shape: 'line', points: Array.from({ length: 31 }, (_, j) => [px(f1(j / 30 * 1000) / 1000), py(f1(j / 30 * 1000) / 1000)]), stroke: '#ffb703', strokeW: 9, opacity: '0.4 + 0.12*sin(t*3)', glow: true, z: 0 },
    // the throw: its direction and its angle
    { id: 'wedge', type: 'shape', shape: 'polygon', points: [[O.x, O.y], ...[0, 0.25, 0.5, 0.75, 1].map((q) => [`${O.x} + 62*cos(a*${q})`, `${O.y} - 62*sin(a*${q})`])], fill: 'rgba(255,183,3,0.4)', z: 1 },
    { id: 'aim', type: 'shape', shape: 'arrow', points: [[O.x, O.y], [`${O.x} + 5*vx`, `${O.y} - 5*vy0`]], stroke: '#333333', strokeW: 5, opacity: 'if(lt < T, 0.25, 0.6 + 0.4*sin(t*9))', z: 2 },
    // equal steps of time: a dot on the path, a mark on the ground under it, a mark on the height scale beside it
    ...Array.from({ length: NT }, (_, k) => ({ id: `dot${k}`, type: 'shape', shape: 'circle', x: `${px(frac(k))} - 7`, y: `${py(frac(k))} - 7`, w: 14, fill: '#ff8c1a', visible: `tf >= T*${frac(k)}`, z: 3 })),
    ...Array.from({ length: NT }, (_, k) => ({ id: `gm${k}`, type: 'shape', shape: 'line', points: [[px(frac(k)), GRASS - 1], [px(frac(k)), GRASS + 17]], stroke: BLUE, strokeW: 5, visible: `tf >= T*${frac(k)}`, hidden: true, z: 3 })),
    ...Array.from({ length: NT }, (_, k) => ({ id: `hm${k}`, type: 'shape', shape: 'line', points: [[AX - 12, py(frac(k))], [AX + 12, py(frac(k))]], stroke: RED, strokeW: 5, visible: `tf >= T*${frac(k)}`, hidden: true, z: 3 })),
    // the ball's shadow runs along the ground at a steady speed
    { id: 'shadow', type: 'shape', shape: 'ellipse', x: 'bx - 18', y: GRASS + 2, w: 36, h: 10, fill: 'rgba(0,0,0,0.32)', z: 4 },
    // range and greatest height
    { id: 'rangeBar', type: 'shape', shape: 'line', points: [[O.x, GRASS + 8], [land, GRASS + 8]], stroke: '#ff7a00', strokeW: 10, opacity: '0.7 + 0.2*sin(t*4)', hidden: true, z: 2 },
    { id: 'topLine', type: 'shape', shape: 'line', points: [[AX, `${O.y} - ${S}*Hm`], [`${O.x} + ${S}*R/2`, `${O.y} - ${S}*Hm`]], stroke: '#7b2cbf', strokeW: 4, opacity: 0.8, hidden: true, z: 2 },
    { id: 'topBar', type: 'shape', shape: 'line', points: [[`${O.x} + ${S}*R/2`, GRASS], [`${O.x} + ${S}*R/2`, `${O.y} - ${S}*Hm`]], stroke: '#7b2cbf', strokeW: 6, opacity: '0.7 + 0.2*sin(t*4 + 1)', hidden: true, z: 2 },
    { id: 'topDot', type: 'shape', shape: 'circle', x: `${O.x} + ${S}*R/2 - 11`, y: `${O.y} - ${S}*Hm - 11`, w: 22, fill: '#7b2cbf', hidden: true, z: 4 },
    { id: 'landRing', type: 'shape', shape: 'circle', x: `${land} - (16 + 46*(lt - T))`, y: `${O.y} - (16 + 46*(lt - T))`, w: '2*(16 + 46*(lt - T))', stroke: '#ff7a00', strokeW: 6, opacity: '1 - (lt - T)/1.1', visible: 'lt > T', z: 4 },
    { id: 'landPin', type: 'shape', shape: 'polygon', points: [[land, GRASS + 2], [`${land} - 13`, GRASS + 26], [`${land} + 13`, GRASS + 26]], fill: '#ff7a00', stroke: '#333333', strokeW: 3, hidden: true, z: 5 },
    // the ball, cut out of the page, with a glow behind it and its velocity arrows
    { id: 'halo', type: 'shape', shape: 'circle', x: 'bx - 34', y: 'by - 34', w: 68, fill: 'rgba(255,183,3,0.45)', glow: true, z: 5 },
    { id: 'vArrow', type: 'shape', shape: 'arrow', points: [['bx', 'by'], [`bx + ${K}*vx`, `by - ${K}*vy`]], stroke: '#333333', strokeW: 4, visible: 'lt < T', hidden: true, z: 6 },
    { id: 'vxArrow', type: 'shape', shape: 'arrow', points: [['bx', 'by'], [`bx + ${K}*vx`, 'by']], stroke: BLUE, strokeW: 7, visible: 'lt < T', hidden: true, z: 7 },
    { id: 'vyArrow', type: 'shape', shape: 'arrow', points: [['bx', 'by'], ['bx', `by - ${K}*vy`]], stroke: RED, strokeW: 7, visible: 'lt < T && abs(vy) > 1.2', hidden: true, z: 7 },
    { id: 'ball', type: 'sprite', asset: 'cut_ball', x: 'bx - 19', y: 'by - 19', w: 38, h: 38, rot: 'tf*220', z: 9, anim: [{ prop: 'scale', from: 1, to: 1.3, dur: 0.8, ease: 'back' }] },
    // the table follows the sliders when they stand on a printed column
    { id: 'ring', type: 'shape', shape: 'rect', x: `${T.x + T.c0} + ${T.c}*(ang - 30)/15 + 3`, y: T.y - 5, w: T.c - 6, h: 4 * T.row + 10, stroke: RED, strokeW: 5, fill: 'rgba(230,57,70,0.10)', visible: 'u == 20 && (ang == 30 || ang == 45 || ang == 60)', hidden: true, z: 6 },
    // notes
    { id: 'setCard', type: 'label', text: '{ang:0}° at {u:0} m/s', x: CARD.x, y: CARD.y[0], size: 28, bg: '#fff9c4', z: 12 },
    { id: 'vxCard', type: 'label', text: 'Sideways: {vx:0.1} m/s', x: CARD.x, y: CARD.y[1], size: 27, bg: '#dbe7f7', hidden: true, z: 12 },
    { id: 'vyCard', type: 'label', text: 'Upward: {vy:0.1} m/s', x: CARD.x, y: CARD.y[2], size: 27, bg: '#ffe1e1', hidden: true, z: 12 },
    { id: 'rCard', type: 'label', text: 'Range: {R:0.1} m', x: CARD.x, y: CARD.y[1], size: 27, bg: '#ffe3c2', hidden: true, z: 12 },
    { id: 'hCard', type: 'label', text: 'Height: {Hm:0.1} m', x: CARD.x, y: CARD.y[2], size: 27, bg: '#eadcf8', hidden: true, z: 12 },
    { id: 'tCard', type: 'label', text: 'Time: {T:0.1} s', x: CARD.x, y: CARD.y[3], size: 27, bg: '#e2f5e3', hidden: true, z: 12 },
    { id: 'sameNote', type: 'label', text: '30° and 60°: the same range', x: 716, y: 902, size: 27, bg: '#fff9c4', hidden: true, z: 12, anim: [{ prop: 'scale', from: 0.6, to: 1, dur: 0.5, ease: 'back' }] },
    { id: 'tryNote', type: 'label', text: 'Drag the sliders. Find the longest throw.', x: 390, y: 700, maxW: 330, size: 27, bg: '#fff9c4', hidden: true, z: 12 },
  ],
  steps: [
    { id: 's1', title: 'The path of a throw', narration: 'Throw a ball, and gravity bends its path into a curve called a parabola. Here the ball leaves the ground at 20 metres per second, at 45 degrees. Watch the printed ball fly.', set: { ang: 45, u: 20 },
      hide: ['vArrow', 'vxArrow', 'vyArrow', 'vxCard', 'vyCard', 'rCard', 'hCard', 'tCard', 'sameNote', 'tryNote', 'rangeBar', 'topLine', 'topBar', 'topDot', 'landPin', 'ring', ...Array.from({ length: NT }, (_, k) => `gm${k}`), ...Array.from({ length: NT }, (_, k) => `hm${k}`)] },
    { id: 's2', title: 'Two motions at once', narration: 'The blue arrow is the sideways velocity. It never changes. The red arrow is the upward velocity. Gravity takes 10 metres per second from it every second, so it shrinks, turns over, and grows again.',
      show: ['vArrow', 'vxArrow', 'vyArrow', 'vxCard', 'vyCard', ...Array.from({ length: NT }, (_, k) => `gm${k}`), ...Array.from({ length: NT }, (_, k) => `hm${k}`)] },
    { id: 's3', title: 'Range and greatest height', narration: 'The ball climbs to 10 metres. It lands 40 metres away: that distance is called the range. The whole flight lasts 2.8 seconds.',
      show: ['rCard', 'hCard', 'tCard', 'rangeBar', 'topLine', 'topBar', 'topDot', 'landPin', 'ring'], hide: ['vxCard', 'vyCard', 'vArrow', ...Array.from({ length: NT }, (_, k) => `gm${k}`), ...Array.from({ length: NT }, (_, k) => `hm${k}`)] },
    { id: 's4', title: 'A steep throw', narration: 'Now the throw is at 60 degrees, with the same speed. The ball climbs higher, to 15 metres. But it lands nearer, 34.6 metres away.', set: { ang: 60 } },
    { id: 's5', title: 'A flat throw', narration: 'At 30 degrees the ball stays low. And look: it lands at the same place, 34.6 metres away. So 45 degrees, half way between, throws the farthest.', set: { ang: 30 }, show: ['sameNote'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the sliders to change the angle and the speed. Which angle gives the longest throw?', set: { ang: 45 }, show: ['tryNote'], hide: ['sameNote'] },
  ],
  interactions: [{ type: 'slider', var: 'ang', label: 'Angle of throw' }, { type: 'slider', var: 'u', label: 'Speed of throw' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s3', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
