// Page: the simple pendulum. The printed bob is cut out of the page and swings on a string that the lesson draws, in
// real time, with the period T = 2 pi sqrt(L / g). A clock times five swings, two bars show the energy of motion and
// the energy of height trading places, and a slider changes the length of the string.
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'pendulum';
const INK = SUBJECTS.physics.ink, WASH = SUBJECTS.physics.wash;
const P = { x: 430, y: 424 };            // where the string is fixed
const U = 540;                           // page units for one metre of string
const G = 9.8, DEG0 = 20, TH0 = (DEG0 * Math.PI) / 180; // g in m/s^2; how far the bob is pulled aside
const BOB = 30;                          // the bob's radius
const RUL = { x0: 650, x1: 704 };        // the metre rule
const SW = { x: 828, y: 482, r: 72 };    // the stopwatch
const BAR = { y0: 960, h: 260, x: [722, 800, 878], w: 50 }; // the energy bars: motion, height, total
const T = { x: 70, y: 590, c: 104, row: 36 };          // the table, down the left side
const f1 = (v) => Number(v.toFixed(1));
const period = (L) => 2 * Math.PI * Math.sqrt(L / G);
const at = (deg, len = U) => [f1(P.x + len * Math.sin((deg * Math.PI) / 180)), f1(P.y + len * Math.cos((deg * Math.PI) / 180))];
const A = at(-DEG0), B = at(DEG0), REST = at(0);
const BLUE = '#1d6fd6', RED = '#e63946';
const LENS = [0.25, 0.5, 0.75, 1];
const arcPath = (d0, d1) => `M${Array.from({ length: 13 }, (_, i) => at(d0 + ((d1 - d0) * i) / 12).join(' ')).join(' L')}`;

