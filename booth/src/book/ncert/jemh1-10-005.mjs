// Class 10 Mathematics, printed page 148: Fig. 10.6, tangents to a circle from a point inside it, on it and outside it.
// In each printed diagram a line turns about P and the points where it meets the circle light up: two points always
// (no tangent), one touching position (one tangent), two touching positions (two tangents); then an arc with centre P
// through T1 lands on T2, so PT1 = PT2. A slider turns the line in the third diagram.
export const id = 'jemh1-10-005';
export const image = 'data/library/books/jemh1/ch10/p005.jpg';
export const where = { book: 'Mathematics, class 10', printedPage: 148, figure: 'Fig. 10.6', what: 'tangents to a circle from a point inside, on and outside the circle' };

// ---- read off the scan: circles fitted to the cyan pixels of each printed circle, lines fitted to their pixels ----
const C1 = { x: 711.6, y: 328.1, r: 108.8 }, P1 = [760.0, 292.5];    // (i): P where the printed lines cross
const C2 = { x: 720.7, y: 659.7, r: 106.3 }, P2 = [819.0, 620.2];    // (ii): P, foot of the radius on the printed tangent
const C3 = { x: 677.2, y: 954.9, r: 93.3 }, P3 = [880.8, 959.5];     // (iii): P where the two printed tangents meet
const T1 = [721.5, 873.1], T2 = [718.0, 1038.7];                       // the points of contact (feet of the radii)
const TAN2 = 1.1894;                                                    // direction of the printed tangent at P in (ii), radians
const PH1 = Math.atan2(P3[1] - T1[1], P3[0] - T1[0]), PH2 = Math.atan2(P3[1] - T2[1], P3[0] - T2[0]);   // 0.497, -0.453
const PT = Math.hypot(P3[0] - T1[0], P3[1] - T1[1]);                    // 181.2 (PT2 is 181.0)
const BOX = { i: [588, 196, 312, 286], ii: [596, 486, 306, 316], iii: [566, 806, 344, 300] };   // x, y, w, h round each diagram

const f1 = (v) => +v.toFixed(1), f4 = (v) => +v.toFixed(4);
const ids = (list) => list.map((e) => e.id);
const pop = (delay) => [{ prop: 'opacity', from: 0, to: 1, dur: 0.3, delay }, { prop: 'scale', from: 0.3, to: 1, dur: 0.5, delay, ease: 'back' }];
const RED = '#e63946', GOLD = '#ffb703', GREEN = '#1f9d55', INK = '#1d3557';
const box = (name, b) => ({ id: name, type: 'shape', shape: 'rect', x: b[0], y: b[1], w: b[2], h: b[3], fill: 'rgba(255,214,10,0.10)', stroke: '#f0b400', strokeW: 3.5, opacity: '0.6 + 0.3*sin(t*2)', z: 1, hidden: true });
const dot = (name, x, y, col, vis, z = 40) => ({ id: name, type: 'shape', shape: 'circle', x: `${x} - 7`, y: `${y} - 7`, w: 14, fill: col, stroke: '#ffffff', strokeW: 3.5, opacity: vis, z, hidden: true });
const halo = (name, x, y, col, vis) => ({ id: name, type: 'shape', shape: 'circle', x: `${x} - 14`, y: `${y} - 14`, w: 28, fill: col, glow: true, opacity: vis, z: 38, hidden: true });
const pulse = (name, P) => ({ id: name, type: 'shape', shape: 'circle', x: `${P[0]} - (8 + 3*sin(t*5))`, y: `${P[1]} - (8 + 3*sin(t*5))`, w: '16 + 6*sin(t*5)', fill: RED, z: 45, hidden: true });

