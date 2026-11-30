// Class 10 Mathematics, printed page 155: Fig. 11.3 (the sector OAPB) and Fig. 11.4 (the segment APB).
// A radius sweeps round the printed circle and fills it: the whole disc is a sector of 360°. Then it sweeps only from
// OA to OB and fills the printed sector; the unitary method gives (θ/360) × πr², with θ live from a slider; the arc
// APB glows for its length; in Fig. 11.4 the triangle OAB lifts out of the sector and leaves the segment.
export const id = 'jemh1-11-002';
export const image = 'data/library/books/jemh1/ch11/p002.jpg';
export const where = { book: 'Mathematics, class 10', printedPage: 155, figure: 'Fig. 11.3 and Fig. 11.4', what: 'the sector OAPB and the segment APB of a circle' };

// ---- read off the scan: circles fitted to the dark pixels; radii fitted at two rows each ----
const C1 = { x: 745.5, y: 339.3, r: 107.2 };        // Fig. 11.3: centre O and radius
const C2 = { x: 795.2, y: 1128.6, r: 98.3 };        // Fig. 11.4
const DIR = [-0.5817, 0.8136];                       // the radius OA points this way (OB is its mirror image): both figures
const aA = Math.atan2(DIR[1], DIR[0]);               // angle of OA on the page (y down): 125.6°
const aB = Math.PI - aA;                             // angle of OB: 54.4°
const TH = aA - aB;                                  // the printed angle AOB, radians (about 71°; the page gives no number)
const A1 = [C1.x + C1.r * DIR[0], C1.y + C1.r * DIR[1]], B1 = [C1.x - C1.r * DIR[0], C1.y + C1.r * DIR[1]];
const A2 = [C2.x + C2.r * DIR[0], C2.y + C2.r * DIR[1]], B2 = [C2.x - C2.r * DIR[0], C2.y + C2.r * DIR[1]];
// notes: inside each circle above O, and the empty paper under Fig. 11.3 and right of each circle (the margin)
const N1 = { x: 745, y1: 258, y2: 302 }, N1b = { x: 922, y1: 350, y2: 392 }, N1c = { x: 760, y: 538 };

const f1 = (v) => +v.toFixed(1), f4 = (v) => +v.toFixed(4);
const ids = (list) => list.map((e) => e.id);
const pop = (delay) => [{ prop: 'opacity', from: 0, to: 1, dur: 0.3, delay }, { prop: 'scale', from: 0.3, to: 1, dur: 0.5, delay, ease: 'back' }];
const RED = '#e63946', GOLD = '#ffb703', BLUE = '#1d4fa8', GREEN = '#1f9d55', PURPLE = '#9c36b5';
const N = 40;
const rimPt = (C, a) => [f1(C.x + C.r * Math.cos(a)), f1(C.y + C.r * Math.sin(a))];
// the sector of Fig. 11.3 from OA turning through `sw` radians (an expression), past P towards B and on round
const sweepPts = Array.from({ length: N + 1 }, (_, i) => [`${C1.x} + ${C1.r}*cos(${f4(aA)} - sw*${f4(i / N)})`, `${C1.y} + ${C1.r}*sin(${f4(aA)} - sw*${f4(i / N)})`]);
const ENDX = `${C1.x} + ${C1.r}*cos(${f4(aA)} - sw)`, ENDY = `${C1.y} + ${C1.r}*sin(${f4(aA)} - sw)`;

