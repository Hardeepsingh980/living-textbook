// Class 10 Mathematics, printed page 27: Table 3.2 and Fig. 3.1, the lines x + 3y = 6 and 2x – 3y = 12.
// The points of each table drop onto the graph and each line is drawn along its printed line; the common point
// B(6, 0) lights up; then a point slides along each line, and only at B do both equations hold.
export const id = 'jemh1-03-004';
export const image = 'data/library/books/jemh1/ch03/p004.jpg';
export const where = { book: 'Mathematics, class 10', printedPage: 27, figure: 'Fig. 3.1', what: 'the lines x + 3y = 6 and 2x – 3y = 12 and their common point B(6, 0)' };

// ---- read off the scan (axes, ticks and lines found from the dark pixels of the scan) ----
const O = { x: 566.8, y: 538.6 };        // the origin O
const UX = 38.75, UY = 38.9;              // one unit: x ticks –1 at 527.9 … 6 at 799.3; y ticks 2 at 461.0 … –4 at 694.3
const GX = (x) => +(O.x + UX * x).toFixed(1);
const GY = (y) => +(O.y - UY * y).toFixed(1);
const PQ_DX = -1.3;                       // the printed line PQ sits 1.3 units left of its exact place (measured at 5 rows)
const ab = (x) => [GX(x), GY((6 - x) / 3)];                 // a point of x + 3y = 6
const pq = (x) => [+(GX(x) + PQ_DX).toFixed(1), GY((2 * x - 12) / 3)];   // a point of 2x – 3y = 12, on the print
const AB_ENDS = [-1.0, 7.35], PQ_ENDS = [-0.95, 7.0];        // where the printed lines (with their arrow heads) end
// Table 3.2: the two tables, their value columns, and the row of y
const ROW_X = [243.6, 296.1], ROW_Y = [296.1, 371.0];
const T1 = [[284.3, 350.7], [350.7, 428.6]], T2 = [[636.4, 702.9], [702.9, 781.4]];
const mid = (c) => +((c[0] + c[1]) / 2).toFixed(1);
// notes: the empty graph paper top right (above line AB) and bottom right (below line PQ)
const NOTE = { x: 795, y1: 410, y2: 448, b1: 690, b2: 728 };

const ids = (list) => list.map((e) => e.id);
const pop = (delay) => [{ prop: 'opacity', from: 0, to: 1, dur: 0.3, delay }, { prop: 'scale', from: 0.3, to: 1, dur: 0.5, delay, ease: 'back' }];
const BLUE = '#1d4fa8', ORANGE = '#d9480f', RED = '#e63946', GOLD = '#ffb703', GREEN = '#1f9d55';

const colBox = (name, c, colour, delay) => ({ id: name, type: 'shape', shape: 'polygon', points: [[c[0] + 2, ROW_X[0] + 2], [c[1] - 2, ROW_X[0] + 2], [c[1] - 2, ROW_Y[1] - 2], [c[0] + 2, ROW_Y[1] - 2]], fill: 'rgba(255,183,3,0.25)', stroke: colour, strokeW: 4, opacity: 0, z: 20, hidden: true,
  anim: [{ prop: 'opacity', keys: [{ t: 0, v: 0 }, { t: 0.15, v: 1 }, { t: 0.7, v: 1 }, { t: 1, v: 0.3 }], dur: 1.8, delay }] });
const drop = (name, from, to, colour, delay) => ({ id: name, type: 'shape', shape: 'circle', x: from[0] - 9, y: from[1] - 9, w: 18, fill: colour, stroke: '#ffffff', strokeW: 3.5, opacity: 0, z: 50, hidden: true,
  anim: [
    { prop: 'opacity', from: 0, to: 1, dur: 0.2, delay },
    { prop: 'x', from: from[0] - 9, to: to[0] - 9, dur: 0.8, delay: delay + 0.2, ease: 'inout' },
    { prop: 'y', from: from[1] - 9, to: to[1] - 9, dur: 0.8, delay: delay + 0.2, ease: 'bounce' },
  ] });