// (i) P inside: a line turns about P; it always meets the circle in two points
const fig1 = [
  box('box1', BOX.i), pulse('p1', P1),
  { id: 'line1', type: 'shape', shape: 'line', points: [[`${P1[0]} - 120*cos(a1)`, `${P1[1]} - 120*sin(a1)`], [`${P1[0]} + 120*cos(a1)`, `${P1[1]} + 120*sin(a1)`]], stroke: RED, strokeW: 4, z: 30, hidden: true },
  halo('h1a', 'x1a', 'y1a', 'rgba(255,183,3,0.7)', 1), halo('h1b', 'x1b', 'y1b', 'rgba(255,183,3,0.7)', 1),
  dot('d1a', 'x1a', 'y1a', '#e8590c', 1), dot('d1b', 'x1b', 'y1b', '#e8590c', 1),
  { id: 'n1', type: 'label', text: 'no tangent', x: 692, y: 392, size: 18, weight: 'bold', bg: '#ffe1e1', opacity: 0, z: 80, hidden: true, anim: pop(1.2) },
  { id: 'two1', type: 'label', text: 'always 2 points', x: 692, y: 346, size: 16, bg: '#fff9c4', opacity: 0, z: 80, hidden: true, anim: pop(0.4) },
];
const X2 = `(${P2[0]} + s2*cos(a2))`, Y2 = `(${P2[1]} + s2*sin(a2))`;
// (ii) P on the circle: the line meets the circle again, except in one position, where it touches
const fig2 = [
  box('box2', BOX.ii), pulse('p2', P2),
  { id: 'tan2', type: 'shape', shape: 'line', points: [[f1(P2[0] - 140 * Math.cos(TAN2)), f1(P2[1] - 140 * Math.sin(TAN2))], [f1(P2[0] + 100 * Math.cos(TAN2)), f1(P2[1] + 100 * Math.sin(TAN2))]], stroke: GREEN, strokeW: 8, glow: true, opacity: 'if(abs(s2) < 6, 1, 0.15)', z: 25, hidden: true },
  { id: 'line2', type: 'shape', shape: 'line', points: [[`${P2[0]} - 150*cos(a2)`, `${P2[1]} - 150*sin(a2)`], [`${P2[0]} + 130*cos(a2)`, `${P2[1]} + 130*sin(a2)`]], stroke: RED, strokeW: 4, z: 30, hidden: true },
  halo('h2', X2, Y2, 'rgba(255,183,3,0.7)', 'if(abs(s2) < 6, 0, 1)'), dot('d2', X2, Y2, '#e8590c', 'if(abs(s2) < 6, 0, 1)'),
  { id: 'touch2', type: 'shape', shape: 'circle', x: P2[0] - 18, y: P2[1] - 18, w: 36, stroke: GREEN, strokeW: 5, opacity: 'if(abs(s2) < 6, 1, 0)', z: 46, hidden: true },
  { id: 'n2', type: 'label', text: 'one tangent', x: 712, y: 660, size: 18, weight: 'bold', bg: '#dff3e4', opacity: 0, z: 80, hidden: true, anim: pop(1.2) },
  { id: 'tc2', type: 'label', text: 'touches', x: 712, y: 622, size: 16, bg: '#dff3e4', opacity: 'if(abs(s2) < 6, 1, 0)', z: 80, hidden: true },
];
// (iii) P outside: some lines miss, some cut twice, exactly two just touch
const fig3 = [
  box('box3', BOX.iii), pulse('p3', P3),
  { id: 'line3', type: 'shape', shape: 'line', points: [P3, [`${P3[0]} - 300*cos(ph)`, `${P3[1]} - 300*sin(ph)`]], stroke: RED, strokeW: 4, z: 30, hidden: true },
  halo('h3a', 'x3a', 'y3a', 'rgba(255,183,3,0.7)', 'if(n3 == 2, 1, 0)'), halo('h3b', 'x3b', 'y3b', 'rgba(255,183,3,0.7)', 'if(n3 == 2, 1, 0)'),
  dot('d3a', 'x3a', 'y3a', '#e8590c', 'if(n3 == 2, 1, 0)'), dot('d3b', 'x3b', 'y3b', '#e8590c', 'if(n3 == 2, 1, 0)'),
  { id: 'touch3', type: 'shape', shape: 'circle', x: 'x3m - 18', y: 'y3m - 18', w: 36, stroke: GREEN, strokeW: 5, glow: true, opacity: 'if(n3 == 1, 1, 0)', z: 46, hidden: true },
  { id: 'cnt3', type: 'label', text: 'meets it at {n3:0} points', x: 702, y: 922, size: 15, bg: '#fff9c4', opacity: 'if(n3 == 1, 0, 1)', z: 80, hidden: true },
  { id: 'one3', type: 'label', text: 'a tangent', x: 702, y: 922, size: 17, weight: 'bold', bg: '#dff3e4', opacity: 'if(n3 == 1, 1, 0)', z: 81, hidden: true },
  { id: 'n3card', type: 'label', text: 'two tangents', x: 700, y: 962, size: 18, weight: 'bold', bg: '#dbe7f7', opacity: 0, z: 80, hidden: true, anim: pop(1.2) },
];
// the three counts
const counts = [
  { id: 'c0', type: 'label', text: '0', x: 640, y: 248, size: 40, weight: 'bold', bg: '#ffe1e1', opacity: 0, z: 85, hidden: true, anim: pop(0.3) },
  { id: 'c1', type: 'label', text: '1', x: 650, y: 560, size: 40, weight: 'bold', bg: '#dff3e4', opacity: 0, z: 85, hidden: true, anim: pop(1.6) },
  { id: 'c2', type: 'label', text: '2', x: 615, y: 860, size: 40, weight: 'bold', bg: '#dbe7f7', opacity: 0, z: 85, hidden: true, anim: pop(3.0) },
];
// the two tangent lengths are equal: an arc with centre P through T1 reaches T2
const arcPts = Array.from({ length: 41 }, (_, i) => { const a = PH1 + ((PH2 - PH1) * i) / 40; return [f1(P3[0] - PT * Math.cos(a)), f1(P3[1] - PT * Math.sin(a))]; });
const tick = (name, A, B) => { const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, L = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / L, ny = (B[0] - A[0]) / L, ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
  return [-1, 1].map((k) => ({ id: `${name}${k > 0 ? 'b' : 'a'}`, type: 'shape', shape: 'line', points: [[f1(mx + k * 4 * ux - 9 * nx), f1(my + k * 4 * uy - 9 * ny)], [f1(mx + k * 4 * ux + 9 * nx), f1(my + k * 4 * uy + 9 * ny)]], stroke: INK, strokeW: 3.5, opacity: 0, z: 50, hidden: true, anim: pop(2.6) })); };