const figure = `
<!-- the support -->
<path d="${Array.from({ length: 19 }, (_, i) => `M${258 + i * 19} 392 l14 -14`).join(' ')}" stroke="#444" stroke-width="1.6"/>
<rect x="250" y="392" width="360" height="22" fill="#b9bcc2" stroke="#333" stroke-width="2"/>
<rect x="${P.x - 12}" y="414" width="24" height="12" rx="2" fill="#4a4f57" stroke="#222" stroke-width="1.5"/>
<!-- where the bob goes: its rest line, its two turning points, its arc -->
<path d="M${P.x} ${P.y + 2} V${REST[1] - BOB - 12}" stroke="#555" stroke-width="2" stroke-dasharray="10 7"/>
<path d="M${P.x} ${P.y + 2} L${A[0]} ${A[1]} M${P.x} ${P.y + 2} L${B[0]} ${B[1]}" stroke="#9aa3ad" stroke-width="1.6" stroke-dasharray="5 6"/>
<path d="${arcPath(-DEG0, -4.8)} ${arcPath(4.8, DEG0)}" fill="none" stroke="${INK}" stroke-width="1.8" stroke-dasharray="3 6"/>
<circle cx="${A[0]}" cy="${A[1]}" r="${BOB}" fill="#fff" stroke="#8a6d3b" stroke-width="2" stroke-dasharray="6 5"/><circle cx="${B[0]}" cy="${B[1]}" r="${BOB}" fill="#fff" stroke="#8a6d3b" stroke-width="2" stroke-dasharray="6 5"/>
<path d="M${P.x} ${P.y + 96} A96 96 0 0 0 ${at(DEG0, 96).join(' ')} M${P.x} ${P.y + 96} A96 96 0 0 1 ${at(-DEG0, 96).join(' ')}" fill="none" stroke="#222" stroke-width="1.5"/>
${tag(P.x + 20, P.y + 122, '20°', 'text-anchor="middle" font-size="16"')}${tag(P.x - 20, P.y + 122, '20°', 'text-anchor="middle" font-size="16"')}
${tag(A[0], A[1] + 8, 'A', 'text-anchor="middle" font-weight="700" font-size="22" fill="#8a6d3b"')}${tag(P.x, REST[1] + 58, 'O', 'text-anchor="middle" font-weight="700" font-size="22"')}${tag(B[0], B[1] + 8, 'B', 'text-anchor="middle" font-weight="700" font-size="22" fill="#8a6d3b"')}
<!-- the bob: nothing touches it, so that it can be lifted off the page -->
<circle cx="${P.x}" cy="${REST[1] - BOB - 4}" r="4.5" fill="none" stroke="#5a4210" stroke-width="2.4"/>
<circle cx="${P.x}" cy="${REST[1]}" r="${BOB}" fill="#d9a441" stroke="#5a4210" stroke-width="2.4"/>
<path d="M${P.x - 19} ${REST[1] + 12} a24 24 0 0 0 38 0 a30 30 0 0 1 -38 0 z" fill="#b07f24"/>
<ellipse cx="${P.x - 10}" cy="${REST[1] - 12}" rx="9" ry="6" fill="#fff3cf" transform="rotate(-30 ${P.x - 10} ${REST[1] - 12})"/>
<!-- the metre rule -->
<rect x="${RUL.x0}" y="${P.y - 8}" width="${RUL.x1 - RUL.x0}" height="${U + 44}" fill="#f6e7b4" stroke="#7a5a1e" stroke-width="1.8"/>
${Array.from({ length: 21 }, (_, i) => { const y = f1(P.y + (i * U) / 20), big = i % 5 === 0; return `<path d="M${RUL.x0} ${y} h${big ? 13 : 7}" stroke="#3a2a08" stroke-width="${big ? 2 : 1.2}"/>${big ? tag(RUL.x1 - 4, y + 5, (i / 20).toFixed(2).replace('0.00', '0'), 'text-anchor="end" font-size="13"') : ''}`; }).join('')}
${tag((RUL.x0 + RUL.x1) / 2 + 6, P.y + 40, 'm', 'text-anchor="middle" font-size="14" font-style="italic"')}
<!-- the law -->
<rect x="70" y="446" width="262" height="112" fill="${WASH}" stroke="${INK}" stroke-width="1.5"/>
${tag(88, 474, 'THE PERIOD', 'font-weight="700" font-size="16" letter-spacing="1.5" fill="' + INK + '"')}
${text(88, 516, '<tspan font-style="italic">T</tspan> = 2π √(<tspan font-style="italic">L</tspan> ÷ <tspan font-style="italic">g</tspan>)', 29, 'font-weight="700"')}
${tag(88, 544, 'g = 9.8 m/s²', 'font-size="17"')}
<!-- the stopwatch -->
<rect x="${SW.x - 9}" y="${SW.y - SW.r - 14}" width="18" height="16" rx="3" fill="#4a4f57" stroke="#222" stroke-width="1.5"/>
<circle cx="${SW.x}" cy="${SW.y}" r="${SW.r}" fill="#3a3f47" stroke="#222" stroke-width="2"/><circle cx="${SW.x}" cy="${SW.y}" r="${SW.r - 8}" fill="#fff" stroke="#222" stroke-width="1.5"/>
${Array.from({ length: 50 }, (_, i) => { const a = (i * Math.PI) / 25, big = i % 5 === 0, r0 = SW.r - (big ? 20 : 14), r1 = SW.r - 9; return `<path d="M${f1(SW.x + r0 * Math.sin(a))} ${f1(SW.y - r0 * Math.cos(a))} L${f1(SW.x + r1 * Math.sin(a))} ${f1(SW.y - r1 * Math.cos(a))}" stroke="#222" stroke-width="${big ? 2.2 : 1}"/>${big ? tag(f1(SW.x + (SW.r - 31) * Math.sin(a)), f1(SW.y - (SW.r - 31) * Math.cos(a) + 5), String(i / 5), 'text-anchor="middle" font-size="14" font-weight="700"') : ''}`; }).join('')}
<circle cx="${SW.x}" cy="${SW.y}" r="5" fill="#222"/>
${[0, 1, 2, 3, 4].map((i) => `<circle cx="${768 + i * 30}" cy="582" r="11" fill="#fff" stroke="#555" stroke-width="1.6"/>${tag(768 + i * 30, 587, String(i + 1), 'text-anchor="middle" font-size="13" fill="#777"')}`).join('')}
${tag(SW.x, 612, 'seconds and swings', 'text-anchor="middle" font-size="14" fill="#555"')}
<!-- the energy bars -->
${tag(SW.x, 688, 'Energy of the bob', 'text-anchor="middle" font-weight="700" font-size="18"')}
${BAR.x.map((x, i) => `<rect x="${x}" y="${BAR.y0 - BAR.h}" width="${BAR.w}" height="${BAR.h}" fill="#fff" stroke="#333" stroke-width="1.8"/>${[1, 2, 3].map((k) => `<path d="M${x} ${BAR.y0 - (k * BAR.h) / 4} h8" stroke="#333" stroke-width="1.2"/>`).join('')}${tag(x + BAR.w / 2, BAR.y0 + 22, ['motion', 'height', 'total'][i], 'text-anchor="middle" font-size="15" font-weight="700" fill="' + [RED, BLUE, '#333'][i] + '"')}`).join('')}
${tag(786, BAR.y0 - BAR.h / 2 + 8, '+', 'text-anchor="middle" font-size="22"')}${tag(864, BAR.y0 - BAR.h / 2 + 8, '=', 'text-anchor="middle" font-size="22"')}
<!-- the table -->
<rect x="${T.x}" y="${T.y}" width="${2 * T.c}" height="${5 * T.row}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
<rect x="${T.x}" y="${T.y}" width="${2 * T.c}" height="${T.row}" fill="${WASH}" stroke="${INK}" stroke-width="1.5"/>
<path d="M${T.x + T.c} ${T.y} v${5 * T.row} ${[2, 3, 4].map((r) => `M${T.x} ${T.y + r * T.row} h${2 * T.c}`).join(' ')}" stroke="${INK}" stroke-width="1.2"/>
${['L (m)', 'T (s)'].map((h, i) => tag(T.x + (i + 0.5) * T.c, T.y + 25, h, 'text-anchor="middle" font-weight="700" font-size="18"')).join('')}
${LENS.map((L, r) => [L.toFixed(2), period(L).toFixed(2)].map((v, i) => tag(T.x + (i + 0.5) * T.c, T.y + 25 + (r + 1) * T.row, v, 'text-anchor="middle" font-size="18"')).join('')).join('')}
${['The period does not', 'depend on how heavy', 'the bob is.'].map((l, i) => tag(T.x, T.y + 5 * T.row + 34 + i * 24, l, 'font-size="16"')).join('')}
`;

