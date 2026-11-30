// Class 10 Mathematics, printed page 13: Table 2.1 and Fig. 2.2, the graph of y = x² – 3x – 4.
// A point runs along the printed parabola, the eight points of the table drop from their columns onto the graph,
// the two zeroes light up where the curve meets the x-axis, and a slider moves a point along the curve.
export const id = 'jemh1-02-004';
export const image = 'data/library/books/jemh1/ch02/p004.jpg';
export const where = { book: 'Mathematics, class 10', printedPage: 13, figure: 'Fig. 2.2', what: 'the graph of y = x² – 3x – 4 with Table 2.1' };

// ---- read off the scan (axes and ticks found from the dark pixels of the scan, checked on the enlarged grid) ----
const O = { x: 618.9, y: 717.1 };       // the origin O: the printed y-axis and x-axis
const U = 38.8;                          // one unit on both axes (ticks –3 at 502.9 … 6 at 851.4; 7 at 445.7 … –7 at 988.6)
const GX = (x) => +(O.x + U * x).toFixed(1);
const GY = (y) => +(O.y - U * y).toFixed(1);
const f = (x) => x * x - 3 * x - 4;
const XL = -2.08, XR = 5.08;             // the printed curve ends near y = 6.6 on both arms
// Table 2.1: the vertical rules of the table, and its two rows
const COLS = [280.0, 355.7, 437.1, 512.5, 603.2, 680.0, 760.0, 841.4, 896.1];   // the columns of x = –2 … 5
const ROW_X = [249.3, 298.6], ROW_Y = [298.6, 349.3];
const XS = [-2, -1, 0, 1, 2, 3, 4, 5];
const colC = (i) => +((COLS[i] + COLS[i + 1]) / 2).toFixed(1);
// the empty parts of the graph paper, for notes: inside the two arms at the top
const NOTE = { x: 710, y1: 452, y2: 496, y3: 540 };

const curvePts = (a, b, n) => Array.from({ length: n }, (_, i) => { const x = a + ((b - a) * i) / (n - 1); return [GX(x), GY(f(x))]; });
const ids = (list) => list.map((e) => e.id);
const pop = (delay) => [{ prop: 'opacity', from: 0, to: 1, dur: 0.3, delay }, { prop: 'scale', from: 0.3, to: 1, dur: 0.5, delay, ease: 'back' }];
const RED = '#e63946', BLUE = '#1d4fa8', GOLD = '#ffb703', GREEN = '#1f9d55';

// a point that runs along the curve, there and back
const runner = [
  { id: 'runGlow', type: 'shape', shape: 'circle', x: 'rx - 17', y: 'ry - 17', w: 34, fill: 'rgba(230,57,70,0.4)', glow: true, z: 60, hidden: true },
  { id: 'runDot', type: 'shape', shape: 'circle', x: 'rx - 8', y: 'ry - 8', w: 16, fill: RED, z: 61, hidden: true },
];
const trace = [
  { id: 'traceGlow', type: 'shape', shape: 'line', points: curvePts(XL, XR, 60), stroke: GOLD, strokeW: 9, opacity: '0.45 + 0.3*sin(t*3)', glow: true, z: 2, hidden: true },
  { id: 'trace', type: 'path', points: curvePts(XL, XR, 120), stroke: RED, strokeW: 4, z: 3, hidden: true },
  { id: 'nameCard', type: 'label', text: 'y = x² – 3x – 4', x: NOTE.x, y: NOTE.y1, size: 22, weight: 'bold', bg: '#fff9c4', opacity: 0, z: 80, hidden: true, anim: pop(0.4) },
  { id: 'paraCard', type: 'label', text: 'a parabola', x: NOTE.x, y: NOTE.y2, size: 20, bg: '#ffe1e1', opacity: 0, z: 80, hidden: true, anim: pop(1.4) },
];

