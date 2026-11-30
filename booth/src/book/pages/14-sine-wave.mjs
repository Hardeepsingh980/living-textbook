// Page: the circle that draws a wave. A point goes round the printed circle, one turn in 4 seconds. Its height is
// carried across to the graph on the right and traces the printed sine curve; its sideways distance is carried down
// to the graph below and traces the cosine curve. Two sliders: the size of the circle and the turns in 4 seconds.
import { frame, tag, SUBJECTS } from '../frame.mjs';

export const id = 'sine-wave';
const S = SUBJECTS.maths;
const O = { x: 240, y: 528 }, R = 116;      // the circle: its radius is 1
const X0 = 480, Y0 = 742, PS = 100;         // where the two graphs begin, and page units for one second
const TURN = 4;                             // seconds for one turn (printed)
const SIN = '#e63946', COS = '#2a6cdf';
const f1 = (v) => Number(v.toFixed(1));
const N = 48;
const sinCurve = Array.from({ length: N + 1 }, (_, k) => { const s = (k / N) * TURN; return `${f1(X0 + PS * s)},${f1(O.y - R * Math.sin((Math.PI / 2) * s))}`; }).join(' ');
const cosCurve = Array.from({ length: N + 1 }, (_, k) => { const s = (k / N) * TURN; return `${f1(O.x + R * Math.cos((Math.PI / 2) * s))},${f1(Y0 + PS * s)}`; }).join(' ');
const TBL = { x: 450, y: 772, w: 480, rh: 34 }, NOTE = { x: 450, y: 1000, w: 480, h: 142 };
const rows = [[0, '0°', '0', '1'], [1, '90°', '1', '0'], [2, '180°', '0', '−1'], [3, '270°', '−1', '0'], [4, '360°', '0', '1']];
const cols = [42, 132, 256, 404];