const equal = [
  { id: 'pt1', type: 'shape', shape: 'line', points: [P3, T1], stroke: '#9c36b5', strokeW: 7, opacity: '0.7 + 0.3*sin(t*4)', glow: true, z: 26, hidden: true },
  { id: 'pt2', type: 'shape', shape: 'line', points: [P3, T2], stroke: '#9c36b5', strokeW: 7, opacity: '0.7 + 0.3*sin(t*4)', glow: true, z: 26, hidden: true },
  { id: 'arc', type: 'path', points: arcPts, stroke: '#9c36b5', strokeW: 3.5, dashed: true, z: 28, hidden: true },
  { id: 'arcArm', type: 'shape', shape: 'line', points: [P3, ['arcX', 'arcY']], stroke: '#9c36b5', strokeW: 3.5, z: 29, hidden: true },
  { id: 'arcDot', type: 'shape', shape: 'circle', x: 'arcX - 7', y: 'arcY - 7', w: 14, fill: '#9c36b5', z: 47, hidden: true },
  dot('t1d', T1[0], T1[1], GREEN, 1, 48), dot('t2d', T2[0], T2[1], GREEN, 1, 48),
  ...tick('k1', P3, T1), ...tick('k2', P3, T2),
  { id: 'eqCard', type: 'label', text: 'PT₁ = PT₂', x: 832, y: 1088, size: 24, weight: 'bold', bg: '#f1e0f7', opacity: 0, z: 82, hidden: true, anim: pop(1.6) },
];

