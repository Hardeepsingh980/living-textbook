// Class 10 Science, page 199: Figure 12.6, the magnetic field around a straight wire that carries a current.
// Charge runs round the printed circuit and down the copper wire from X to Y. The printed concentric circles light up
// as field lines, arrowheads and small compass needles ride round them in the direction of the field, and the printed
// compass at P points along it. The same rings light on the photograph of the iron filings. A step reverses the
// current, and every needle and arrow turns round. A slider sets the current: a larger current, a stronger field.
export const id = 'jesc1-12-005';
export const image = 'data/library/books/jesc1/ch12/p005.jpg';
export const where = { book: 'Science, class 10', printedPage: 199, figure: 'Figure 12.6', what: 'the magnetic field around a straight wire that carries a current' };

const f1 = (v) => Math.round(v * 10) / 10;
// ---- Figure 12.6 (a), read off the enlarged grid (page units)
const WX = 695.7;                    // the copper wire, from X (top) to Y (bottom)
const XT = 167.7, YB = 327.0;        // the top wire (through the rheostat and the ammeter) and the bottom wire (through K)
const RX = 908.7;                    // the right wire, through the battery
const CARD = [254, 300.5];           // the wire is hidden by the cardboard between these heights
const AMX = 857.4, KX = 770.4;       // the ammeter on the top wire, the key K on the bottom wire
const BAT = [226, 252];              // the battery's plates on the right wire (y range)
const C = { x: 695.7, y: 256.5 };    // the centre of the printed circles (where the wire meets the card)
const RINGS = [[15, 11.5], [34.3, 26], [45.3, 35.4]];   // the three printed dashed circles: half widths and half heights
const P = { x: 650.6, y: 261.6, r: 8.8 };              // the printed compass at P (the yellow ring)
// ---- Figure 12.6 (b), the photograph
const PH = { x0: 681.6, y0: 390.4, x1: 833.4, y1: 572.9 };
const PW = { x: 758.6, top: 392, tip: 484 };           // the copper wire in the photograph, and its end on the card
const PC = { x: 758.6, y: 487 }, PRINGS = [22, 40, 58], PK = 0.5;   // rings round it (half widths, and height / width)

const COPPER = '#ff7a1a', BLUE = '#1f8fd6', NORTH = '#e63946', SOUTH = '#2b2d42';
// ---- the circuit loop, from X down the wire, right along the bottom, up the right side, left along the top
const H = f1(YB - XT), W = f1(RX - WX), PER = f1(2 * (H + W));
const N = 18, GAP = PER / N;
const Si = (i) => `mod(ph + ${f1(i * GAP)}, ${PER})`;
const bx = (S) => `${WX} + clamp(${S} - ${H}, 0, ${W}) - clamp(${S} - ${f1(2 * H + W)}, 0, ${W})`;
const by = (S) => `${XT} + clamp(${S}, 0, ${H}) - clamp(${S} - ${f1(H + W)}, 0, ${H})`;
const hideAt = [[(CARD[0] + CARD[1]) / 2 - XT, (CARD[1] - CARD[0]) / 2 + 2], [2 * H + W + (RX - AMX), 11], [H + W + (YB - (BAT[0] + BAT[1]) / 2), 17], [H + (KX - WX), 9]];
const seen = (S) => hideAt.map(([c, r]) => `abs(${S} - ${f1(c)}) > ${f1(r)}`).join(' && ');