const sweep = [
  { id: 'wedge', type: 'shape', shape: 'polygon', points: [[C1.x, C1.y], ...sweepPts], fill: 'rgba(255,183,3,0.42)', stroke: '#e8590c', strokeW: 3.5, z: 10, hidden: true },
  { id: 'rimGlow', type: 'shape', shape: 'line', points: sweepPts, stroke: GOLD, strokeW: 8, glow: true, opacity: 0.8, z: 11, hidden: true },
  { id: 'armA', type: 'shape', shape: 'line', points: [[C1.x, C1.y], A1.map(f1)], stroke: RED, strokeW: 4, z: 12, hidden: true },
  { id: 'arm', type: 'shape', shape: 'line', points: [[C1.x, C1.y], [ENDX, ENDY]], stroke: RED, strokeW: 4, z: 12, hidden: true },
  { id: 'armDot', type: 'shape', shape: 'circle', x: `${ENDX} - 8`, y: `${ENDY} - 8`, w: 16, fill: RED, stroke: '#ffffff', strokeW: 3.5, z: 30, hidden: true },
  { id: 'oDot', type: 'shape', shape: 'circle', x: C1.x - 6, y: C1.y - 6, w: 12, fill: '#333333', z: 31, hidden: true },
];
const whole = [
  { id: 'degCard', type: 'label', text: 'angle {thd:0}°', x: N1.x, y: N1.y1, size: 20, weight: 'bold', bg: '#fff9c4', z: 80, hidden: true },
  { id: 'fullCard', type: 'label', text: '360°: area πr²', x: N1.x, y: N1.y2, size: 18, bg: '#dff3e4', opacity: 'if(thd > 359.5, 1, 0)', z: 80, hidden: true },
];
const sector = [
  { id: 'secCard', type: 'label', text: 'sector OAPB', x: N1.x, y: N1.y1, size: 20, weight: 'bold', bg: '#fff9c4', opacity: 0, z: 80, hidden: true, anim: pop(0.6) },
  { id: 'thCard', type: 'label', text: 'angle AOB = θ', x: N1.x, y: N1.y2, size: 18, bg: '#ffe1e1', opacity: 0, z: 80, hidden: true, anim: pop(1.6) },
];
const unitary = [
  { id: 'u360', type: 'label', text: '360 → πr²', x: N1.x, y: 272, size: 18, bg: '#dff3e4', opacity: 0, z: 80, hidden: true, anim: [{ prop: 'opacity', keys: [{ t: 0, v: 0 }, { t: 0.12, v: 1 }, { t: 0.85, v: 1 }, { t: 1, v: 0 }], dur: 1.8, delay: 0.3 }] },
  { id: 'u1', type: 'label', text: '1 → πr²/360', x: N1.x, y: 272, size: 18, bg: '#dbe7f7', opacity: 0, z: 80, hidden: true, anim: [{ prop: 'opacity', keys: [{ t: 0, v: 0 }, { t: 0.12, v: 1 }, { t: 0.85, v: 1 }, { t: 1, v: 0 }], dur: 1.6, delay: 2.1 }] },
  { id: 'uth', type: 'label', text: 'θ → θ/360 × πr²', x: N1.x, y: 272, size: 16, bg: '#fff9c4', opacity: 0, z: 80, hidden: true, anim: pop(3.6) },
  { id: 'formula', type: 'label', text: 'Area = θ/360 × πr²', x: N1c.x, y: N1c.y, size: 19, weight: 'bold', bg: '#fff9c4', opacity: 0, z: 81, hidden: true, anim: pop(4.8) },
];
// the arc APB and its length
const arcPts = Array.from({ length: 31 }, (_, i) => rimPt(C1, aA - (TH * i) / 30));
const arc = [
  { id: 'arcGlow', type: 'shape', shape: 'line', points: arcPts, stroke: PURPLE, strokeW: 9, glow: true, opacity: '0.6 + 0.4*sin(t*4)', z: 13, hidden: true },
  { id: 'arcRun', type: 'shape', shape: 'circle', x: `${C1.x} + ${C1.r}*cos(${f4(aA)} - ${f4(TH)}*(0.5 - 0.5*cos(t*1.6))) - 8`, y: `${C1.y} + ${C1.r}*sin(${f4(aA)} - ${f4(TH)}*(0.5 - 0.5*cos(t*1.6))) - 8`, w: 16, fill: PURPLE, stroke: '#ffffff', strokeW: 3.5, z: 32, hidden: true },
  { id: 'arcCard', type: 'label', text: 'arc APB = θ/360 × 2πr', x: N1c.x + 10, y: N1c.y, size: 16, weight: 'bold', bg: '#f1e0f7', opacity: 0, z: 82, hidden: true, anim: pop(0.8) },
  { id: 'arcName', type: 'label', text: 'arc APB', x: N1.x, y: N1.y1, size: 20, weight: 'bold', bg: '#f1e0f7', opacity: 0, z: 82, hidden: true, anim: pop(0.3) },
];
// Fig. 11.4: the segment is the sector less the triangle
const segArc = Array.from({ length: 31 }, (_, i) => rimPt(C2, aA - (TH * i) / 30));
const segment = [
  { id: 'sec2', type: 'shape', shape: 'polygon', points: [[C2.x, C2.y], ...segArc], fill: 'rgba(255,183,3,0.35)', stroke: '#e8590c', strokeW: 3.5, opacity: 0, z: 10, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.6, delay: 0.3 }] },
  { id: 'triGhost', type: 'shape', shape: 'polygon', points: [[C2.x, C2.y], A2.map(f1), B2.map(f1)], fill: 'rgba(255,255,255,0.75)', stroke: BLUE, strokeW: 3.5, opacity: 'smoothstep(0.05, 0.3, lift)', z: 12, hidden: true },
  { id: 'triLift', type: 'shape', shape: 'polygon', points: [[C2.x, C2.y], A2, B2].map((p) => [f1(p[0]), `${f1(p[1])} - 120*lift`]), fill: 'rgba(29,79,168,0.35)', stroke: BLUE, strokeW: 4, z: 20, hidden: true },
  { id: 'segGlow', type: 'shape', shape: 'polygon', points: segArc, stroke: GREEN, strokeW: 6, glow: true, opacity: 'smoothstep(0.4, 0.9, lift)', z: 14, hidden: true },
  { id: 'segCard', type: 'label', text: 'segment APB', x: 925, y: 1246, size: 15, weight: 'bold', bg: '#dff3e4', opacity: 0, z: 82, hidden: true, anim: pop(2.2) },
  { id: 'segEq1', type: 'label', text: 'segment = sector OAPB – triangle OAB', x: 770, y: 1306, size: 17, weight: 'bold', bg: '#fff9c4', opacity: 0, z: 82, hidden: true, anim: pop(3.0) },
  ];