const figure = `
<rect x="${X0}" y="${O.y - R}" width="${PS * TURN}" height="${R * 2}" fill="#fafcff" stroke="#c9d3e3" stroke-width="1.2"/>
<g stroke="#d5dceb" stroke-width="1.2">${[1, 2, 3].map((s) => `<path d="M${X0 + PS * s} ${O.y - R} V${O.y + R}"/>`).join('')}<path d="M${X0} ${O.y - R / 2} H${X0 + PS * TURN} M${X0} ${O.y + R / 2} H${X0 + PS * TURN}"/></g>
<path d="M${X0} ${O.y - R - 22} V${O.y + R + 12} M${X0 - 8} ${O.y} H${X0 + PS * TURN + 30}" stroke="#333" stroke-width="1.8" fill="none"/>
<path d="M${X0 + PS * TURN + 38} ${O.y} l-12 -6 v12 z M${X0} ${O.y - R - 30} l-6 12 h12 z" fill="#333"/>
<polyline points="${sinCurve}" fill="none" stroke="#eda3aa" stroke-width="2.4"/>
${[0, 1, 2, 3, 4].map((s) => `<circle cx="${X0 + PS * s}" cy="${f1(O.y - R * Math.sin((Math.PI / 2) * s))}" r="4.5" fill="#fff" stroke="${SIN}" stroke-width="1.8"/>`).join('')}
${[['1', -R], ['0.5', -R / 2], ['0', 0], ['−0.5', R / 2], ['−1', R]].map(([s, dy]) => tag(X0 - 12, O.y + dy + 6, s, 'text-anchor="end" font-size="17"')).join('')}
${[1, 2, 3, 4].map((s) => tag(X0 + PS * s, O.y + R + 26, `${s} s`, 'text-anchor="middle" font-size="17"')).join('')}
${tag(X0 + PS * TURN - 10, O.y - R + 24, 'height of the point', `text-anchor="end" font-size="17" font-weight="700" style="fill:${SIN}"`)}
${tag(X0 + PS * TURN + 40, O.y + 26, 'time', 'text-anchor="end" font-size="17" font-style="italic"')}

<rect x="${O.x - R}" y="${Y0}" width="${R * 2}" height="${PS * TURN}" fill="#fafcff" stroke="#c9d3e3" stroke-width="1.2"/>
<g stroke="#d5dceb" stroke-width="1.2">${[1, 2, 3].map((s) => `<path d="M${O.x - R} ${Y0 + PS * s} H${O.x + R}"/>`).join('')}<path d="M${O.x - R / 2} ${Y0} V${Y0 + PS * TURN} M${O.x + R / 2} ${Y0} V${Y0 + PS * TURN}"/></g>
<path d="M${O.x - R - 12} ${Y0} H${O.x + R + 22} M${O.x} ${Y0 - 8} V${Y0 + PS * TURN + 2}" stroke="#333" stroke-width="1.8" fill="none"/>
<path d="M${O.x + R + 30} ${Y0} l-12 -6 v12 z" fill="#333"/>
<polyline points="${cosCurve}" fill="none" stroke="#9dbdf2" stroke-width="2.4"/>
${[0, 1, 2, 3, 4].map((s) => `<circle cx="${f1(O.x + R * Math.cos((Math.PI / 2) * s))}" cy="${Y0 + PS * s}" r="4.5" fill="#fff" stroke="${COS}" stroke-width="1.8"/>`).join('')}
${[['−1', -R], ['0', 0], ['1', R]].map(([s, dx]) => tag(O.x + dx + (s === '0' ? 12 : 0), Y0 - 14, s, 'text-anchor="middle" font-size="17"')).join('')}
${[1, 2, 3, 4].map((s) => tag(O.x - R - 14, Y0 + PS * s + 6, `${s} s`, 'text-anchor="end" font-size="17"')).join('')}
${tag(O.x - R + 8, Y0 + 26, 'sideways', `font-size="17" font-weight="700" style="fill:${COS}"`)}${tag(O.x - R + 8, Y0 + 48, 'distance', `font-size="17" font-weight="700" style="fill:${COS}"`)}

<path d="M${O.x - R - 14} ${O.y} H${O.x + R + 14} M${O.x} ${O.y - R - 14} V${O.y + R + 14}" stroke="#8f99a8" stroke-width="1.4" stroke-dasharray="7 5"/>
<circle cx="${O.x}" cy="${O.y}" r="${R}" fill="none" stroke="#2b2b2b" stroke-width="2.4"/>
<g stroke="#2b2b2b" stroke-width="1.6">${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, r0 = i % 3 === 0 ? R - 9 : R - 5, r1 = i % 3 === 0 ? R + 9 : R + 5; return `<path d="M${f1(O.x + r0 * Math.cos(a))} ${f1(O.y - r0 * Math.sin(a))} L${f1(O.x + r1 * Math.cos(a))} ${f1(O.y - r1 * Math.sin(a))}"/>`; }).join('')}</g>
<circle cx="${O.x}" cy="${O.y}" r="4" fill="#2b2b2b"/>
${tag(O.x + R + 14, O.y - 10, '0°', 'font-size="18" font-weight="700"')}${tag(O.x + 10, O.y - R - 14, '90°', 'font-size="18" font-weight="700"')}
${tag(O.x - R - 14, O.y - 10, '180°', 'text-anchor="end" font-size="18" font-weight="700"')}${tag(O.x + 10, O.y + R + 28, '270°', 'font-size="18" font-weight="700"')}
${[30, 60, 120, 150, 210, 240, 300, 330].map((d) => { const a = (d * Math.PI) / 180; return tag(f1(O.x + (R + 26) * Math.cos(a)), f1(O.y - (R + 26) * Math.sin(a) + 5), `${d}°`, 'text-anchor="middle" font-size="13" style="fill:#555"'); }).join('')}
${tag(O.x - 62, O.y + 24, 'radius = 1', 'text-anchor="middle" font-size="16" style="fill:#555"')}

<rect x="${TBL.x}" y="${TBL.y}" width="${TBL.w}" height="${38 + TBL.rh * 5}" fill="#fff" stroke="${S.ink}" stroke-width="1.6"/>
<rect x="${TBL.x}" y="${TBL.y}" width="${TBL.w}" height="38" fill="${S.ink}"/>
${['Time', 'Angle', 'Height (sin)', 'Sideways (cos)'].map((s, i) => tag(TBL.x + cols[i], TBL.y + 26, s, 'text-anchor="middle" font-size="17" font-weight="700" style="fill:#fff"')).join('')}
${rows.map((r, i) => { const y = TBL.y + 38 + i * TBL.rh; return `${i ? `<path d="M${TBL.x} ${y} H${TBL.x + TBL.w}" stroke="${S.ink}" stroke-width="0.8"/>` : ''}${tag(TBL.x + cols[0], y + 24, `${r[0]} s`, 'text-anchor="middle"')}${tag(TBL.x + cols[1], y + 24, r[1], 'text-anchor="middle"')}${tag(TBL.x + cols[2], y + 24, r[2], `text-anchor="middle" font-weight="700" style="fill:${SIN}"`)}${tag(TBL.x + cols[3], y + 24, r[3], `text-anchor="middle" font-weight="700" style="fill:${COS}"`)}`; }).join('')}
<path d="M${TBL.x + 84} ${TBL.y + 38} V${TBL.y + 38 + TBL.rh * 5} M${TBL.x + 180} ${TBL.y + 38} V${TBL.y + 38 + TBL.rh * 5} M${TBL.x + 332} ${TBL.y + 38} V${TBL.y + 38 + TBL.rh * 5}" stroke="${S.ink}" stroke-width="0.8"/>
<rect x="${NOTE.x}" y="${NOTE.y}" width="${NOTE.w}" height="${NOTE.h}" fill="${S.wash}" stroke="${S.ink}" stroke-width="1.6"/>
${tag(NOTE.x + 18, NOTE.y + 30, 'height = radius × sin(angle)', `font-size="19" font-weight="700" style="fill:${SIN}"`)}
${tag(NOTE.x + 18, NOTE.y + 58, 'sideways distance = radius × cos(angle)', `font-size="19" font-weight="700" style="fill:${COS}"`)}
${tag(NOTE.x + 18, NOTE.y + 92, '<tspan font-weight="700">Amplitude:</tspan> the greatest height of a wave.', 'font-size="18"')}
${tag(NOTE.x + 18, NOTE.y + 121, '<tspan font-weight="700">Frequency:</tspan> the number of turns in each second.', 'font-size="18"')}
`;

