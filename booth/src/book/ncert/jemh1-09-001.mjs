// Class 10 Mathematics, printed page 133: Fig. 9.1, the student looking at the top of the minar.
// The line of sight is drawn from the student's eye A to the top C, the horizontal AB is marked, and the angle of
// elevation BAC opens as an arc. The right triangle ABC lifts off the picture and lands on the plain diagram beside it.
export const id = 'jemh1-09-001';
export const image = 'data/library/books/jemh1/ch09/p001.jpg';
export const where = { book: 'Mathematics, class 10', printedPage: 133, figure: 'Fig. 9.1', what: 'the line of sight and the angle of elevation of the top of the minar' };

// ---- read off the scan (enlarged grids 90,1000–290,1080; 380,760–500,1080; 520,760–920,1080) ----
// the picture (left): the student's eye A, the top of the minar C, the point B under C at eye level
const L = { A: [127.1, 1041.1], B: [456.4, 1041.4], C: [456.4, 782.3], E: [126.6, 1056.8], D: [456.4, 1057.0] };
// the diagram (right): the same letters
const R = { A: [548.9, 1039.6], B: [877.8, 1039.6], C: [877.8, 780.4], E: [548.0, 1055.6], D: [877.8, 1055.6] };
const DX = R.A[0] - L.A[0], DY = R.A[1] - L.A[1];       // from the picture to the diagram
const TH = Math.atan2(L.A[1] - L.C[1], L.C[0] - L.A[0]); // the angle of elevation in the picture (radians, about 0.67)
const LEN = Math.hypot(L.C[0] - L.A[0], L.A[1] - L.C[1]);
// notes: the empty paper above the line of sight in each figure
const NL = { x: 205, y1: 800, y2: 842 }, NR = { x: 655, y1: 800, y2: 842 };

const f1 = (v) => +v.toFixed(1);
const ids = (list) => list.map((e) => e.id);
const pop = (delay) => [{ prop: 'opacity', from: 0, to: 1, dur: 0.3, delay }, { prop: 'scale', from: 0.3, to: 1, dur: 0.5, delay, ease: 'back' }];
const RED = '#e63946', BLUE = '#1d4fa8', GOLD = '#ffb703', GREEN = '#1f9d55';
// an arc wedge at P from the horizontal up to angle `a` (an expression, radians), radius r
const wedge = (name, P, a, r, fill, stroke, z) => ({ id: name, type: 'shape', shape: 'polygon', points: [P, ...Array.from({ length: 13 }, (_, i) => [`${P[0]} + ${r}*cos(${a}*${(i / 12).toFixed(4)})`, `${P[1]} - ${r}*sin(${a}*${(i / 12).toFixed(4)})`])], fill, stroke, strokeW: 3.5, z, hidden: true });
const corner = (name, B, s) => ({ id: name, type: 'shape', shape: 'line', points: [[B[0] - s, B[1]], [B[0] - s, B[1] - s], [B[0], B[1] - s]], stroke: GREEN, strokeW: 3.5, z: 36, hidden: true });