// the eight points of Table 2.1 drop from their column onto the graph
const T0 = 0.5, DT = 0.62, FALL = 0.75;
const drops = XS.map((x, i) => {
  const sx = colC(i), sy = (ROW_Y[0] + ROW_Y[1]) / 2, tx = GX(x), ty = GY(f(x)), d = T0 + i * DT;
  return { id: `drop${i}`, type: 'shape', shape: 'circle', x: sx - 9, y: sy - 9, w: 18, fill: BLUE, stroke: '#ffffff', strokeW: 3.5, opacity: 0, z: 50 + i, hidden: true,
    anim: [
      { prop: 'opacity', from: 0, to: 1, dur: 0.2, delay: d },
      { prop: 'x', from: sx - 9, to: tx - 9, dur: FALL, delay: d + 0.2, ease: 'inout' },
      { prop: 'y', from: sy - 9, to: ty - 9, dur: FALL, delay: d + 0.2, ease: 'bounce' },
    ] };
});
const rings = XS.map((x, i) => ({ id: `ring${i}`, type: 'shape', shape: 'circle', x: GX(x) - 20, y: GY(f(x)) - 20, w: 40, stroke: BLUE, strokeW: 4, opacity: 0, z: 40, hidden: true,
  anim: [{ prop: 'opacity', keys: [{ t: 0, v: 0 }, { t: 0.05, v: 1 }, { t: 1, v: 0 }], dur: 0.9, delay: T0 + i * DT + 0.2 + FALL }, { prop: 'scale', from: 0.4, to: 1.9, dur: 0.9, delay: T0 + i * DT + 0.2 + FALL, ease: 'out' }] }));
const cols = XS.map((x, i) => ({ id: `col${i}`, type: 'shape', shape: 'polygon', points: [[COLS[i] + 2, ROW_X[0] + 2], [COLS[i + 1] - 2, ROW_X[0] + 2], [COLS[i + 1] - 2, ROW_Y[1] - 2], [COLS[i] + 2, ROW_Y[1] - 2]], fill: 'rgba(255,183,3,0.28)', stroke: '#e08a00', strokeW: 4, opacity: 0, z: 20, hidden: true,
  anim: [{ prop: 'opacity', keys: [{ t: 0, v: 0 }, { t: 0.15, v: 1 }, { t: 0.7, v: 1 }, { t: 1, v: 0.25 }], dur: 1.5, delay: T0 + i * DT - 0.2 }] }));
const landed = [{ id: 'eightCard', type: 'label', text: 'all 8 on the curve', x: NOTE.x, y: NOTE.y3, size: 18, bg: '#dbe7f7', opacity: 0, z: 80, hidden: true, anim: pop(T0 + 7 * DT + 1.2) }];

// the zeroes
const Z1 = { x: GX(-1), y: O.y }, Z2 = { x: GX(4), y: O.y };
const zeroCell = (i, name) => ({ id: name, type: 'shape', shape: 'polygon', points: [[COLS[i] + 3, ROW_Y[0] + 3], [COLS[i + 1] - 3, ROW_Y[0] + 3], [COLS[i + 1] - 3, ROW_Y[1] - 3], [COLS[i] + 3, ROW_Y[1] - 3]], fill: 'rgba(230,57,70,0.2)', stroke: RED, strokeW: 5, opacity: '0.6 + 0.4*sin(t*4)', z: 21, hidden: true });
const zeroes = [
  { id: 'axisGlow', type: 'shape', shape: 'line', points: [[GX(-3.6), O.y], [GX(6.6), O.y]], stroke: GOLD, strokeW: 10, opacity: '0.4 + 0.35*sin(t*3)', glow: true, z: 4, hidden: true },
  { id: 'zRing1', type: 'shape', shape: 'circle', x: `${Z1.x} - (16 + 5*sin(t*4))`, y: `${Z1.y} - (16 + 5*sin(t*4))`, w: '32 + 10*sin(t*4)', stroke: RED, strokeW: 5, z: 62, hidden: true },
  { id: 'zRing2', type: 'shape', shape: 'circle', x: `${Z2.x} - (16 + 5*sin(t*4 + 1.5))`, y: `${Z2.y} - (16 + 5*sin(t*4 + 1.5))`, w: '32 + 10*sin(t*4 + 1.5)', stroke: RED, strokeW: 5, z: 62, hidden: true },
  { id: 'zDot1', type: 'shape', shape: 'circle', x: Z1.x - 8, y: Z1.y - 8, w: 16, fill: RED, opacity: 0, z: 63, hidden: true, anim: pop(0.3) },
  { id: 'zDot2', type: 'shape', shape: 'circle', x: Z2.x - 8, y: Z2.y - 8, w: 16, fill: RED, opacity: 0, z: 63, hidden: true, anim: pop(0.9) },
  { id: 'zLab1', type: 'label', text: 'x = –1', x: 520, y: 790, size: 20, weight: 'bold', bg: '#ffe1e1', opacity: 0, z: 80, hidden: true, anim: pop(0.5) },
  { id: 'zLab2', type: 'label', text: 'x = 4', x: 845, y: 790, size: 20, weight: 'bold', bg: '#ffe1e1', opacity: 0, z: 80, hidden: true, anim: pop(1.1) },
  { id: 'zArrow1', type: 'shape', shape: 'arrow', points: [[530, 772], [Z1.x - 6, Z1.y + 14]], stroke: RED, strokeW: 3.5, opacity: 0, z: 64, hidden: true, anim: pop(0.5) },
  { id: 'zArrow2', type: 'shape', shape: 'arrow', points: [[835, 772], [Z2.x + 8, Z2.y + 14]], stroke: RED, strokeW: 3.5, opacity: 0, z: 64, hidden: true, anim: pop(1.1) },
  zeroCell(1, 'zCell1'), zeroCell(6, 'zCell2'),
  { id: 'zCard', type: 'label', text: 'here y = 0', x: NOTE.x, y: NOTE.y3, size: 20, weight: 'bold', bg: '#ffe1e1', opacity: 0, z: 81, hidden: true, anim: pop(1.6) },
];

