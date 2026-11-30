// Class 10 Science, page 181: Figure 11.6, resistors in series.
// Charge runs round the one printed loop; a marked charge goes through R1, then R2, then R3, and each lights as it
// passes. Under the resistors a line of potential steps down across each one in turn, and the three join into one
// resistor from X to Y. A slider keeps one, two or three resistors in the loop (a jumper wire hops over the others).
// The page gives no values, so the lesson shows no numbers.
export const id = 'jesc1-11-011';
export const image = 'data/library/books/jesc1/ch11/p011.jpg';
export const where = { book: 'Science, class 10', printedPage: 181, figure: 'Figure 11.6', what: 'resistors in series' };

const f1 = (v) => Math.round(v * 10) / 10;
// ---- the printed circuit, read off the enlarged grid (page units)
const L = 224.0, R = 601.8, T = 959.2, B = 1149.8;   // the loop: left and right wires, top and bottom wires
const W = f1(R - L), H = f1(B - T), PER = f1(2 * (W + H));
const AM = { x: L, y: 1009.8, r: 15.6 };              // the ammeter on the left wire
const BAT = [249, 318];                               // the battery on the bottom wire (x range)
const KEY = 407.7;                                    // the plug key K on the bottom wire
const X = 296.1, Y = 530.2;                           // the dots X and Y on the top wire
const RES = [[315.5, 361.0], [391.3, 429.8], [470.6, 511.5]];   // the three zigzags R1, R2, R3 (x ranges on the top wire)
const DOT12 = 384.3, DOT23 = 438.0;                   // the dots between them
const VM = { x: 409.5, y: 1002.8, r: 15.6 };          // the voltmeter, on the branch from X down, across and up to Y
// jumpers that hop over R2 and R3 when the slider takes them out of the loop
const HOP = [null, [DOT12, DOT23], [458, 524]], HOPH = 17;
// the line of potential, drawn in the loop under the resistors
const PT = 1046, PB = 1128;                           // the potential at X and at Y (page y)

const ORANGE = '#ff8a00', RED = '#e63946', BLUE = '#2a6cdf', GREEN = '#2a9d5c';
// ---- a charge `s` units round the loop, clockwise from the bottom left corner (the printed arrows go this way)
const sx = (S) => `${L} + clamp(${S} - ${H}, 0, ${W}) - clamp(${S} - ${f1(2 * H + W)}, 0, ${W})`;
// on the top wire a charge hops over a resistor that is out of the loop
const hop = (S) => `(${S} > ${H} && ${S} < ${f1(H + W)})*${HOPH}*((n < 2)*sin(pi*clamp((${S} + ${f1(L - H)} - ${HOP[1][0]})/${f1(HOP[1][1] - HOP[1][0])}, 0, 1)) + (n < 3)*sin(pi*clamp((${S} + ${f1(L - H)} - ${HOP[2][0]})/${f1(HOP[2][1] - HOP[2][0])}, 0, 1)))`;
const sy = (S) => `${B} - clamp(${S}, 0, ${H}) + clamp(${S} - ${f1(H + W)}, 0, ${H}) - ${hop(S)}`;
const N = 22, GAP = PER / N;
const Si = (i) => `mod(ph + ${f1(i * GAP)}, ${PER})`;
// hidden inside the ammeter and the battery
const seen = (S) => `abs(${S} - ${f1(B - AM.y)}) > ${AM.r + 3} && !(${S} > ${f1(2 * H + W + (R - BAT[1]))} && ${S} < ${f1(2 * H + W + (R - BAT[0]))})`;
// the potential at page x along X..Y: steps down across each resistor that is in the loop
const drop = (x) => `${PT} + ${PB - PT}/n*(clamp((${x} - ${RES[0][0]})/${f1(RES[0][1] - RES[0][0])}, 0, 1) + (n >= 2)*clamp((${x} - ${RES[1][0]})/${f1(RES[1][1] - RES[1][0])}, 0, 1) + (n >= 3)*clamp((${x} - ${RES[2][0]})/${f1(RES[2][1] - RES[2][0])}, 0, 1))`;
const stair = [[X, PT], [RES[0][0], PT], [RES[0][1], `${PT} + ${PB - PT}/n`], [RES[1][0], `${PT} + ${PB - PT}/n`], [RES[1][1], `${PT} + ${PB - PT}/n*(1 + (n >= 2))`], [RES[2][0], `${PT} + ${PB - PT}/n*(1 + (n >= 2))`], [RES[2][1], PB], [Y, PB]];
const arc = (a, b, k) => Array.from({ length: 11 }, (_, j) => [f1(a + ((b - a) * j) / 10), f1(T - k * Math.sin((Math.PI * j) / 10))]);
const midX = (k) => f1((RES[k][0] + RES[k][1]) / 2);
const tx = `${L} + clamp(tr - ${H}, 0, ${W}) - clamp(tr - ${f1(2 * H + W)}, 0, ${W})`;