const land = (name, at, colour, delay) => ({ id: name, type: 'shape', shape: 'circle', x: at[0] - 20, y: at[1] - 20, w: 40, stroke: colour, strokeW: 4, opacity: 0, z: 40, hidden: true,
  anim: [{ prop: 'opacity', keys: [{ t: 0, v: 0 }, { t: 0.05, v: 1 }, { t: 1, v: 0 }], dur: 0.9, delay }, { prop: 'scale', from: 0.4, to: 1.9, dur: 0.9, delay, ease: 'out' }] });

// line AB: the table's two points drop, then the line is drawn along the print
const A = ab(0), B = ab(6), P = pq(0), Q = pq(3);
const lineAB = [
  colBox('colA', T1[0], BLUE, 0.3), colBox('colB', T1[1], BLUE, 1.3),
  drop('dropA', [mid(T1[0]), mid(ROW_Y)], A, BLUE, 0.5), drop('dropB', [mid(T1[1]), mid(ROW_Y)], B, BLUE, 1.5),
  land('landA', A, BLUE, 1.5), land('landB', B, BLUE, 2.5),
  { id: 'glowAB', type: 'shape', shape: 'line', points: [ab(AB_ENDS[0]), ab(AB_ENDS[1])], stroke: '#6fa8ff', strokeW: 10, opacity: '0.35 + 0.25*sin(t*3)', glow: true, z: 3, hidden: true },
  { id: 'pathAB', type: 'path', points: Array.from({ length: 30 }, (_, i) => ab(AB_ENDS[0] + ((AB_ENDS[1] - AB_ENDS[0]) * i) / 29)), stroke: BLUE, strokeW: 4, z: 4, hidden: true },
  { id: 'cardAB', type: 'label', text: 'x + 3y = 6', x: NOTE.x, y: NOTE.y1, size: 20, weight: 'bold', bg: '#dbe7f7', opacity: 0, z: 80, hidden: true, anim: pop(0.4) },
];
const lineAB2 = [
  { id: 'runAB', type: 'shape', shape: 'circle', x: `${GX(0)} + ${UX}*ra - 8`, y: `${O.y} - ${UY}*(6 - ra)/3 - 8`, w: 16, fill: BLUE, z: 55, hidden: true },
];
// line PQ
const linePQ = [
  colBox('colP', T2[0], ORANGE, 0.3), colBox('colQ', T2[1], ORANGE, 1.3),
  drop('dropP', [mid(T2[0]), mid(ROW_Y)], P, ORANGE, 0.5), drop('dropQ', [mid(T2[1]), mid(ROW_Y)], Q, ORANGE, 1.5),
  land('landP', P, ORANGE, 1.5), land('landQ', Q, ORANGE, 2.5),
  { id: 'glowPQ', type: 'shape', shape: 'line', points: [pq(PQ_ENDS[0]), pq(PQ_ENDS[1])], stroke: '#ffa94d', strokeW: 10, opacity: '0.35 + 0.25*sin(t*3 + 1.5)', glow: true, z: 3, hidden: true },
  { id: 'pathPQ', type: 'path', points: Array.from({ length: 30 }, (_, i) => pq(PQ_ENDS[0] + ((PQ_ENDS[1] - PQ_ENDS[0]) * i) / 29)), stroke: ORANGE, strokeW: 4, z: 4, hidden: true },
  { id: 'cardPQ', type: 'label', text: '2x – 3y = 12', x: NOTE.x, y: NOTE.b2, size: 20, weight: 'bold', bg: '#ffe8d6', opacity: 0, z: 80, hidden: true, anim: pop(0.4) },
  { id: 'runPQ', type: 'shape', shape: 'circle', x: `${GX(0) + PQ_DX} + ${UX}*ra - 8`, y: `${O.y} - ${UY}*(2*ra - 12)/3 - 8`, w: 16, fill: ORANGE, z: 55, hidden: true },
];
// the common point B
const common = [
  { id: 'bHalo', type: 'shape', shape: 'circle', x: B[0] - 30, y: B[1] - 30, w: 60, fill: 'rgba(255,183,3,0.55)', glow: true, opacity: '0.6 + 0.4*sin(t*5)', z: 45, hidden: true },
  { id: 'bRing', type: 'shape', shape: 'circle', x: `${B[0]} - (16 + 6*sin(t*4))`, y: `${B[1]} - (16 + 6*sin(t*4))`, w: '32 + 12*sin(t*4)', stroke: RED, strokeW: 5, z: 62, hidden: true },
  { id: 'bDot', type: 'shape', shape: 'circle', x: B[0] - 9, y: B[1] - 9, w: 18, fill: RED, stroke: '#ffffff', strokeW: 3.5, opacity: 0, z: 63, hidden: true, anim: pop(0.2) },
  { id: 'bSpark', type: 'particles', preset: 'sparkle', region: [B[0] - 50, B[1] - 50, B[0] + 50, B[1] + 50], rate: 22, color: GOLD, z: 64, hidden: true },
  { id: 'bCard', type: 'label', text: 'on both lines', x: NOTE.x, y: NOTE.y2, size: 19, weight: 'bold', bg: '#fff9c4', opacity: 0, z: 81, hidden: true, anim: pop(0.6) },
  { id: 'chk1', type: 'label', text: '6 + 3 × 0 = 6', x: NOTE.x, y: NOTE.y1, size: 18, bg: '#dbe7f7', opacity: 0, z: 81, hidden: true, anim: pop(1.8) },
  { id: 'chk2', type: 'label', text: '2 × 6 – 3 × 0 = 12', x: NOTE.x - 4, y: NOTE.b1, size: 16, bg: '#ffe8d6', opacity: 0, z: 81, hidden: true, anim: pop(3.0) },
  { id: 'solCard', type: 'label', text: 'x = 6, y = 0', x: NOTE.x, y: NOTE.b2, size: 20, weight: 'bold', bg: '#dff3e4', opacity: 0, z: 81, hidden: true, anim: pop(4.2) },
];
// two points with the same x slide along the two lines
const slide = [
  { id: 'gap', type: 'path', points: [['sX', 'sYa'], ['sX', 'sYp']], stroke: RED, strokeW: 3.5, dashed: true, draw: false, z: 30, hidden: true },
  { id: 'sGlowA', type: 'shape', shape: 'circle', x: 'sX - 16', y: 'sYa - 16', w: 32, fill: 'rgba(29,79,168,0.35)', glow: true, z: 56, hidden: true },
  { id: 'sDotA', type: 'shape', shape: 'circle', x: 'sX - 9', y: 'sYa - 9', w: 18, fill: BLUE, stroke: '#ffffff', strokeW: 3.5, z: 57, hidden: true },
  { id: 'sGlowP', type: 'shape', shape: 'circle', x: 'sXp - 16', y: 'sYp - 16', w: 32, fill: 'rgba(217,72,15,0.35)', glow: true, z: 56, hidden: true },
  { id: 'sDotP', type: 'shape', shape: 'circle', x: 'sXp - 9', y: 'sYp - 9', w: 18, fill: ORANGE, stroke: '#ffffff', strokeW: 3.5, z: 57, hidden: true },
  { id: 'sOnA', type: 'label', text: '2x – 3y = {e2:0.1}', x: NOTE.x, y: NOTE.y1, size: 18, bg: '#dbe7f7', z: 82, hidden: true },
  { id: 'sOnP', type: 'label', text: 'x + 3y = {e1:0.1}', x: NOTE.x, y: NOTE.b1, size: 18, bg: '#ffe8d6', z: 82, hidden: true },
  { id: 'sxCard', type: 'label', text: 'x = {sx:0.1}', x: NOTE.x, y: NOTE.y2, size: 20, weight: 'bold', bg: '#ffffff', z: 82, hidden: true },
  { id: 'sBoth', type: 'label', text: 'both hold', x: NOTE.x, y: NOTE.b2, size: 19, weight: 'bold', bg: '#dff3e4', opacity: 'if(abs(sx - 6) < 0.15, 1, 0)', z: 83, hidden: true },
  { id: 'sNot', type: 'label', text: 'not both', x: NOTE.x, y: NOTE.b2, size: 18, bg: '#ffe1e1', opacity: 'if(abs(sx - 6) < 0.15, 0, 1)', z: 83, hidden: true },
  { id: 'sMeet', type: 'shape', shape: 'circle', x: B[0] - 28, y: B[1] - 28, w: 56, stroke: GREEN, strokeW: 6, glow: true, opacity: 'if(abs(sx - 6) < 0.15, 1, 0)', z: 58, hidden: true },
];