// above and below the x-axis; the arms open upwards
const below = curvePts(-1, 4, 40);
const shape = [
  { id: 'belowFill', type: 'shape', shape: 'polygon', points: below, fill: 'rgba(230,57,70,0.38)', opacity: 0, z: 1, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.8, delay: 1.4 }] },
  { id: 'armL', type: 'shape', shape: 'line', points: curvePts(XL, -1, 16), stroke: GREEN, strokeW: 8, opacity: '0.6 + 0.35*sin(t*4)', glow: true, z: 5, hidden: true },
  { id: 'armR', type: 'shape', shape: 'line', points: curvePts(4, XR, 16), stroke: GREEN, strokeW: 8, opacity: '0.6 + 0.35*sin(t*4)', glow: true, z: 5, hidden: true },
  { id: 'upL', type: 'shape', shape: 'arrow', points: [[GX(-2.2) - 14, '470 - 8*sin(t*4)'], [GX(-2.2) - 14, '420 - 8*sin(t*4)']], stroke: GREEN, strokeW: 5, z: 64, hidden: true },
  { id: 'upR', type: 'shape', shape: 'arrow', points: [[GX(5.2) + 14, '470 - 8*sin(t*4)'], [GX(5.2) + 14, '420 - 8*sin(t*4)']], stroke: GREEN, strokeW: 5, z: 64, hidden: true },
  { id: 'aCard', type: 'label', text: 'a = 1 > 0', x: NOTE.x, y: NOTE.y1, size: 20, weight: 'bold', bg: '#dff3e4', opacity: 0, z: 81, hidden: true, anim: pop(0.3) },
  { id: 'openCard', type: 'label', text: 'opens upwards', x: NOTE.x, y: NOTE.y2, size: 17, bg: '#dff3e4', opacity: 0, z: 81, hidden: true, anim: pop(0.7) },
  { id: 'negCard', type: 'label', text: 'y < 0', x: GX(1.5), y: GY(-3.2), size: 22, weight: 'bold', bg: '#ffe1e1', opacity: 0, z: 81, hidden: true, anim: pop(1.8) },
  { id: 'posCard', type: 'label', text: 'y > 0', x: NOTE.x, y: NOTE.y3, size: 22, weight: 'bold', bg: '#dff3e4', opacity: 0, z: 81, hidden: true, anim: pop(0.9) },
];