// ---- a point on a ring, and the unit vector along the field there (clockwise on the page when the current runs down)
const ex = (c, rx, a) => `${c.x} + ${rx}*cos(${a})`;
const ey = (c, ry, a) => `${c.y} + ${ry}*sin(${a})`;
const ux = (rx, ry, a) => `(-dir*${rx}*sin(${a})/sqrt(${rx * rx}*sin(${a})^2 + ${f1(ry * ry)}*cos(${a})^2))`;
const uy = (rx, ry, a) => `(dir*${ry}*cos(${a})/sqrt(${rx * rx}*sin(${a})^2 + ${f1(ry * ry)}*cos(${a})^2))`;
/** an arrowhead riding a ring */
const head = (id, c, rx, ry, a, s, extra) => {
  const X = ex(c, rx, a), Y = ey(c, ry, a), u = ux(rx, ry, a), v = uy(rx, ry, a);
  return { id, type: 'shape', shape: 'polygon', points: [[`${X} + ${s}*${u}`, `${Y} + ${s}*${v}`], [`${X} - ${0.6 * s}*${u} - ${0.6 * s}*${v}`, `${Y} - ${0.6 * s}*${v} + ${0.6 * s}*${u}`], [`${X} - ${0.6 * s}*${u} + ${0.6 * s}*${v}`, `${Y} - ${0.6 * s}*${v} - ${0.6 * s}*${u}`]], fill: '#0b4f9c', z: 6, ...extra };
};
/** a small compass that rides a ring: a face, a north half (red) and a south half, along the field */
const compass = (k, c, rx, ry, a, extra = {}) => {
  const X = ex(c, rx, a), Y = ey(c, ry, a), u = ux(rx, ry, a), v = uy(rx, ry, a);
  return [
    { id: `cf${k}`, type: 'shape', shape: 'circle', x: `${X} - 8.5`, y: `${Y} - 8.5`, w: 17, fill: '#fffbe6', z: 7, ...extra },
    { id: `cn${k}`, type: 'shape', shape: 'line', points: [[X, Y], [`${X} + 7*${u}`, `${Y} + 7*${v}`]], stroke: NORTH, strokeW: 3.5, z: 8, ...extra },
    { id: `cs${k}`, type: 'shape', shape: 'line', points: [[X, Y], [`${X} - 7*${u}`, `${Y} - 7*${v}`]], stroke: SOUTH, strokeW: 3.5, z: 8, ...extra },
  ];
};
const ring = (id, c, rx, ry, op, extra = {}) => ({ id, type: 'shape', shape: 'ellipse', x: f1(c.x - rx), y: f1(c.y - ry), w: f1(2 * rx), h: f1(2 * ry), stroke: BLUE, strokeW: 4, opacity: op, z: 3, ...extra });
// the field is stronger near the wire and with a larger current; the rings light inner first, outwards
const glowOp = (k) => `clamp((0.25 + 0.22*cur)*(1 - ${0.18 * k})*(0.55 + 0.45*sin(t*3 - ${k * 0.9})), 0, 1)`;
const pa = Math.PI;   // P is on the left of the outer ring
const PU = ux(RINGS[2][0], RINGS[2][1], f1(pa)), PV = uy(RINGS[2][0], RINGS[2][1], f1(pa));
const sameIds = ['cf0', 'cn0', 'cs0', 'cf1', 'cn1', 'cs1', 'cf2', 'cn2', 'cs2'];