const all = [...lineAB, ...lineAB2, ...linePQ, ...common, ...slide];
export const scene = {
  kind: 'simulation', title: 'A pair of lines and their common point', lang: 'en',
  vars: [
    { id: 'px', label: 'Move the points: x', min: -0.8, max: 7, init: 2, step: 0.1 },
    { id: 'hand', label: 'Slider in use', min: 0, max: 1, init: 0, step: 1 },
  ],
  derived: [
    { id: 'ra', expr: '-0.8 + 7.8*mod(t*0.18, 1)' },                                   // runners along each line in steps 1 and 2
    { id: 'sx', expr: 'if(hand > 0.5, px, round((3.1 + 3.9*sin(t*0.55))*10)/10)', label: 'x' },
    { id: 'ya', expr: '(6 - sx)/3', label: 'y on AB' },
    { id: 'yp', expr: '(2*sx - 12)/3', label: 'y on PQ' },
    { id: 'e2', expr: '2*sx - 3*ya', label: '2x – 3y for the point on AB' },
    { id: 'e1', expr: 'sx + 3*yp', label: 'x + 3y for the point on PQ' },
    { id: 'sX', expr: `${O.x} + ${UX}*sx` },
    { id: 'sXp', expr: `${O.x + PQ_DX} + ${UX}*sx` },
    { id: 'sYa', expr: `${O.y} - ${UY}*ya` },
    { id: 'sYp', expr: `${O.y} - ${UY}*yp` },
  ],
  elements: all,
  steps: [
    { id: 's1', title: 'The line x + 3y = 6', narration: 'The first table gives two points, A at 0 and 2, and B at 6 and 0. Watch them drop onto the graph. The line through them is x plus 3 y equals 6.',
      set: { hand: 0, px: 2 }, show: ids(lineAB), hide: ids([...lineAB2, ...linePQ, ...common, ...slide]) },
    { id: 's2', title: 'The line 2x – 3y = 12', narration: 'The second table gives P at 0 and minus 4, and Q at 3 and minus 2. The line through them is 2 x minus 3 y equals 12.',
      show: [...ids(linePQ), ...ids(lineAB2)], hide: ['cardAB'] },
    { id: 's3', title: 'The common point', narration: 'The two lines meet at B, at 6 and 0. B is on both lines, so x equals 6 and y equals 0 is the solution of the pair of equations.',
      show: ids(common), hide: ['runAB', 'runPQ', 'cardPQ'] },
    { id: 's4', title: 'Only at B', narration: 'Now a point slides along each line, with the same x. For the blue point, 2 x minus 3 y is 12 only at B. For the orange point, x plus 3 y is 6 only at B.',
      set: { hand: 0 }, show: ids(slide), hide: ids(common) },
    { id: 's5', title: 'Your turn', narration: 'Now you try. Drag the slider to move both points. Find the one place where both equations hold.',
      set: { hand: 1, px: 2 }, show: ['bDot'] },
  ],
  interactions: [{ type: 'slider', var: 'px', label: 'Move the points: x' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s3', name: 'ding' }] },
};