export const scene = {
  kind: 'simulation', title: 'Resistors in series', lang: 'en',
  vars: [{ id: 'n', label: 'Resistors in the loop', min: 1, max: 3, init: 3, step: 1 }, { id: 'mark', label: 'Follow one charge', min: 0, max: 1, init: 0, step: 1 }],
  derived: [
    { id: 'ph', expr: '96*t/n' },                                 // the charge: faster when the loop has less resistance
    { id: 'tr', expr: `mod(96*t/n + ${f1(H - 60)}, ${PER})` },    // the marked charge
    { id: 'tX', expr: tx },
    { id: 'onTop', expr: `tr > ${H} && tr < ${f1(H + W)}` },
  ],
  assets: [],
  elements: [
    // the loop lit
    { id: 'trace', type: 'path', points: [[L, B], [L, T], [R, T], [R, B]], closed: true, stroke: '#ffb703', strokeW: 6, opacity: '0.35 + 0.1*sin(t*3)', z: 0 },
    // each resistor: a soft glow, brighter while the marked charge is inside it
    ...RES.map(([a, b], k) => ({ id: `rg${k}`, type: 'shape', shape: 'ellipse', x: a - 8, y: T - 15, w: b - a + 16, h: 30, fill: 'rgba(255,90,20,0.8)', glow: true, opacity: `(n >= ${k + 1})*(0.3 + (mark > 0)*0.7*onTop*clamp(1 - abs(tX - ${midX(k)})/${f1((b - a) / 2 + 14)}, 0, 1))`, z: 1 })),
    // a resistor out of the loop fades back into the paper; a jumper hops over it
    ...[1, 2].flatMap((k) => [
      { id: `off${k}`, type: 'shape', shape: 'polygon', points: [[RES[k][0] - 2, T - 9], [RES[k][1] + 2, T - 9], [RES[k][1] + 2, T + 9], [RES[k][0] - 2, T + 9]], fill: 'rgba(255,255,255,0.72)', visible: `n < ${k + 1}`, z: 2 },
      { id: `jump${k}`, type: 'shape', shape: 'line', points: arc(HOP[k][0], HOP[k][1], HOPH), stroke: GREEN, strokeW: 4, visible: `n < ${k + 1}`, z: 3 },
    ]),
    // the charge
    ...Array.from({ length: N }, (_, i) => ({ id: `q${i}`, type: 'shape', shape: 'circle', x: `${sx(Si(i))} - 5`, y: `${sy(Si(i))} - 5`, w: 10, fill: ORANGE, stroke: '#ffffff', strokeW: 2, visible: seen(Si(i)), z: 5 })),
    // the marked charge that we follow
    { id: 'markHalo', type: 'shape', shape: 'circle', x: `${sx('tr')} - 13`, y: `${sy('tr')} - 13`, w: 26, fill: 'rgba(230,57,70,0.45)', glow: true, visible: `mark*(${seen('tr')})`, z: 6 },
    { id: 'markDot', type: 'shape', shape: 'circle', x: `${sx('tr')} - 7`, y: `${sy('tr')} - 7`, w: 14, fill: RED, stroke: '#ffffff', strokeW: 2.5, visible: `mark*(${seen('tr')})`, z: 7 },
    // the meters
    { id: 'amRing', type: 'shape', shape: 'circle', x: AM.x - 21, y: AM.y - 21, w: 42, stroke: RED, strokeW: 4, opacity: '0.65 + 0.35*sin(t*5)', hidden: true, z: 4 },
    { id: 'vmRing', type: 'shape', shape: 'circle', x: VM.x - 21, y: VM.y - 21, w: 42, stroke: BLUE, strokeW: 4, opacity: '0.65 + 0.35*sin(t*5)', hidden: true, z: 4 },
    { id: 'vBranch', type: 'path', points: [[X, T], [X, VM.y], [VM.x - VM.r, VM.y]], stroke: BLUE, strokeW: 4, opacity: 0.75, hidden: true, z: 2 },
    { id: 'vBranch2', type: 'path', points: [[Y, T], [Y, VM.y], [VM.x + VM.r, VM.y]], stroke: BLUE, strokeW: 4, opacity: 0.75, hidden: true, z: 2 },
    // "the same I" under each resistor
    ...RES.map((_, k) => ({ id: `iTag${k}`, type: 'label', text: 'I', x: midX(k), y: 976, size: 18, scale: 0.45, bg: '#ffe1e1', visible: `n >= ${k + 1}`, hidden: true, z: 10, anim: [{ prop: 'scale', from: 0.1, to: 0.45, dur: 0.4, delay: 0.5 * k, ease: 'back' }] })),
    { id: 'sameNote', type: 'label', text: 'the same current I in R1, R2 and R3', x: 413, y: 1085, size: 18, scale: 0.55, bg: '#ffe1e1', hidden: true, z: 10 },
    // the potential steps down across each resistor in turn
    ...RES.map(([a, b], k) => ({ id: `guide${k}`, type: 'shape', shape: 'polygon', points: [[a, T + 12], [b, T + 12], [b, PB], [a, PB]], fill: 'rgba(255,138,0,0.10)', visible: `n >= ${k + 1}`, hidden: true, z: 1 })),
    { id: 'stair', type: 'path', points: stair, stroke: BLUE, strokeW: 5, hidden: true, z: 4 },
    { id: 'stairDot', type: 'shape', shape: 'circle', x: `clamp(tX, ${X}, ${Y}) - 7`, y: `${drop(`clamp(tX, ${X}, ${Y})`)} - 7`, w: 14, fill: RED, stroke: '#ffffff', strokeW: 2.5, visible: `onTop && tX > ${X - 2} && tX < ${Y + 2}`, hidden: true, z: 6 },
    { id: 'vArrow', type: 'shape', shape: 'arrow', points: [[558, PT], [558, PB]], stroke: BLUE, strokeW: 3.5, hidden: true, z: 5 },
    { id: 'vTop', type: 'shape', shape: 'line', points: [[Y + 4, PT], [566, PT]], stroke: BLUE, strokeW: 3.5, opacity: 0.6, hidden: true, z: 5 },
    { id: 'vLabel', type: 'label', text: 'V', x: 578, y: f1((PT + PB) / 2), size: 18, scale: 0.5, bg: '#dbe7f7', hidden: true, z: 10 },
    { id: 'potLabel', type: 'label', text: 'potential falls', x: 345, y: 1031, size: 18, scale: 0.45, bg: '#dbe7f7', hidden: true, z: 10 },
    // the three act as one resistor from X to Y
    { id: 'oneGlow', type: 'shape', shape: 'ellipse', x: X - 4, y: T - 14, w: Y - X + 8, h: 28, fill: 'rgba(255,183,3,0.55)', glow: true, opacity: '0.6 + 0.3*sin(t*4)', hidden: true, z: 1 },
    { id: 'brace', type: 'path', points: [[X, 976], [X, 986], [Y, 986], [Y, 976]], stroke: RED, strokeW: 4, hidden: true, z: 4 },
    { id: 'sumNote', type: 'label', text: 'R = R1 + R2 + R3', x: 413, y: 1070, size: 18, scale: 0.7, bg: '#fff3c4', hidden: true, z: 11, anim: [{ prop: 'scale', from: 0.3, to: 0.7, dur: 0.6, ease: 'back' }] },
    { id: 'nNote', type: 'label', text: 'resistors in the loop: {n:0}', x: 475, y: 1031, size: 18, scale: 0.5, bg: '#fff9c4', hidden: true, z: 11 },
  ],
  steps: [
    { id: 's1', title: 'Figure 11.6', narration: 'Figure 11.6 shows three resistors, R1, R2 and R3, joined end to end, with a battery, an ammeter and a plug key K. Charge flows round the loop.', set: { n: 3, mark: 0 }, hide: ['amRing', 'vmRing', 'vBranch', 'vBranch2', 'iTag0', 'iTag1', 'iTag2', 'sameNote', 'guide0', 'guide1', 'guide2', 'stair', 'stairDot', 'vArrow', 'vTop', 'vLabel', 'potLabel', 'oneGlow', 'brace', 'sumNote', 'nNote'] },
    { id: 's2', title: 'One after another', narration: 'Follow one charge. It goes through R1, then R2, then R3. There is only one path, so the resistors are said to be connected in series.', set: { mark: 1 } },
    { id: 's3', title: 'The same current', narration: 'No charge leaves the loop on the way. So the same current I flows through R1, through R2 and through R3, and through the ammeter.', show: ['amRing', 'iTag0', 'iTag1', 'iTag2', 'sameNote'] },
    { id: 's4', title: 'The potential drops', narration: 'The potential difference drops across each resistor in turn. The voltmeter, joined across X and Y, measures the whole drop.', show: ['vmRing', 'vBranch', 'vBranch2', 'guide0', 'guide1', 'guide2', 'stair', 'stairDot', 'vArrow', 'vTop', 'vLabel', 'potLabel'], hide: ['amRing', 'sameNote', 'iTag0', 'iTag1', 'iTag2'] },
    { id: 's5', title: 'Resistances add up', narration: 'From X to Y, the three resistors act like one resistor. Its resistance is R1 plus R2 plus R3. In series, resistances add up.', set: { mark: 0 }, show: ['oneGlow', 'brace', 'sumNote'], hide: ['guide0', 'guide1', 'guide2', 'stair', 'stairDot', 'vArrow', 'vTop', 'vLabel', 'potLabel', 'vBranch', 'vBranch2', 'vmRing'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to keep one, two or three resistors in the loop. Less resistance in the loop lets a larger current flow.', set: { n: 2, mark: 1 }, show: ['nNote', 'stair', 'stairDot', 'guide0', 'guide1', 'guide2'], hide: ['oneGlow', 'brace', 'sumNote'] },
  ],
  interactions: [{ type: 'slider', var: 'n', label: 'Resistors in the loop' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [] },
};