export const scene = {
  kind: 'simulation', title: 'Magnetic field due to a current through a straight conductor', lang: 'en',
  vars: [
    { id: 'cur', label: 'Current', min: 1, max: 3, init: 2, step: 1 },
    { id: 'dir', label: 'Direction of the current', min: -1, max: 1, init: 1, step: 2 },
  ],
  derived: [
    { id: 'ph', expr: `mod(dir*26*cur*t, ${PER})` },
    { id: 'th', expr: 'dir*0.55*cur*t' },          // how far the arrows have ridden round the rings
  ],
  assets: [],
  elements: [
    // the circuit lit, and the copper wire glowing with the current
    { id: 'trace', type: 'path', points: [[WX, XT], [WX, YB], [RX, YB], [RX, XT]], closed: true, stroke: '#ffb703', strokeW: 5, opacity: '0.3 + 0.08*cur + 0.08*sin(t*3)', z: 0 },
    { id: 'wire1', type: 'shape', shape: 'line', points: [[WX, XT + 2], [WX, CARD[0]]], stroke: COPPER, strokeW: 6, opacity: '0.5 + 0.12*cur + 0.15*sin(t*6)', glow: true, z: 1 },
    { id: 'wire2', type: 'shape', shape: 'line', points: [[WX, CARD[1]], [WX, YB - 2]], stroke: COPPER, strokeW: 6, opacity: '0.5 + 0.12*cur + 0.15*sin(t*6)', glow: true, z: 1 },
    { id: 'pwire', type: 'shape', shape: 'polygon', points: [[PW.x - 5, PW.top], [PW.x + 5, PW.top], [PW.x + 5, PW.tip], [PW.x - 5, PW.tip]], fill: 'rgba(255,140,40,0.55)', glow: true, opacity: '0.4 + 0.12*cur + 0.15*sin(t*6)', z: 1 },
    // the charge
    ...Array.from({ length: N }, (_, i) => ({ id: `q${i}`, type: 'shape', shape: 'circle', x: `${bx(Si(i))} - 4.5`, y: `${by(Si(i))} - 4.5`, w: 9, fill: '#ffb703', stroke: '#ffffff', strokeW: 1.5, visible: seen(Si(i)), z: 5 })),
    ...Array.from({ length: 4 }, (_, i) => ({ id: `pq${i}`, type: 'shape', shape: 'circle', x: PW.x - 4.5, y: `${PW.top} + mod(dir*26*cur*t + ${i * 23}, ${PW.tip - PW.top - 4}) - 2.5`, w: 9, fill: '#ffb703', stroke: '#ffffff', strokeW: 1.5, z: 5 })),
    // the field lines on the printed circles, and on the photograph
    ...RINGS.map(([rx, ry], k) => ring(`ring${k}`, C, rx, ry, glowOp(k), { hidden: true })),
    ...PRINGS.map((rx, k) => ring(`pring${k}`, PC, rx, f1(rx * PK), glowOp(k), { hidden: true, strokeW: 3.5 })),
    // arrowheads ride round the rings in the direction of the field
    head('h0', C, ...RINGS[0], 'th*1.6', 5, { hidden: true }),
    head('h1', C, ...RINGS[0], `th*1.6 + ${f1(Math.PI)}`, 5, { hidden: true }),
    ...[0, 1, 2].map((j) => head(`h${2 + j}`, C, ...RINGS[1], `th + ${f1((2 * Math.PI * j) / 3 + 0.5)}`, 7, { hidden: true })),
    ...[0, 1].map((j) => head(`h${5 + j}`, C, ...RINGS[2], `th*0.8 + ${f1(Math.PI * j + 1.7)}`, 7, { hidden: true })),
    ...[0, 1, 2].map((j) => head(`ph${j}`, PC, PRINGS[1], f1(PRINGS[1] * PK), `th + ${f1((2 * Math.PI * j) / 3)}`, 6, { hidden: true })),
    ...[0, 1].map((j) => head(`pp${j}`, PC, PRINGS[2], f1(PRINGS[2] * PK), `th*0.8 + ${f1(Math.PI * j + 0.8)}`, 6, { hidden: true })),
    // small compasses ride round the outer rings; each needle points along the field
    ...compass(0, C, ...RINGS[2], `th*0.8 + ${f1(0.2)}`, { hidden: true }),
    ...compass(1, C, ...RINGS[1], `th + ${f1(2.6)}`, { hidden: true }),
    ...compass(2, C, ...RINGS[2], `th*0.8 + ${f1(3.9)}`, { hidden: true }),
    // the printed compass at P: its needle points along the field line through P
    { id: 'pFace', type: 'shape', shape: 'circle', x: P.x - 7.5, y: P.y - 7.5, w: 15, fill: '#fffbe6', hidden: true, z: 7 },
    { id: 'pN', type: 'shape', shape: 'line', points: [[P.x, P.y], [`${P.x} + 7*${PU}`, `${P.y} + 7*${PV}`]], stroke: NORTH, strokeW: 3.5, hidden: true, z: 8 },
    { id: 'pS', type: 'shape', shape: 'line', points: [[P.x, P.y], [`${P.x} - 7*${PU}`, `${P.y} - 7*${PV}`]], stroke: SOUTH, strokeW: 3.5, hidden: true, z: 8 },
    { id: 'pRing', type: 'shape', shape: 'circle', x: P.x - 14, y: P.y - 14, w: 28, stroke: NORTH, strokeW: 3, opacity: '0.6 + 0.4*sin(t*5)', hidden: true, z: 6 },
    // which figure the voice is on
    { id: 'boxA', type: 'shape', shape: 'rect', x: 586, y: 150, w: 336, h: 190, stroke: '#ffb703', strokeW: 3, opacity: '0.5 + 0.3*sin(t*3)', hidden: true, z: 0 },
    { id: 'boxB', type: 'shape', shape: 'rect', x: PH.x0 - 5, y: PH.y0 - 5, w: f1(PH.x1 - PH.x0 + 10), h: f1(PH.y1 - PH.y0 + 10), stroke: '#ffb703', strokeW: 4, opacity: '0.55 + 0.35*sin(t*3)', hidden: true, z: 0 },
    // notes, in the empty parts of the figure
    { id: 'curNote', type: 'label', text: 'current: X to Y', x: 846, y: 300, size: 18, scale: 0.4, bg: '#fff3c4', visible: 'dir > 0', z: 12 },
    { id: 'curNoteRev', type: 'label', text: 'current: Y to X', x: 846, y: 300, size: 18, scale: 0.4, bg: '#ffe1e1', visible: 'dir < 0', z: 12 },
    { id: 'fieldNote', type: 'label', text: 'magnetic field lines', x: 757, y: 556, size: 18, scale: 0.5, bg: '#dbeefe', hidden: true, z: 12 },
    { id: 'nNote', type: 'label', text: 'N: along the field', x: 842, y: 199, size: 18, scale: 0.4, bg: '#ffe1e1', hidden: true, z: 12 },
    { id: 'tryNote', type: 'label', text: 'current: {cur:0} of 3', x: 842, y: 199, size: 18, scale: 0.4, bg: '#fff9c4', hidden: true, z: 12 },
  ],
  steps: [
    { id: 's1', title: 'A current in a straight wire', narration: 'In Figure 12.6, the copper wire passes straight through the cardboard. Close the key, and a current flows down the wire from X to Y.', set: { dir: 1, cur: 2 }, show: ['boxA'], hide: ['ring0', 'ring1', 'ring2', 'pring0', 'pring1', 'pring2', 'h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ph0', 'ph1', 'ph2', 'pp0', 'pp1', ...sameIds, 'pFace', 'pN', 'pS', 'pRing', 'boxB', 'fieldNote', 'nNote', 'tryNote'] },
    { id: 's2', title: 'Concentric circles', narration: 'Tap the cardboard. The iron filings line up in concentric circles around the wire. These circles represent the magnetic field lines.', show: ['ring0', 'ring1', 'ring2', 'pring0', 'pring1', 'pring2', 'boxB', 'fieldNote'], hide: ['boxA'] },
    { id: 's3', title: 'The direction of the field', narration: 'Place a compass at P. The north pole of its needle gives the direction of the field line. The arrows show the field going round the wire.', show: ['pFace', 'pN', 'pS', 'pRing', 'nNote', 'h0', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ph0', 'ph1', 'ph2', 'pp0', 'pp1', 'boxA'], hide: ['boxB', 'fieldNote'] },
    { id: 's4', title: 'Needles all round', narration: 'Move the compass round a circle. At every point its needle lies along the circle, so the field lines go round and round the wire.', show: sameIds, hide: ['pRing', 'nNote', 'boxA'] },
    { id: 's5', title: 'Reverse the current', narration: 'Now reverse the current, so it flows up from Y to X. Every needle turns round. The direction of the magnetic field lines is reversed too.', set: { dir: -1 }, show: ['pRing'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to change the current. A larger current makes the magnetic field stronger, so the field lines glow brighter.', set: { dir: 1, cur: 3 }, show: ['tryNote'], hide: ['pRing'] },
  ],
  interactions: [{ type: 'slider', var: 'cur', label: 'Current' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [] },
};