export const head = {
  n: 14, subject: 'maths', chapter: 'Sine and cosine', title: 'The circle that draws a wave',
  intro: 'A point goes round a circle of radius 1. One turn takes 4 seconds. The height of the point above the centre line is the <b>sine</b> of the angle that it has turned. Its sideways distance from the centre is the <b>cosine</b>.',
  caption: 'A point on a circle, and the two waves that its height and its sideways distance draw', captionY: 1184,
  think: 'The point has turned 180°. What is its height now? What is its sideways distance from the centre?', thinkY: 1208, thinkH: 96,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const hex = (h) => { const f = (n) => { const k = (n + h / 30) % 12, c = 0.5 - 0.42 * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(255 * c).toString(16).padStart(2, '0'); }; return `#${f(0)}${f(8)}${f(4)}`; };
const M = 64;                                      // points of each traced wave
const tk = (k) => ((k / (M - 1)) * TURN).toFixed(4);
const samples = Array.from({ length: 11 }, (_, i) => ({ i, s: ((i + 1) / 3).toFixed(4), col: hex(i * 30 + 10) }));  // a bead every third of a second
const ids = (list) => list.map((e) => e.id);
const ring = (name, x, y, col, ph) => ({ id: name, type: 'shape', shape: 'circle', x: `${x} - (16 + 5*sin(t*5 + ${ph}))`, y: `${y} - (16 + 5*sin(t*5 + ${ph}))`, w: `32 + 10*sin(t*5 + ${ph})`, stroke: col, strokeW: 5, z: 50, hidden: true });

const beads = samples.map((m) => ({ id: `bead${m.i}`, type: 'shape', shape: 'circle', x: `${O.x} + RA*cos(w*${m.s}) - 9`, y: `${O.y} - RA*sin(w*${m.s}) - 9`, w: 18, fill: m.col, stroke: '#ffffff', strokeW: 2, visible: `tau > ${m.s}`, z: 30, hidden: true }));
const sinBars = samples.map((m) => ({ id: `sb${m.i}`, type: 'shape', shape: 'line', points: [[`${X0} + ${PS}*${m.s}`, O.y], [`${X0} + ${PS}*${m.s}`, `${O.y} - RA*sin(w*${m.s})`]], stroke: m.col, strokeW: 7, visible: `tau > ${m.s}`, z: 15, hidden: true }));
const cosBars = samples.map((m) => ({ id: `cb${m.i}`, type: 'shape', shape: 'line', points: [[O.x, `${Y0} + ${PS}*${m.s}`], [`${O.x} + RA*cos(w*${m.s})`, `${Y0} + ${PS}*${m.s}`]], stroke: m.col, strokeW: 7, visible: `tau > ${m.s}`, z: 15, hidden: true }));
const sineParts = ['heightBar', 'vShadow', 'sinCard', ...ids(beads), ...ids(sinBars)];
const peakParts = ['ringTop', 'ringPeak', 'ringBottom', 'ringTrough', 'peakCard', 'troughCard'];
const cosParts = ['sideBar', 'hShadow', 'cosLink', 'cosPen', 'cosPenGlow', 'cosTrace', 'cosCard', ...ids(cosBars)];

export const scene = {
  kind: 'simulation', title: 'The circle that draws a wave', lang: 'en',
  vars: [
    { id: 'A', label: 'Size of the circle (amplitude)', min: 0.25, max: 1, init: 1, step: 0.25 },
    { id: 'n', label: 'Turns in 4 seconds (frequency)', min: 1, max: 3, init: 1, step: 1 },
  ],
  derived: [
    { id: 'tau', expr: `mod(t, ${TURN})`, label: 'Time', unit: 's' },
    { id: 'w', expr: `n*pi/2` },                         // angle (radians) for each second
    { id: 'th', expr: 'w*tau' },
    { id: 'RA', expr: `${R}*A` },
    { id: 'px', expr: `${O.x} + RA*cos(th)` },
    { id: 'py', expr: `${O.y} - RA*sin(th)` },
    { id: 'deg', expr: 'mod(th*180/pi, 360)', label: 'Angle', unit: '°' },
    { id: 'sn', expr: 'round(sin(th)*100)/100 + 0', label: 'sin of the angle' },
    { id: 'cs', expr: 'round(cos(th)*100)/100 + 0', label: 'cos of the angle' },
    { id: 'penx', expr: `${X0} + ${PS}*tau` },
    { id: 'peny', expr: `${Y0} + ${PS}*tau` },
    { id: 'freq', expr: `n/${TURN}`, label: 'Frequency', unit: 'turns each second' },
  ],
  elements: [
    // the circle as the sliders make it, the angle turned so far, the radius and the point
    { id: 'ringNow', type: 'shape', shape: 'circle', x: `${O.x} - RA`, y: `${O.y} - RA`, w: '2*RA', stroke: '#27508f', strokeW: 5, opacity: 0.85, z: 10 },
    { id: 'wedge', type: 'shape', shape: 'polygon', points: [[O.x, O.y], ...Array.from({ length: 25 }, (_, j) => { const a = ((j / 24) * 2 * Math.PI).toFixed(4); return [`${O.x} + 40*cos(min(${a}, mod(th, 2*pi)))`, `${O.y} - 40*sin(min(${a}, mod(th, 2*pi)))`]; })], fill: 'rgba(255,196,0,0.55)', stroke: '#d99a00', strokeW: 3.5, z: 12 },
    { id: 'radius', type: 'shape', shape: 'line', points: [[O.x, O.y], ['px', 'py']], stroke: '#2b2b2b', strokeW: 5, z: 34 },
    // the height is carried across to the graph, and draws the wave there
    { id: 'sinLink', type: 'shape', shape: 'line', points: [['px', 'py'], ['penx', 'py']], stroke: SIN, strokeW: 3.5, opacity: 0.55, z: 18 },
    { id: 'sinTrace', type: 'shape', shape: 'line', points: Array.from({ length: M }, (_, k) => [`${X0} + ${PS}*min(${tk(k)}, tau)`, `${O.y} - RA*sin(w*min(${tk(k)}, tau))`]), stroke: SIN, strokeW: 7, z: 20 },
    { id: 'sinPenGlow', type: 'shape', shape: 'circle', x: 'penx - 22', y: 'py - 22', w: 44, fill: 'rgba(230,57,70,0.35)', glow: true, z: 21 },
    { id: 'sinPen', type: 'shape', shape: 'circle', x: 'penx - 10', y: 'py - 10', w: 20, fill: SIN, z: 22 },
    // sine: the height bar, a shadow on the upright line, beads on the circle and bars of the same height on the graph
    { id: 'heightBar', type: 'shape', shape: 'line', points: [['px', O.y], ['px', 'py']], stroke: SIN, strokeW: 8, z: 32, hidden: true },
    { id: 'vShadow', type: 'shape', shape: 'circle', x: O.x - 8, y: 'py - 8', w: 16, fill: SIN, z: 33, hidden: true },
    ...sinBars, ...beads,
    { id: 'sinCard', type: 'label', text: 'sin = {sn:0.01}', x: 800, y: 362, size: 28, weight: 'bold', bg: '#ffe1e1', z: 60, hidden: true },
    ring('ringTop', `${O.x}`, `${O.y} - RA`, SIN, 0), ring('ringPeak', `${X0} + ${PS}/n`, `${O.y} - RA`, SIN, 0),
    ring('ringBottom', `${O.x}`, `${O.y} + RA`, '#7b2cbf', 3.14), ring('ringTrough', `${X0} + ${PS * 3}/n`, `${O.y} + RA`, '#7b2cbf', 3.14),
    { id: 'peakCard', type: 'label', text: 'sin 90° = 1', x: `${X0} + ${PS}/n + 6`, y: `${O.y} - RA - 50`, size: 26, bg: '#ffe1e1', z: 61, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.4 }] },
    { id: 'troughCard', type: 'label', text: 'sin 270° = −1', x: `${X0} + ${PS * 3}/n`, y: `${O.y} + RA + 52`, size: 26, bg: '#ecdcfa', z: 61, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.4, delay: 0.5 }] },
    // cosine: the shadow on the level line, carried down to the lower graph
    { id: 'sideBar', type: 'shape', shape: 'line', points: [[O.x, O.y], ['px', O.y]], stroke: COS, strokeW: 8, z: 32, hidden: true },
    { id: 'cosLink', type: 'shape', shape: 'line', points: [['px', 'py'], ['px', 'peny']], stroke: COS, strokeW: 3.5, opacity: 0.55, z: 18, hidden: true },
    ...cosBars,
    { id: 'cosTrace', type: 'shape', shape: 'line', points: Array.from({ length: M }, (_, k) => [`${O.x} + RA*cos(w*min(${tk(k)}, tau))`, `${Y0} + ${PS}*min(${tk(k)}, tau)`]), stroke: COS, strokeW: 7, z: 20, hidden: true },
    { id: 'cosPenGlow', type: 'shape', shape: 'circle', x: 'px - 22', y: 'peny - 22', w: 44, fill: 'rgba(42,108,223,0.35)', glow: true, z: 21, hidden: true },
    { id: 'cosPen', type: 'shape', shape: 'circle', x: 'px - 10', y: 'peny - 10', w: 20, fill: COS, z: 22, hidden: true },
    { id: 'hShadow', type: 'shape', shape: 'circle', x: 'px - 9', y: O.y - 9, w: 18, fill: COS, z: 36, hidden: true },
    { id: 'cosCard', type: 'label', text: 'cos = {cs:0.01}', x: 590, y: 362, size: 28, weight: 'bold', bg: '#dbe7f7', z: 60, hidden: true },
    // the point itself, and the angle that rides round with it
    { id: 'pGlow', type: 'shape', shape: 'circle', x: 'px - 26', y: 'py - 26', w: 52, fill: 'rgba(255,170,0,0.45)', glow: true, z: 38 },
    { id: 'point', type: 'shape', shape: 'circle', x: 'px - 12', y: 'py - 12', w: 24, fill: '#ff9f1c', stroke: '#2b2b2b', strokeW: 2, z: 40 },
    { id: 'angleTag', type: 'label', text: '{deg:0}°', x: `${O.x} + (RA + 52)*cos(th)`, y: `${O.y} - (RA + 44)*sin(th)`, size: 26, bg: '#fff9c4', z: 62 },
    { id: 'ampCard', type: 'label', text: 'radius {A:0.01}: the wave is {A:0.01} high', x: 690, y: 710, size: 26, bg: '#fff9c4', z: 63, hidden: true },
    { id: 'freqCard', type: 'label', text: '{n:0} turns in 4 seconds: {n:0} waves', x: 690, y: 710, size: 26, bg: '#e2f5e3', z: 63, hidden: true },
  ],
  steps: [
    { id: 's1', title: 'The circle draws a wave', narration: 'A point goes round this circle. One turn takes four seconds. A line carries the height of the point across to the graph, and there the height draws a wave.',
      set: { A: 1, n: 1 }, hide: [...sineParts, ...peakParts, ...cosParts, 'ampCard', 'freqCard'] },
    { id: 's2', title: 'The height is the sine', narration: 'The height of the point above the centre line is the sine of the angle. Each coloured bead on the circle has a bar of the same height on the graph.',
      show: sineParts },
    { id: 's3', title: 'Up to 1, down to minus 1', narration: 'At 90 degrees the point is at the top, and the sine is 1. At 270 degrees it is at the bottom, and the sine is minus 1. After one full turn the wave starts again.',
      show: peakParts },
    { id: 's4', title: 'The cosine', narration: 'Now look at the blue shadow of the point on the level line. Its distance from the centre is the cosine. It draws the same wave on the lower graph, but it starts at 1.',
      show: cosParts, hide: [...peakParts, 'heightBar', 'vShadow'] },
    { id: 's5', title: 'A smaller circle', narration: 'Make the circle half as big. Both waves are now half as high. The greatest height of a wave is called its amplitude.',
      set: { A: 0.5 }, show: ['ampCard', 'heightBar'] },
    { id: 's6', title: 'Turn faster', narration: 'Now the point turns twice in four seconds, so two waves fit on the graph. More turns in each second is a higher frequency. Drag the sliders and try.',
      set: { A: 1, n: 2 }, show: ['freqCard'], hide: ['ampCard'] },
  ],
  interactions: [{ type: 'slider', var: 'A', label: 'Size of the circle (amplitude)' }, { type: 'slider', var: 'n', label: 'Turns in 4 seconds (frequency)' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s4', name: 'ding' }] },
};