// the line of sight in the picture
const sight = [
  { id: 'losGlow', type: 'shape', shape: 'line', points: [L.A, L.C], stroke: GOLD, strokeW: 9, opacity: '0.4 + 0.3*sin(t*3)', glow: true, z: 3, hidden: true },
  { id: 'losPath', type: 'path', points: [L.A, L.C], stroke: RED, strokeW: 4, z: 5, hidden: true },
  { id: 'gaze', type: 'particles', preset: 'sparkle', path: [L.A, L.C], rate: 14, speed: 1, color: GOLD, z: 6, hidden: true },
  { id: 'eye', type: 'shape', shape: 'circle', x: `${L.A[0]} - (9 + 3*sin(t*5))`, y: `${L.A[1]} - (9 + 3*sin(t*5))`, w: '18 + 6*sin(t*5)', stroke: RED, strokeW: 4, z: 40, hidden: true },
  { id: 'topGlow', type: 'shape', shape: 'circle', x: `${L.C[0]} - (16 + 5*sin(t*4))`, y: `${L.C[1]} - (16 + 5*sin(t*4))`, w: '32 + 10*sin(t*4)', fill: 'rgba(255,183,3,0.55)', glow: true, z: 7, hidden: true },
  { id: 'losCard', type: 'label', text: 'line of sight AC', x: NL.x, y: NL.y1, size: 20, weight: 'bold', bg: '#ffe1e1', opacity: 0, z: 80, hidden: true, anim: pop(1.2) },
];
// the horizontal through the eye
const level = [
  { id: 'horGlow', type: 'shape', shape: 'line', points: [L.A, L.B], stroke: '#6fa8ff', strokeW: 9, opacity: '0.4 + 0.3*sin(t*3 + 1)', glow: true, z: 3, hidden: true },
  { id: 'horPath', type: 'path', points: [L.A, L.B], stroke: BLUE, strokeW: 4, z: 5, hidden: true },
  { id: 'horCard', type: 'label', text: 'horizontal AB', x: NL.x, y: NL.y2, size: 20, weight: 'bold', bg: '#dbe7f7', opacity: 0, z: 80, hidden: true, anim: pop(0.8) },
];
// the angle of elevation opens: a hand turns up from AB to AC, again and again
const angle = [
  wedge('arcL', L.A, 'op', 70, 'rgba(255,183,3,0.45)', '#e8590c', 20),
  { id: 'hand', type: 'shape', shape: 'line', points: [L.A, [`${L.A[0]} + 110*cos(op)`, `${L.A[1]} - 110*sin(op)`]], stroke: '#e8590c', strokeW: 4, z: 21, hidden: true },
  { id: 'angCard', type: 'label', text: 'angle of elevation BAC', x: 182, y: 884, size: 18, weight: 'bold', bg: '#fff9c4', opacity: 0, z: 80, hidden: true, anim: pop(0.5) },
];
// the right triangle ABC lights up in the picture and moves onto the diagram
const tri = [
  { id: 'triL', type: 'shape', shape: 'polygon', points: [L.A, L.B, L.C], fill: 'rgba(255,183,3,0.28)', stroke: '#e8590c', strokeW: 4, z: 10, hidden: true },
  { id: 'vertL', type: 'shape', shape: 'line', points: [L.B, L.C], stroke: GREEN, strokeW: 6, opacity: '0.5 + 0.4*sin(t*3)', glow: true, z: 4, hidden: true },
  corner('cornerL', L.B, 14),
  { id: 'triFly', type: 'shape', shape: 'polygon', points: [L.A, L.B, L.C].map((p) => [`${p[0]} + ${f1(DX)}*mv`, `${p[1]} + ${f1(DY)}*mv`]), fill: 'rgba(255,183,3,0.5)', stroke: '#e8590c', strokeW: 5, opacity: 'if(mod(t, 7) > 6.6, 0, 1)', z: 30, hidden: true },
  { id: 'triCard', type: 'label', text: 'a right triangle', x: NR.x, y: NR.y1, size: 20, weight: 'bold', bg: '#dff3e4', opacity: 0, z: 80, hidden: true, anim: pop(2.5) },
];
// the diagram: the same triangle, side by side
const diag = [
  { id: 'losR', type: 'shape', shape: 'line', points: [R.A, R.C], stroke: RED, strokeW: 5, opacity: '0.6 + 0.35*sin(t*3)', glow: true, z: 5, hidden: true },
  { id: 'horR', type: 'shape', shape: 'line', points: [R.A, R.B], stroke: BLUE, strokeW: 5, opacity: '0.6 + 0.35*sin(t*3 + 1)', glow: true, z: 5, hidden: true },
  { id: 'vertR', type: 'shape', shape: 'line', points: [R.B, R.C], stroke: GREEN, strokeW: 5, opacity: '0.6 + 0.35*sin(t*3 + 2)', glow: true, z: 5, hidden: true },
  corner('cornerR', R.B, 14),
  wedge('arcR', R.A, 'op', 70, 'rgba(255,183,3,0.45)', '#e8590c', 20),
  { id: 'losRCard', type: 'label', text: 'line of sight', x: NR.x, y: NR.y1, size: 18, bg: '#ffe1e1', opacity: 0, z: 80, hidden: true, anim: pop(0.4) },
  { id: 'horRCard', type: 'label', text: 'horizontal', x: 828, y: 1006, size: 18, bg: '#dbe7f7', opacity: 0, z: 80, hidden: true, anim: pop(1.0) },
  { id: 'angRCard', type: 'label', text: 'angle BAC', x: NR.x, y: NR.y2, size: 18, bg: '#fff9c4', opacity: 0, z: 80, hidden: true, anim: pop(1.6) },
];
// the reader raises the eye's gaze from the horizontal up to the top of the minar
const raise = [
  wedge('gArcL', L.A, 'ga', 70, 'rgba(255,183,3,0.45)', '#e8590c', 22),
  wedge('gArcR', R.A, 'ga', 70, 'rgba(255,183,3,0.45)', '#e8590c', 22),
  { id: 'gLineL', type: 'shape', shape: 'line', points: [L.A, [`${L.A[0]} + ${f1(LEN)}*cos(ga)`, `${L.A[1]} - ${f1(LEN)}*sin(ga)`]], stroke: RED, strokeW: 4, z: 23, hidden: true },
  { id: 'gLineR', type: 'shape', shape: 'line', points: [R.A, [`${R.A[0]} + ${f1(LEN)}*cos(ga)`, `${R.A[1]} - ${f1(LEN)}*sin(ga)`]], stroke: RED, strokeW: 4, z: 23, hidden: true },
  { id: 'gHitL', type: 'shape', shape: 'circle', x: L.C[0] - 20, y: L.C[1] - 20, w: 40, stroke: GREEN, strokeW: 6, glow: true, opacity: `if(g > 0.97, 1, 0)`, z: 24, hidden: true },
  { id: 'gHitR', type: 'shape', shape: 'circle', x: R.C[0] - 20, y: R.C[1] - 20, w: 40, stroke: GREEN, strokeW: 6, glow: true, opacity: `if(g > 0.97, 1, 0)`, z: 24, hidden: true },
  { id: 'gCard', type: 'label', text: 'looking at the top C', x: NR.x, y: NR.y1, size: 18, weight: 'bold', bg: '#dff3e4', opacity: `if(g > 0.97, 1, 0)`, z: 81, hidden: true },
  { id: 'gUp', type: 'label', text: 'raise the eye', x: NR.x, y: NR.y1, size: 18, bg: '#fff9c4', opacity: `if(g > 0.97, 0, 1)`, z: 81, hidden: true },
];