// the point on the curve: moved by time in step 5, by the slider in step 6
const live = [
  { id: 'qV', type: 'path', points: [['qX', O.y], ['qX', 'qY']], stroke: BLUE, strokeW: 3.5, dashed: true, draw: false, z: 30, hidden: true },
  { id: 'qH', type: 'path', points: [[O.x, 'qY'], ['qX', 'qY']], stroke: BLUE, strokeW: 3.5, dashed: true, draw: false, z: 30, hidden: true },
  { id: 'qXmark', type: 'shape', shape: 'circle', x: 'qX - 6', y: O.y - 6, w: 12, fill: BLUE, z: 31, hidden: true },
  { id: 'qYmark', type: 'shape', shape: 'circle', x: O.x - 6, y: 'qY - 6', w: 12, fill: BLUE, z: 31, hidden: true },
  { id: 'qGlow', type: 'shape', shape: 'circle', x: 'qX - (18 + 6*sin(t*4))', y: 'qY - (18 + 6*sin(t*4))', w: '36 + 12*sin(t*4)', fill: 'rgba(29,79,168,0.35)', glow: true, z: 65, hidden: true },
  { id: 'qDot', type: 'shape', shape: 'circle', x: 'qX - 9', y: 'qY - 9', w: 18, fill: BLUE, stroke: '#ffffff', strokeW: 3.5, z: 66, hidden: true },
  { id: 'qZero', type: 'shape', shape: 'circle', x: 'qX - 26', y: 'qY - 26', w: 52, stroke: RED, strokeW: 6, opacity: 'if(abs(qy) < 0.35, 1, 0)', glow: true, z: 67, hidden: true },
  { id: 'qxCard', type: 'label', text: 'x = {qx:0.1}', x: NOTE.x, y: NOTE.y1, size: 22, weight: 'bold', bg: '#dbe7f7', z: 82, hidden: true },
  { id: 'qyCard', type: 'label', text: 'y = {qy:0.01}', x: NOTE.x, y: NOTE.y2, size: 22, weight: 'bold', bg: '#fff9c4', z: 82, hidden: true },
  { id: 'qzCard', type: 'label', text: 'a zero!', x: NOTE.x, y: NOTE.y3, size: 20, weight: 'bold', bg: '#ffe1e1', opacity: 'if(abs(qy) < 0.35, 1, 0)', z: 82, hidden: true },
];

const later = [...drops, ...rings, ...cols, ...landed, ...zeroes, ...shape, ...live];

export const scene = {
  kind: 'simulation', title: 'The graph of y = x² – 3x – 4', lang: 'en',
  vars: [
    { id: 'px', label: 'Move the point: x', min: -2, max: 5, init: 2.5, step: 0.1 },
    { id: 'hand', label: 'Slider in use', min: 0, max: 1, init: 0, step: 1 },
  ],
  derived: [
    { id: 'ux', expr: '1.5 - 3.55*cos(t*0.75)' },                                   // the runner, there and back along the curve
    { id: 'rx', expr: `${O.x} + ${U}*ux` },
    { id: 'ry', expr: `${O.y} - ${U}*(ux*ux - 3*ux - 4)` },
    { id: 'qx', expr: 'if(hand > 0.5, px, round((1.5 - 3.5*cos(t*0.5))*10)/10)', label: 'x' },
    { id: 'qy', expr: 'qx*qx - 3*qx - 4', label: 'y' },
    { id: 'qX', expr: `${O.x} + ${U}*qx` },
    { id: 'qY', expr: `${O.y} - ${U}*qy` },
  ],
  elements: [...trace, ...cols, ...rings, ...drops, ...landed, ...zeroes, ...shape, ...live, ...runner],
  steps: [
    { id: 's1', title: 'A parabola', narration: 'This is the graph of y equals x squared minus 3 x minus 4. Watch a point run along the curve. A curve of this shape is called a parabola.',
      set: { hand: 0, px: 2.5 }, show: [...ids(trace), ...ids(runner)], hide: ids(later) },
    { id: 's2', title: 'The points of the table', narration: 'Each column of the table gives one point. Watch the eight points drop from the table onto the graph. Every one of them lies on the curve.',
      show: [...ids(drops), ...ids(rings), ...ids(cols), ...ids(landed)], hide: ['nameCard', 'paraCard', 'trace'] },
    { id: 's3', title: 'The zeroes', narration: 'Two points lie on the x-axis, at minus 1 and at 4. There y is zero. So minus 1 and 4 are the zeroes of the polynomial.',
      show: ids(zeroes), hide: [...ids(rings), ...ids(cols), 'eightCard'] },
    { id: 's4', title: 'Opens upwards', narration: 'Here a is 1, more than zero, so the parabola opens upwards. Between the two zeroes the curve is below the x-axis. Outside them it is above.',
      show: ids(shape), hide: ['zCard', 'zLab1', 'zLab2', 'zArrow1', 'zArrow2', 'zCell1', 'zCell2', 'axisGlow'] },
    { id: 's5', title: 'A point on the curve', narration: 'Now a point moves along the curve, and its x and y are shown. Each time y is zero, the point is on the x-axis.',
      set: { hand: 0 }, show: ids(live), hide: [...ids(shape), ...ids(drops), ...ids(runner), 'zRing1', 'zRing2', 'zDot1', 'zDot2'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to move the point. Find the two places where y is zero.',
      set: { hand: 1, px: 2.5 }, show: ['zDot1', 'zDot2'] },
  ],
  interactions: [{ type: 'slider', var: 'px', label: 'Move the point: x' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s3', name: 'ding' }] },
};