// the slider: θ live
const live = [
  { id: 'liveTh', type: 'label', text: 'θ = {thd:0}°', x: N1.x, y: N1.y1, size: 22, weight: 'bold', bg: '#ffe1e1', z: 83, hidden: true },
  { id: 'liveFr', type: 'label', text: '{thd:0}/360 × πr²', x: N1c.x, y: N1c.y, size: 20, weight: 'bold', bg: '#fff9c4', z: 83, hidden: true },
  { id: 'liveDec', type: 'label', text: '= {fr:0.001} × πr²', x: N1.x, y: 302, size: 15, bg: '#dff3e4', z: 83, hidden: true },
];

export const scene = {
  kind: 'simulation', title: 'Area of a sector and of a segment', lang: 'en',
  vars: [
    { id: 'ang', label: 'The angle of the sector θ', min: 0, max: 360, init: 90, step: 1, unit: '°' },
    { id: 'mode', label: 'What the radius does', min: 0, max: 2, init: 0, step: 1 },
  ],
  derived: [
    { id: 'sw', expr: `if(mode < 0.5, ${f4(2 * Math.PI)}*clamp(mod(t, 7)/5.5, 0, 1), if(mode < 1.5, ${f4(TH)}*clamp(mod(t, 4)/2.6, 0, 1), rad(ang)))` },
    { id: 'thd', expr: 'deg(sw)', label: 'θ', unit: '°' },
    { id: 'fr', expr: 'thd/360', label: 'Part of the circle' },
    { id: 'lift', expr: 'smoothstep(0.8, 2.4, mod(t, 6)) - smoothstep(4.8, 5.8, mod(t, 6))' },
  ],
  elements: [...sweep, ...whole, ...sector, ...unitary, ...arc, ...segment, ...live],
  steps: [
    { id: 's1', title: 'The whole circle', narration: 'Watch a radius sweep round the circle. When it has turned through 360 degrees, it has covered the whole circle, of area pi r squared. The circle is a sector of angle 360 degrees.',
      set: { mode: 0, ang: 90 }, show: [...ids(sweep), ...ids(whole)], hide: ids([...sector, ...unitary, ...arc, ...segment, ...live]) },
    { id: 's2', title: 'The sector OAPB', narration: 'Now the radius turns only from O A to O B, through the angle theta. It fills the sector O A P B, with centre O and radius r.',
      set: { mode: 1 }, show: ids(sector), hide: ids(whole) },
    { id: 's3', title: 'The unitary method', narration: 'For 360 degrees, the area is pi r squared. For 1 degree, it is pi r squared over 360. So for theta degrees, the area of the sector is theta over 360, times pi r squared.',
      show: ids(unitary), hide: ['thCard', 'secCard'] },
    { id: 's4', title: 'The arc APB', narration: 'In the same way, the whole circle has length 2 pi r. So the length of the arc A P B is theta over 360, times 2 pi r.',
      show: ids(arc), hide: ids(unitary) },
    { id: 's5', title: 'The segment', narration: 'In Figure 11.4, take the triangle O A B away from the sector O A P B. What is left between the chord A B and the arc is the segment A P B.',
      show: ids(segment), hide: ['arcCard', 'arcName', 'arcRun'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to change the angle theta. The sector grows, and its area is always theta over 360 of the whole circle.',
      set: { mode: 2, ang: 90 }, show: ids(live), hide: ['arcGlow', 'segCard', 'segEq1', 'triLift', 'triGhost', 'segGlow'] },
  ],
  interactions: [{ type: 'slider', var: 'ang', label: 'The angle of the sector θ' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s3', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
