// Page: two kinds of waves. Above, a wave on a rope: the printed hand shakes the rope, the wave runs along it, and the
// printed red ribbon only goes up and down. Below, sound in air: the printed cone of a speaker pushes the air, and
// columns of particles bunch and spread about their printed places of rest. Sliders set amplitude and wavelength.
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'waves';
const INK = SUBJECTS.physics.ink, WASH = SUBJECTS.physics.wash;
const X0 = 150, X1 = 930;            // the rope and the air, from the hand or the speaker to the edge of the drawing
const M = 200;                       // page units for one metre of rope
const SPEED = 1.2;                   // the speed of the wave, m/s
const LAM0 = 1.2, AMP0 = 30;         // the printed wave: wavelength in m, amplitude in cm (1 cm is 2 page units)
const Y0 = 528;                      // the rope at rest
const YC = 790, TUBE = 70;           // the middle of the air, and half its height
const RIB = X0 + 1.25 * LAM0 * M;    // the ribbon sits on a crest of the printed wave
const NCOL = 28, GAP = (X1 - X0 - 12) / NCOL, DOT = 7, ROWS = [-48, -24, 0, 24, 48];
const colX = (i) => X0 + 20 + i * GAP, colDy = (i) => (i % 2 ? 12 : 0);
const MARK = 11;                     // the column of air that is painted red
const f1 = (v) => Number(v.toFixed(1));
const BLUE = '#1d6fd6', RED = '#e63946', ROPE = '#8a5a2b';
const wave = (x, lam = LAM0 * M, a = AMP0 * 2) => Y0 - a * Math.sin((2 * Math.PI * (x - X0)) / lam);

const ropePrint = (xa, xb) => `<path d="M${Array.from({ length: Math.round((xb - xa) / 4) + 1 }, (_, i) => { const x = xa + ((xb - xa) * i) / Math.round((xb - xa) / 4); return `${f1(x)} ${f1(wave(x))}`; }).join(' L')}" fill="none" stroke="#b98a52" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/>`;
// the two small drawings that name the parts
const KEY = { y: 936, h: 164 };
const kWave = (x) => 1040 - 30 * Math.sin((2 * Math.PI * (x - 100)) / 140);
const kDots = Array.from({ length: 22 }, (_, i) => { const x = 546 + i * 16.4; return x + 6.2 * Math.cos((2 * Math.PI * (x - 546)) / 150); });