export const head = {
  n: 4, subject: 'physics', chapter: 'Oscillations', title: 'The simple pendulum',
  intro: 'A <b>simple pendulum</b> is a small heavy bob on a light string. Pull the bob to one side and let it go: it swings to and fro. One full swing is from A to B and back to A. The time for one full swing is the <b>period</b>, <i>T</i>. It depends only on the length <i>L</i> of the string and on gravity, <i>g</i>.',
  caption: 'A pendulum 1 m long, a metre rule, a clock, and the energy of the bob', captionY: 1132,
  think: 'A pendulum clock runs slow: each swing takes too long. Should you make its pendulum longer or shorter?', thinkY: 1154, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const th = (lag = 0) => `(${-TH0.toFixed(4)}*cos(w*(t - ${lag})))`;
const lowY = `${P.y} + Lp + ${BOB}`;
const NOTE = { y: 1072, x: [216, 524, 800] };   // notes go in a row under the drawing
const bar = (i, lo, hi, fill, more = {}) => ({ type: 'shape', shape: 'polygon', points: [[BAR.x[i] + 2, lo], [BAR.x[i] + BAR.w - 2, lo], [BAR.x[i] + BAR.w - 2, hi], [BAR.x[i] + 2, hi]], fill, hidden: true, z: 4, ...more });

export const scene = {
  kind: 'simulation', title: 'The simple pendulum', lang: 'en',
  vars: [{ id: 'L', label: 'Length of the string', min: 0.25, max: 1, init: 1, step: 0.05, unit: 'm' }],
  derived: [
    { id: 'T', expr: `2*pi*sqrt(L/${G})`, label: 'Period', unit: 's' },
    { id: 'w', expr: '2*pi/T' },
    { id: 'Lp', expr: `${U}*L` },
    { id: 'th', expr: `${-TH0.toFixed(4)}*cos(w*t)` },          // the angle of the string; the bob starts at A
    { id: 'vn', expr: 'sin(w*t)' },                              // its speed, as a part of its greatest speed (+ to the right)
    { id: 'bx', expr: `${P.x} + Lp*sin(th)` },
    { id: 'by', expr: `${P.y} + Lp*cos(th)` },
    { id: 'ke', expr: 'vn*vn' },                                 // the part of the energy that is energy of motion
    { id: 'c', expr: 'mod(t/T, 6)' },                            // swings since the clock began: it times 5, shows the result for one more, begins again
    { id: 'n', expr: 'min(floor(c), 5)', label: 'Swings counted' },
    { id: 'clock', expr: 'min(c, 5)*T', label: 'Time on the clock', unit: 's' },
    { id: 'hand', expr: '2*pi*clock/10' },
  ],
  assets: [{ id: 'cut_bob', type: 'crop', box: [P.x - BOB - 5, REST[1] - BOB - 12, P.x + BOB + 5, REST[1] + BOB + 5], tight: true }],
  elements: [
    // the arc the bob travels on, for the length of the slider
    { id: 'arc', type: 'shape', shape: 'line', points: Array.from({ length: 13 }, (_, i) => { const a = (-DEG0 + (2 * DEG0 * i) / 12) * Math.PI / 180; return [`${P.x} + Lp*${Math.sin(a).toFixed(4)}`, `${P.y} + Lp*${Math.cos(a).toFixed(4)}`]; }), stroke: '#ffb703', strokeW: 8, opacity: '0.4 + 0.12*sin(t*3)', glow: true, z: 0 },
    { id: 'wedge', type: 'shape', shape: 'polygon', points: [[P.x, P.y], [P.x, P.y + 92], [`${P.x} + 92*sin(th/2)`, `${P.y} + 92*cos(th/2)`], [`${P.x} + 92*sin(th)`, `${P.y} + 92*cos(th)`]], fill: 'rgba(255,183,3,0.5)', z: 1 },
    // the length, read on the printed rule
    { id: 'lenLine', type: 'shape', shape: 'line', points: [[P.x, `${P.y} + Lp`], [RUL.x0 - 4, `${P.y} + Lp`]], stroke: '#2a9d8f', strokeW: 3, opacity: 0.75, z: 1 },
    { id: 'lenPin', type: 'shape', shape: 'polygon', points: [[RUL.x0 + 2, `${P.y} + Lp`], [RUL.x0 - 22, `${P.y} + Lp - 13`], [RUL.x0 - 22, `${P.y} + Lp + 13`]], fill: '#2a9d8f', stroke: '#333333', strokeW: 3, z: 6 },
    { id: 'lenBand', type: 'shape', shape: 'polygon', points: [[RUL.x0 + 2, P.y], [RUL.x1 - 2, P.y], [RUL.x1 - 2, `${P.y} + Lp`], [RUL.x0 + 2, `${P.y} + Lp`]], fill: 'rgba(42,157,143,0.28)', opacity: '0.8 + 0.2*sin(t*3)', z: 1 },
    ...[-1, 1].flatMap((sgn) => [
      { id: `turn${sgn < 0 ? 'A' : 'B'}`, type: 'shape', shape: 'circle', x: `${P.x} + ${(sgn * Math.sin(TH0)).toFixed(4)}*Lp - ${BOB}`, y: `${P.y} + ${Math.cos(TH0).toFixed(4)}*Lp - ${BOB}`, w: 2 * BOB, stroke: '#8a6d3b', strokeW: 3, opacity: 0.7, visible: 'L < 0.98', z: 1 },
      { id: `reach${sgn < 0 ? 'A' : 'B'}`, type: 'shape', shape: 'line', points: [[P.x, P.y], [`${P.x} + ${(sgn * Math.sin(TH0)).toFixed(4)}*Lp`, `${P.y} + ${Math.cos(TH0).toFixed(4)}*Lp`]], stroke: '#8a6d3b', strokeW: 2, opacity: 0.35, visible: 'L < 0.98', z: 1 },
    ]),
    // where it turns back: a ring flashes at each end
    { id: 'flashA', type: 'shape', shape: 'circle', x: `${P.x} - Lp*${Math.sin(TH0).toFixed(4)} - 44`, y: `${P.y} + Lp*${Math.cos(TH0).toFixed(4)} - 44`, w: 88, stroke: RED, strokeW: 6, opacity: 'max(0, cos(w*t))^6', glow: true, hidden: true, z: 2 },
    { id: 'flashB', type: 'shape', shape: 'circle', x: `${P.x} + Lp*${Math.sin(TH0).toFixed(4)} - 44`, y: `${P.y} + Lp*${Math.cos(TH0).toFixed(4)} - 44`, w: 88, stroke: RED, strokeW: 6, opacity: 'max(0, -cos(w*t))^6', glow: true, hidden: true, z: 2 },
    // how high the bob is above its lowest point
    { id: 'lowLine', type: 'shape', shape: 'line', points: [[`${P.x} - Lp*0.4`, lowY], [`${P.x} + Lp*0.4`, lowY]], stroke: BLUE, strokeW: 3, opacity: 0.7, hidden: true, z: 1 },
    { id: 'hBar', type: 'shape', shape: 'line', points: [['bx', lowY], ['bx', `by + ${BOB}`]], stroke: BLUE, strokeW: 12, visible: 'abs(th) > 0.05', hidden: true, z: 2 },
    // the string, the blur behind the bob, the bob itself (cut out of the page), and its speed
    { id: 'string', type: 'shape', shape: 'line', points: [[P.x, P.y], ['bx', 'by']], stroke: '#4a4a4a', strokeW: 4, z: 3 },
    ...[0.04, 0.08, 0.12].map((lag, k) => ({ id: `blur${k}`, type: 'shape', shape: 'circle', x: `${P.x} + Lp*sin(${th(lag)}) - ${BOB}`, y: `${P.y} + Lp*cos(${th(lag)}) - ${BOB}`, w: 2 * BOB, fill: `rgba(201,151,58,${0.32 - k * 0.09})`, z: 4 })),
    { id: 'speed', type: 'shape', shape: 'arrow', points: [['bx', 'by'], ['bx + 120*vn*cos(th)', 'by - 120*vn*sin(th)']], stroke: RED, strokeW: 7, visible: 'abs(vn) > 0.3', hidden: true, z: 5 },
    { id: 'bob', type: 'sprite', asset: 'cut_bob', x: `bx - 4*sin(th) - 33`, y: `by - 4*cos(th) - 36`, w: 66, h: 72, rot: '-deg(th)', z: 8, anim: [{ prop: 'scale', from: 1, to: 1.12, dur: 0.8, ease: 'back' }] },
    // the clock: its hand, five lamps that count the swings, the time
    { id: 'clockHand', type: 'shape', shape: 'line', points: [[SW.x, SW.y], [`${SW.x} + 50*sin(hand)`, `${SW.y} - 50*cos(hand)`]], stroke: '#d00000', strokeW: 5, hidden: true, z: 6 },
    { id: 'clockHub', type: 'shape', shape: 'circle', x: SW.x - 7, y: SW.y - 7, w: 14, fill: '#222222', hidden: true, z: 7 },
    ...[0, 1, 2, 3, 4].map((i) => ({ id: `lamp${i}`, type: 'shape', shape: 'circle', x: 768 + i * 30 - 12, y: 570, w: 24, fill: '#2bb673', visible: `c >= ${i + 1}`, hidden: true, z: 6 })),
    { id: 'clockDone', type: 'shape', shape: 'circle', x: SW.x - SW.r - 8, y: SW.y - SW.r - 8, w: 2 * SW.r + 16, stroke: '#2bb673', strokeW: 7, opacity: '0.6 + 0.4*sin(t*8)', glow: true, visible: 'c >= 5', hidden: true, z: 5 },
    { id: 'clockCard', type: 'label', text: '{clock:0.1} s', x: SW.x, y: 644, size: 27, bg: '#fff9c4', hidden: true, z: 12 },
    // the energy: motion, height, and the two together
    { id: 'eMove', ...bar(0, BAR.y0 - 2, `${BAR.y0 - 2} - ${BAR.h - 4}*ke`, RED) },
    { id: 'eHigh', ...bar(1, BAR.y0 - 2, `${BAR.y0 - 2} - ${BAR.h - 4}*(1 - ke)`, BLUE) },
    { id: 'eSumHigh', ...bar(2, BAR.y0 - 2, `${BAR.y0 - 2} - ${BAR.h - 4}*(1 - ke)`, BLUE) },
    { id: 'eSumMove', ...bar(2, `${BAR.y0 - 2} - ${BAR.h - 4}*(1 - ke)`, BAR.y0 - BAR.h + 2, RED) },
    // the table follows the slider when it stands on a printed column
    { id: 'ring', type: 'shape', shape: 'rect', x: T.x - 5, y: `${T.y + T.row} + ${T.row}*(L - 0.25)/0.25 + 2`, w: 2 * T.c + 10, h: T.row - 4, stroke: RED, strokeW: 5, fill: 'rgba(230,57,70,0.10)', visible: 'abs(L*4 - round(L*4)) < 0.01', hidden: true, z: 6 },
    { id: 'lawRing', type: 'shape', shape: 'rect', x: 66, y: 442, w: 270, h: 120, stroke: '#ff9f1c', strokeW: 6, opacity: '0.55 + 0.4*sin(t*4)', glow: true, hidden: true, z: 5 },
    // notes
    { id: 'tCard', type: 'label', text: 'Period T = {T:0.01} s', x: NOTE.x[0], y: NOTE.y, size: 27, bg: '#e2f5e3', hidden: true, z: 12 },
    { id: 'lCard', type: 'label', text: 'Length L = {L:0.01} m', x: NOTE.x[1], y: NOTE.y, size: 27, bg: '#dbe7f7', hidden: true, z: 12 },
    { id: 'fastNote', type: 'label', text: 'Fastest at O. Stops at A and B.', x: 610, y: NOTE.y, size: 27, bg: '#ffe1e1', hidden: true, z: 12, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.5 }] },
    { id: 'tradeNote', type: 'label', text: 'Motion and height trade places', x: 610, y: NOTE.y, size: 27, bg: '#eadcf8', hidden: true, z: 12, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.5 }] },
    { id: 'tryNote', type: 'label', text: 'Drag the slider', x: NOTE.x[2], y: NOTE.y, size: 27, bg: '#fff9c4', hidden: true, z: 12 },
  ],
  steps: [
    { id: 's1', title: 'A simple pendulum', narration: 'This is a simple pendulum: a heavy bob on a light string. Pull the bob to one side and let it go. It swings to and fro, again and again. Watch the printed bob.', set: { L: 1 },
      hide: ['flashA', 'flashB', 'lowLine', 'hBar', 'speed', 'clockHand', 'clockHub', 'lamp0', 'lamp1', 'lamp2', 'lamp3', 'lamp4', 'clockDone', 'clockCard', 'eMove', 'eHigh', 'eSumHigh', 'eSumMove', 'ring', 'lawRing', 'tCard', 'lCard', 'fastNote', 'tradeNote', 'tryNote'] },
    { id: 's2', title: 'The period', narration: 'One full swing is from A to B and back to A. The time for one full swing is the period. The clock times five swings. They take 10 seconds, so the period is about 2 seconds.', show: ['clockHand', 'clockHub', 'lamp0', 'lamp1', 'lamp2', 'lamp3', 'lamp4', 'clockDone', 'clockCard', 'tCard'] },
    { id: 's3', title: 'Fast and slow', narration: 'Watch the speed of the bob. It is fastest at O, the lowest point. At A and at B it stops for a moment, and then it turns back.', show: ['speed', 'flashA', 'flashB', 'fastNote'] },
    { id: 's4', title: 'Energy trades places', narration: 'At A and B the bob is highest, so all its energy is energy of height. At O all of it is energy of motion. The two trade places again and again, but the total stays the same.', show: ['eMove', 'eHigh', 'eSumHigh', 'eSumMove', 'lowLine', 'hBar', 'tradeNote'], hide: ['fastNote', 'flashA', 'flashB'] },
    { id: 's5', title: 'A shorter string', narration: 'Now the string is only a quarter as long: 25 centimetres. The period is half as long: 1 second. A shorter pendulum swings faster.', set: { L: 0.25 }, show: ['lCard', 'ring', 'lawRing'], hide: ['tradeNote'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to change the length of the string. Watch the period change, and check it against the table.', set: { L: 0.5 }, show: ['tryNote'], hide: ['lawRing'] },
  ],
  interactions: [{ type: 'slider', var: 'L', label: 'Length of the string' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