export const scene = {
  kind: 'simulation', title: 'Line of sight and angle of elevation', lang: 'en',
  vars: [{ id: 'g', label: 'Raise the eye', min: 0, max: 1, init: 0.3, step: 0.01 }],
  derived: [
    { id: 'op', expr: `${TH.toFixed(4)}*smoothstep(0.3, 2.2, mod(t, 4))` },            // the angle opening, again and again
    { id: 'mv', expr: 'smoothstep(0, 1, clamp((mod(t, 7) - 1)/2.5, 0, 1))' },        // the triangle moving to the diagram
    { id: 'ga', expr: `${TH.toFixed(4)}*g` },
  ],
  elements: [...sight, ...level, ...angle, ...tri, ...diag, ...raise],
  steps: [
    { id: 's1', title: 'The line of sight', narration: 'The student is looking at the top of the minar. The line A C, from the eye of the student to the top of the minar, is called the line of sight.',
      set: { g: 0.3 }, show: ids(sight), hide: ids([...level, ...angle, ...tri, ...diag, ...raise]) },
    { id: 's2', title: 'The horizontal', narration: 'Now draw the horizontal line A B through the eye of the student. B is on the minar, at the height of the eye.',
      show: ids(level), hide: ['gaze'] },
    { id: 's3', title: 'The angle of elevation', narration: 'The angle B A C, formed by the line of sight with the horizontal, is called the angle of elevation of the top of the minar from the eye of the student.',
      show: ids(angle), hide: ['losCard', 'horCard', 'eye'] },
    { id: 's4', title: 'A right triangle', narration: 'The three points A, B and C make a right triangle. Watch it lift off the picture and land on the drawing beside it. It fits exactly.',
      show: ids(tri), hide: ['hand', 'angCard', 'topGlow'] },
    { id: 's5', title: 'Side by side', narration: 'The drawing shows only what matters: the line of sight A C, the horizontal A B, and the angle of elevation B A C.',
      show: ids(diag), hide: ['triFly', 'triCard'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to raise the eye from the horizontal. When the eye looks at the top C, the angle it has turned through is the angle of elevation.',
      set: { g: 0.3 }, show: ids(raise), hide: ['arcL', 'arcR', 'losRCard', 'angRCard', 'losPath', 'losGlow', 'losR'] },
  ],
  interactions: [{ type: 'slider', var: 'g', label: 'Raise the eye' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s3', name: 'chime' }, { on: 'step:s4', name: 'ding' }] },
};