const figure = `
${tag(70, 384, 'A wave on a rope: speed 1.2 m/s, amplitude 30 cm', 'font-weight="700" font-size="18"')}
<path d="M${X0 + 8} ${Y0} H${X1}" stroke="#9aa3ad" stroke-width="1.5" stroke-dasharray="8 7"/>
${tag(690, Y0 + 20, 'rest line', 'text-anchor="middle" font-size="14" fill="#666"')}
${ropePrint(X0 + 8, RIB - 26)}${ropePrint(RIB + 26, X1)}
<path d="M${X0} 632 H${X1}" stroke="#222" stroke-width="1.6"/>
${Array.from({ length: 20 }, (_, i) => { const x = X0 + i * 40, big = i % 5 === 0; return `<path d="M${x} 632 v${big ? 11 : 6}" stroke="#222" stroke-width="${big ? 2 : 1.2}"/>${big ? tag(x, 660, i === 0 ? '0' : `${i / 5} m`, 'text-anchor="middle" font-size="15"') : ''}`; }).join('')}
<!-- the hand (nothing touches it, so that it can be lifted off the page) -->
<rect x="84" y="${Y0 - 17}" width="24" height="34" rx="4" fill="#3f6fb5" stroke="#222" stroke-width="2"/>
<rect x="104" y="${Y0 - 22}" width="42" height="44" rx="15" fill="#f0c39a" stroke="#222" stroke-width="2"/>
<path d="M118 ${Y0 - 21} v15 M128 ${Y0 - 22} v16 M137 ${Y0 - 20} v14 M110 ${Y0 + 6} q16 9 34 2" fill="none" stroke="#222" stroke-width="1.6"/>
<path d="M146 ${Y0} h5" stroke="${ROPE}" stroke-width="6" stroke-linecap="round"/>
<!-- the ribbon -->
<path d="M${RIB} ${Y0 - 60} l-18 -10 v20 z M${RIB} ${Y0 - 60} l18 -10 v20 z M${RIB - 1} ${Y0 - 58} l-8 20 h7 z M${RIB + 1} ${Y0 - 58} l8 20 h-7 z" fill="#e63946" stroke="#7a1420" stroke-width="1.6" stroke-linejoin="round"/>
<circle cx="${RIB}" cy="${Y0 - 60}" r="6" fill="#b3202c" stroke="#7a1420" stroke-width="1.6"/>
<!-- sound -->
${tag(70, 696, 'A sound wave in air, drawn in slow motion', 'font-weight="700" font-size="18"')}
<rect x="${X0 + 4}" y="${YC - TUBE}" width="${X1 - X0 - 4}" height="${2 * TUBE}" fill="#f6fafd"/>
<path d="M${X0 + 4} ${YC - TUBE} H${X1} M${X0 + 4} ${YC + TUBE} H${X1}" stroke="#333" stroke-width="2.5"/>
<g fill="#b9c8d8">${Array.from({ length: NCOL }, (_, i) => ROWS.map((r) => `<circle cx="${f1(colX(i))}" cy="${YC + r + colDy(i)}" r="4.5"/>`).join('')).join('')}</g>
<rect x="80" y="${YC - 36}" width="22" height="72" rx="3" fill="#3a3f47" stroke="#222" stroke-width="2"/>
<path d="M112 ${YC - 14} L144 ${YC - 56} V${YC + 56} L112 ${YC + 14} z" fill="#7d8793" stroke="#222" stroke-width="2" stroke-linejoin="round"/>
<path d="M120 ${YC - 22} V${YC + 22} M130 ${YC - 36} V${YC + 36}" stroke="#222" stroke-width="1.2"/>
${tag(91, YC + 74, 'speaker', 'text-anchor="middle" font-size="14" fill="#444"')}
${tag(X1, YC + TUBE + 20, 'grey dots: the air at rest', 'text-anchor="end" font-size="14" fill="#666"')}
<!-- the two keys -->
<rect x="70" y="${KEY.y - 20}" width="420" height="${KEY.h + 20}" fill="#fff" stroke="${INK}" stroke-width="1.5"/><rect x="510" y="${KEY.y - 20}" width="420" height="${KEY.h + 20}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
${tag(86, KEY.y + 6, 'TRANSVERSE', 'font-weight="700" font-size="16" letter-spacing="1.5" fill="' + INK + '"')}${tag(232, KEY.y + 6, 'rope moves across the path', 'font-size="14"')}
${tag(526, KEY.y + 6, 'LONGITUDINAL', 'font-weight="700" font-size="16" letter-spacing="1.5" fill="' + INK + '"')}${tag(702, KEY.y + 6, 'air moves along the path', 'font-size="14"')}
<path d="M96 1040 H420" stroke="#9aa3ad" stroke-width="1.2" stroke-dasharray="6 5"/>
<path d="M${Array.from({ length: 81 }, (_, i) => `${100 + i * 4} ${f1(kWave(100 + i * 4))}`).join(' L')}" fill="none" stroke="${ROPE}" stroke-width="3.5"/>
<path d="M135 998 H275" stroke="#222" stroke-width="1.5"/><path d="M135 998 l9 -5 v10 z M275 998 l-9 -5 v10 z" fill="#222"/>
${tag(205, 990, 'wavelength λ', 'text-anchor="middle" font-size="15"')}
<path d="M415 1040 V1010" stroke="#222" stroke-width="1.5"/><path d="M415 1010 l-5 9 h10 z M415 1040 l-5 -9 h10 z" fill="#222"/>
${tag(484, 1000, 'amplitude', 'text-anchor="end" font-size="13"')}
<circle cx="135" cy="1010" r="4" fill="${RED}"/><circle cx="205" cy="1070" r="4" fill="${BLUE}"/>
${tag(126, 1004, 'crest', 'text-anchor="end" font-size="15" fill="' + RED + '" font-weight="700"')}${tag(205, 1092, 'trough', 'text-anchor="middle" font-size="15" fill="' + BLUE + '" font-weight="700"')}
<g fill="#4a6fa5">${kDots.map((x) => [1004, 1022, 1040].map((y) => `<circle cx="${f1(x)}" cy="${y}" r="4"/>`).join('')).join('')}</g>
${[0, 1, 2].map((n) => { const x = 546 + 37.5 + n * 150; return x > 900 ? '' : `<path d="M${x - 22} 1056 v7 h44 v-7" fill="none" stroke="${RED}" stroke-width="1.8"/>${tag(x, 1082, 'C', 'text-anchor="middle" font-size="16" font-weight="700" fill="' + RED + '"')}`; }).join('')}
${[0, 1].map((n) => { const x = 546 + 112.5 + n * 150; return `<path d="M${x - 22} 1056 v7 h44 v-7" fill="none" stroke="${BLUE}" stroke-width="1.8"/>${tag(x, 1082, 'R', 'text-anchor="middle" font-size="16" font-weight="700" fill="' + BLUE + '"')}`; }).join('')}
<path d="M583.5 986 H733.5" stroke="#222" stroke-width="1.5"/><path d="M583.5 986 l9 -5 v10 z M733.5 986 l-9 -5 v10 z" fill="#222"/>
${tag(658.5, 980, 'wavelength λ', 'text-anchor="middle" font-size="15"')}
${tag(772, 976, 'C: compression', 'font-size="14" fill="' + RED + '"')}${tag(772, 993, 'R: rarefaction', 'font-size="14" fill="' + BLUE + '"')}
<!-- the law -->
<rect x="70" y="1110" width="860" height="40" fill="${WASH}" stroke="${INK}" stroke-width="1.5"/>
${text(92, 1137, 'speed = frequency × wavelength', 19)}${text(430, 1137, '<tspan font-style="italic">v</tspan> = <tspan font-style="italic">f</tspan> × <tspan font-style="italic">λ</tspan>', 21, 'font-weight="700"')}${text(560, 1137, 'On this rope: 1.2 m/s = 1 Hz × 1.2 m', 19)}
`;