export const scene = {
  kind: 'simulation', title: 'Tangents from a point to a circle', lang: 'en',
  vars: [
    { id: 'deg', label: 'Turn the line about P', min: -40, max: 40, init: 12, step: 0.1, unit: '°' },
    { id: 'hand', label: 'Slider in use', min: 0, max: 1, init: 0, step: 1 },
  ],
  derived: [
    // (i): the line through P1 at angle a1, and where it meets the circle
    { id: 'a1', expr: 't*0.7' },
    { id: 'b1', expr: `(${f1(P1[0] - C1.x)})*cos(a1) + (${f1(P1[1] - C1.y)})*sin(a1)` },
    { id: 'q1', expr: `sqrt(b1*b1 - (${f4((P1[0] - C1.x) ** 2 + (P1[1] - C1.y) ** 2 - C1.r ** 2)}))` },
    { id: 'x1a', expr: `${P1[0]} + (-b1 + q1)*cos(a1)` }, { id: 'y1a', expr: `${P1[1]} + (-b1 + q1)*sin(a1)` },
    { id: 'x1b', expr: `${P1[0]} + (-b1 - q1)*cos(a1)` }, { id: 'y1b', expr: `${P1[1]} + (-b1 - q1)*sin(a1)` },
    // (ii): the line through P2 swings round the tangent; its second point is at s2 along it
    { id: 'a2', expr: `${TAN2} + 0.9*sin(t*0.9)` },
    { id: 's2', expr: `-2*((${f1(P2[0] - C2.x)})*cos(a2) + (${f1(P2[1] - C2.y)})*sin(a2))` },
    // (iii): the line from P3 towards the circle, at angle ph above the horizontal
    { id: 'ph', expr: `if(hand > 0.5, rad(deg), 0.68*sin(t*0.45))` },
    { id: 'b3', expr: `(${f1(C3.x - P3[0])})*(-cos(ph)) + (${f1(C3.y - P3[1])})*(-sin(ph))` },          // distance along the line to the foot from the centre
    { id: 'dd', expr: `sqrt(${f4((C3.x - P3[0]) ** 2 + (C3.y - P3[1]) ** 2)} - b3*b3)` },                 // distance from the centre to the line
    { id: 'n3', expr: `if(abs(dd - ${C3.r}) < 1.0, 1, if(dd < ${C3.r}, 2, 0))`, label: 'Points where the line meets the circle' },
    { id: 'q3', expr: `sqrt(${C3.r * C3.r} - dd*dd)` },
    { id: 'x3a', expr: `${P3[0]} - (b3 - q3)*cos(ph)` }, { id: 'y3a', expr: `${P3[1]} - (b3 - q3)*sin(ph)` },
    { id: 'x3b', expr: `${P3[0]} - (b3 + q3)*cos(ph)` }, { id: 'y3b', expr: `${P3[1]} - (b3 + q3)*sin(ph)` },
    { id: 'x3m', expr: `${P3[0]} - b3*cos(ph)` }, { id: 'y3m', expr: `${P3[1]} - b3*sin(ph)` },
    // the compass arm, sweeping from T1 to T2 and back
    { id: 'aa', expr: `${f4(PH1)} + (${f4(PH2 - PH1)})*(0.5 - 0.5*cos(t*1.2))` },
    { id: 'arcX', expr: `${P3[0]} - ${f1(PT)}*cos(aa)` }, { id: 'arcY', expr: `${P3[1]} - ${f1(PT)}*sin(aa)` },
  ],
  elements: [...fig1, ...fig2, ...fig3, ...counts, ...equal],
  steps: [
    { id: 's1', title: 'A point inside', narration: 'Take a point P inside the circle, and turn a line about it. Every line through P cuts the circle in two points. So there is no tangent through P.',
      set: { hand: 0, deg: 12 }, show: ids(fig1), hide: ids([...fig2, ...fig3, ...counts, ...equal]) },
    { id: 's2', title: 'A point on the circle', narration: 'Now P is on the circle. As the line turns, it cuts the circle again, except in one position. There it only touches the circle. So there is only one tangent at P.',
      show: ids(fig2), hide: ['box1', 'line1', 'h1a', 'h1b', 'd1a', 'd1b', 'two1'] },
    { id: 's3', title: 'A point outside', narration: 'Now P is outside the circle. Some lines miss the circle, and some cut it twice. Exactly two lines just touch it. These are the two tangents.',
      show: ids(fig3), hide: ['box2', 'line2', 'h2', 'd2', 'touch2', 'tc2'] },
    { id: 's4', title: 'None, one, two', narration: 'So, from a point inside the circle there is no tangent. Through a point on the circle there is one. From a point outside there are exactly two.',
      show: ['tan2', ...ids(counts)], hide: ['box3', 'line3', 'h3a', 'h3b', 'd3a', 'd3b', 'touch3', 'cnt3', 'one3'] },
    { id: 's5', title: 'Equal tangents', narration: 'T 1 and T 2 are the points of contact. P T 1 and P T 2 are the lengths of the tangents. An arc with centre P through T 1 reaches T 2 exactly. The two lengths are equal.',
      show: ids(equal), hide: ids(counts) },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to turn the line about P. Count the points where it meets the circle, and find the two tangents.',
      set: { hand: 1, deg: 12 }, show: ['box3', 'line3', 'h3a', 'h3b', 'd3a', 'd3b', 'touch3', 'cnt3', 'one3'], hide: ['pt1', 'pt2', 'arc', 'arcArm', 'arcDot', 'eqCard', 'k1a', 'k1b', 'k2a', 'k2b'] },
  ],
  interactions: [{ type: 'slider', var: 'deg', label: 'Turn the line about P' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s4', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