export const head = {
  n: 5, subject: 'physics', chapter: 'Waves and sound', title: 'Two kinds of waves',
  intro: 'A wave carries energy from place to place, but the matter it travels through stays where it is. In a <b>transverse wave</b> each piece moves across the path of the wave, like a rope going up and down. In a <b>longitudinal wave</b> each piece moves to and fro along the path, like the air in a sound wave.',
  caption: 'A wave on a rope, a sound wave in air, and the words for the parts of a wave', captionY: 1176,
  think: 'The rope wave keeps its speed of 1.2 m/s. If you make the wavelength 0.6 m, how many waves leave the hand each second?', thinkY: 1196, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const NR = 64, ropeX = (j) => f1(X0 + (j * (X1 - X0)) / (NR - 1));
const ropeY = (dx) => `${Y0} - Ap*sin(k*${f1(dx)} - w*t)`;
const colPoints = (i) => { const xi = colX(i), ys = ROWS.map((r) => YC + r + colDy(i)), d = DOT, q = f1(DOT * 0.7);
  const X = (dx) => `${f1(xi + dx)} + sa*cos(k*${f1(xi - X0)} - w*t)`; const pts = [];
  for (const y of ys) pts.push([X(0), y - d], [X(q), y - q], [X(d), y], [X(q), y + q], [X(0), y + d]);
  for (let j = ys.length - 1; j >= 0; j--) { const y = ys[j]; pts.push([X(-q), y + q], [X(-d), y], [X(-q), y - q], [X(0), y - d]); if (j > 0) pts.push([X(0), ys[j - 1] + d]); }
  return pts; };
const crest = (n) => `${X0} + p + lamP*${0.25 + n}`, trough = (n) => `${X0} + p + lamP*${0.75 + n}`;
const cl = (e) => `clamp(${e}, ${X0 + 6}, ${X1})`;
const yTop = `${Y0} - Ap`, yBot = `${Y0} + Ap`;
const markX = `${f1(colX(MARK))} + sa*cos(k*${f1(colX(MARK) - X0)} - w*t)`;

export const scene = {
  kind: 'simulation', title: 'Two kinds of waves', lang: 'en',
  vars: [
    { id: 'lam', label: 'Wavelength', min: 0.6, max: 1.8, init: LAM0, step: 0.1, unit: 'm' },
    { id: 'amp', label: 'Amplitude', min: 10, max: 40, init: AMP0, step: 5, unit: 'cm' },
  ],
  derived: [
    { id: 'lamP', expr: `${M}*lam` },
    { id: 'Ap', expr: '2*amp' },
    { id: 'k', expr: '2*pi/lamP' },
    { id: 'w', expr: `k*${SPEED * M}` },
    { id: 'f', expr: `${SPEED}/lam`, label: 'Frequency', unit: 'Hz' },
    { id: 'p', expr: `mod(${SPEED * M}*t, lamP)` },          // how far the wave has run since a crest last left the hand's side
    { id: 'sa', expr: 'min(0.3*Ap, 0.13*lamP)' },            // how far a particle of air goes to each side
  ],
  assets: [
    { id: 'cut_hand', type: 'crop', box: [78, Y0 - 28, 155, Y0 + 28], tight: true },
    { id: 'cut_ribbon', type: 'crop', box: [RIB - 23, Y0 - 76, RIB + 23, Y0 - 34], tight: true },
    { id: 'cut_cone', type: 'crop', box: [107, YC - 59, 149, YC + 59], tight: true },
  ],
  elements: [
    // ---- the rope ----
    { id: 'topLine', type: 'shape', shape: 'line', points: [[X0, yTop], [X1, yTop]], stroke: RED, strokeW: 2, opacity: 0.35, hidden: true, z: 0 },
    { id: 'botLine', type: 'shape', shape: 'line', points: [[X0, yBot], [X1, yBot]], stroke: BLUE, strokeW: 2, opacity: 0.35, hidden: true, z: 0 },
    { id: 'ropeGlow', type: 'shape', shape: 'line', points: Array.from({ length: 32 }, (_, j) => [ropeX(j * 2), ropeY(ropeX(j * 2) - X0)]), stroke: '#ffb703', strokeW: 16, opacity: 0.3, glow: true, z: 1 },
    { id: 'rope', type: 'shape', shape: 'line', points: Array.from({ length: NR }, (_, j) => [ropeX(j), ropeY(ropeX(j) - X0)]), stroke: ROPE, strokeW: 7, z: 2 },
    { id: 'runArrow', type: 'shape', shape: 'arrow', points: [[`${X0} + 60 + p*2.4`, 606], [`${X0} + 170 + p*2.4`, 606]], stroke: '#ff7a00', strokeW: 6, opacity: '0.9 - 0.5*p/lamP', z: 3 },
    { id: 'ribGuideUp', type: 'shape', shape: 'arrow', points: [[RIB, Y0], [RIB, `${yTop} - 22`]], stroke: RED, strokeW: 3, opacity: 0.6, hidden: true, z: 1 },
    { id: 'ribGuideDown', type: 'shape', shape: 'arrow', points: [[RIB, Y0], [RIB, `${yBot} + 22`]], stroke: RED, strokeW: 3, opacity: 0.6, hidden: true, z: 1 },
    { id: 'ribRing', type: 'shape', shape: 'circle', x: `${RIB} - (30 + 5*sin(t*6))`, y: `${ropeY(RIB - X0)} - (30 + 5*sin(t*6))`, w: '2*(30 + 5*sin(t*6))', stroke: RED, strokeW: 5, opacity: '0.6 + 0.4*sin(t*6)', hidden: true, z: 3 },
    { id: 'hand', type: 'sprite', asset: 'cut_hand', x: 80, y: `${Y0} + Ap*sin(w*t) - 25`, w: 72, h: 50, z: 6, anim: [{ prop: 'opacity', from: 0.99, to: 1, dur: 0.3 }] },
    { id: 'ribbon', type: 'sprite', asset: 'cut_ribbon', x: RIB - 20, y: `${ropeY(RIB - X0)} + 5 - 18`, w: 40, h: 36, z: 7, anim: [{ prop: 'scale', from: 1, to: 1.25, dur: 0.8, ease: 'back' }] },
    // crests and troughs, marked as they travel
    ...[0, 1, 2].map((n) => ({ id: `crestDot${n}`, type: 'shape', shape: 'circle', x: `${crest(n)} - 9`, y: `${yTop} - 9`, w: 18, fill: RED, visible: `${crest(n)} < ${X1}`, hidden: true, z: 4 })),
    ...[0, 1, 2].map((n) => ({ id: `troughDot${n}`, type: 'shape', shape: 'circle', x: `${trough(n)} - 9`, y: `${yBot} - 9`, w: 18, fill: BLUE, visible: `${trough(n)} < ${X1}`, hidden: true, z: 4 })),
    { id: 'crestLbl', type: 'label', text: 'crest', x: crest(0), y: `${yTop} - 32`, size: 22, bg: '#ffe1e1', hidden: true, z: 12 },
    { id: 'troughLbl', type: 'label', text: 'trough', x: trough(0), y: `${yBot} + 26`, size: 20, bg: '#dbe7f7', hidden: true, z: 12 },
    { id: 'lamArrL', type: 'shape', shape: 'arrow', points: [[`${X0} + p + lamP*1.75`, `${yTop} - 18`], [crest(1), `${yTop} - 18`]], stroke: '#333333', strokeW: 4, hidden: true, z: 5 },
    { id: 'lamArrR', type: 'shape', shape: 'arrow', points: [[`${X0} + p + lamP*1.75`, `${yTop} - 18`], [crest(2), `${yTop} - 18`]], stroke: '#333333', strokeW: 4, hidden: true, z: 5 },
    { id: 'lamLbl', type: 'label', text: 'wavelength {lam:0.1} m', x: `min(${X0} + p + lamP*1.75, 800)`, y: `${yTop} - 38`, size: 24, bg: '#fff9c4', hidden: true, z: 12 },
    { id: 'ampArrU', type: 'shape', shape: 'arrow', points: [[896, `${Y0} - Ap/2`], [896, yTop]], stroke: '#7b2cbf', strokeW: 5, hidden: true, z: 5 },
    { id: 'ampArrD', type: 'shape', shape: 'arrow', points: [[896, `${Y0} - Ap/2`], [896, Y0]], stroke: '#7b2cbf', strokeW: 5, hidden: true, z: 5 },
    { id: 'ampLbl', type: 'label', text: 'amplitude {amp:0} cm', x: 800, y: `${yBot} + 26`, size: 20, bg: '#eadcf8', hidden: true, z: 12 },
    // ---- the air ----
    ...[-1, 0, 1, 2, 3, 4, 5, 6].map((n) => ({ id: `band${n + 1}`, type: 'shape', shape: 'polygon', points: [[cl(`${crest(n)} - lamP/7`), YC - TUBE + 3], [cl(`${crest(n)} + lamP/7`), YC - TUBE + 3], [cl(`${crest(n)} + lamP/7`), YC + TUBE - 3], [cl(`${crest(n)} - lamP/7`), YC + TUBE - 3]], fill: 'rgba(230,57,70,0.14)', hidden: true, z: 0 })),
    ...Array.from({ length: NCOL }, (_, i) => ({ id: `air${i}`, type: 'shape', shape: 'polygon', points: colPoints(i), fill: i === MARK ? '#d62828' : '#2f6fb7', hidden: true, z: i === MARK ? 3 : 2 })),
    { id: 'coneCover', type: 'shape', shape: 'rect', x: 106, y: YC - 59, w: 44, h: 118, fill: '#ffffff', layer: 'under', hidden: true, z: 0 },   // hides the printed cone: it moves too little for the app's own patch
    { id: 'cone', type: 'sprite', asset: 'cut_cone', x: '108 + sa*cos(w*t)', y: YC - 59, w: 40, h: 118, hidden: true, z: 6, anim: [{ prop: 'opacity', from: 0.99, to: 1, dur: 0.3 }] },
    { id: 'markL', type: 'shape', shape: 'arrow', points: [[f1(colX(MARK)), YC + TUBE + 18], [`${f1(colX(MARK))} - sa - 16`, YC + TUBE + 18]], stroke: RED, strokeW: 5, hidden: true, z: 5 },
    { id: 'markR', type: 'shape', shape: 'arrow', points: [[f1(colX(MARK)), YC + TUBE + 18], [`${f1(colX(MARK))} + sa + 16`, YC + TUBE + 18]], stroke: RED, strokeW: 5, hidden: true, z: 5 },
    { id: 'markRing', type: 'shape', shape: 'ellipse', x: `${markX} - 20`, y: YC - TUBE + 4, w: 40, h: 2 * TUBE - 8, stroke: RED, strokeW: 4, opacity: '0.6 + 0.4*sin(t*6)', hidden: true, z: 4 },
    { id: 'compLbl', type: 'label', text: 'compression', x: crest(0), y: YC + TUBE + 26, size: 22, bg: '#ffe1e1', hidden: true, z: 12 },
    { id: 'rareLbl', type: 'label', text: 'rarefaction', x: `min(${trough(1)}, 660)`, y: YC + TUBE + 26, size: 22, bg: '#dbe7f7', hidden: true, z: 12 },
    // notes
    { id: 'acrossNote', type: 'label', text: 'The ribbon only goes up and down', x: 640, y: 420, size: 27, bg: '#fff9c4', hidden: true, z: 12, anim: [{ prop: 'scale', from: 0.6, to: 1, dur: 0.5, ease: 'back' }] },
    { id: 'alongNote', type: 'label', text: 'The red particles only go to and fro', x: 720, y: 694, size: 22, bg: '#fff9c4', hidden: true, z: 12, anim: [{ prop: 'scale', from: 0.6, to: 1, dur: 0.5, ease: 'back' }] },
    { id: 'fCard', type: 'label', text: 'frequency = 1.2 ÷ {lam:0.1} = {f:0.1} Hz', x: 700, y: 414, size: 24, bg: '#e2f5e3', hidden: true, z: 12 },
    { id: 'tryNote', type: 'label', text: 'Drag the sliders', x: 700, y: 694, size: 22, bg: '#fff9c4', hidden: true, z: 12 },
  ],
  steps: [
    { id: 's1', title: 'A wave on a rope', narration: 'Shake one end of a long rope, and a wave runs along it. Watch the printed hand. It moves up and down, and the wave travels away from it at 1.2 metres per second.', set: { lam: LAM0, amp: AMP0 },
      hide: ['topLine', 'botLine', 'ribGuideUp', 'ribGuideDown', 'ribRing', 'crestDot0', 'crestDot1', 'crestDot2', 'troughDot0', 'troughDot1', 'troughDot2', 'crestLbl', 'troughLbl', 'lamArrL', 'lamArrR', 'lamLbl', 'ampArrU', 'ampArrD', 'ampLbl', 'band0', 'band1', 'band2', 'band3', 'band4', 'band5', 'band6', 'band7', ...Array.from({ length: NCOL }, (_, i) => `air${i}`), 'coneCover', 'cone', 'markL', 'markR', 'markRing', 'compLbl', 'rareLbl', 'acrossNote', 'alongNote', 'fCard', 'tryNote'], show: ['runArrow'] },
    { id: 's2', title: 'Across the path', narration: 'The wave travels along the rope, but the rope itself does not. Watch the red ribbon. It only goes up and down, across the path of the wave. This is a transverse wave.', show: ['ribGuideUp', 'ribGuideDown', 'ribRing', 'acrossNote'] },
    { id: 's3', title: 'The parts of a wave', narration: 'The highest points are crests, and the lowest are troughs. From one crest to the next is one wavelength: here 1.2 metres. The amplitude is how far a crest is from the rest line: here 30 centimetres.', show: ['topLine', 'botLine', 'crestDot0', 'crestDot1', 'crestDot2', 'troughDot0', 'troughDot1', 'troughDot2', 'crestLbl', 'troughLbl', 'lamArrL', 'lamArrR', 'lamLbl', 'ampArrU', 'ampArrD', 'ampLbl'], hide: ['acrossNote', 'ribRing', 'ribGuideUp', 'ribGuideDown', 'runArrow'] },
    { id: 's4', title: 'Sound in air', narration: 'Sound is a wave too. The cone of the speaker pushes the air to and fro. The particles bunch up in compressions and spread out in rarefactions, and this pattern travels along.', show: ['band0', 'band1', 'band2', 'band3', 'band4', 'band5', 'band6', 'band7', ...Array.from({ length: NCOL }, (_, i) => `air${i}`), 'coneCover', 'cone', 'compLbl', 'rareLbl'], hide: ['crestLbl', 'troughLbl', 'ampArrU', 'ampArrD', 'ampLbl'] },
    { id: 's5', title: 'Along the path', narration: 'Now watch the red particles. They only move to and fro, along the path of the wave, about their grey places of rest. This is a longitudinal wave.', show: ['markL', 'markR', 'markRing', 'alongNote'], hide: ['compLbl', 'rareLbl'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the sliders. Make the wavelength shorter, and more waves leave the hand each second: the frequency goes up.', set: { lam: 0.8, amp: 40 }, show: ['fCard', 'tryNote', 'compLbl'], hide: ['alongNote', 'markL', 'markR', 'lamLbl'] },
  ],
  interactions: [{ type: 'slider', var: 'lam', label: 'Wavelength' }, { type: 'slider', var: 'amp', label: 'Amplitude' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s3', name: 'chime' }, { on: 'step:s4', name: 'ding' }] },
};
