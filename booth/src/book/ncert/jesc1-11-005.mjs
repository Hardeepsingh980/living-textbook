// Class 10 Science, page 175: Figure 11.2, the electric circuit for studying Ohm's law.
// Charge runs round the printed loop along the printed wires, through as many cells as the slider connects (the
// dotted lines on the print). Each cell adds 1.5 V, as the page's activity says: the voltmeter across XY reads the
// sum, the current grows with it, and the page's own table fills in row by row. The page gives no current values, so
// the current is shown as a bar in units of the one-cell current, and V/I is shown only as "the same".
export const id = 'jesc1-11-005';
export const image = 'data/library/books/jesc1/ch11/p005.jpg';
export const where = { book: 'Science, class 10', printedPage: 175, figure: 'Figure 11.2', what: "the electric circuit for studying Ohm's law" };

const f1 = (v) => Math.round(v * 10) / 10;
// ---- the printed circuit, read off the enlarged grid (page units)
const BAT_Y = 594;            // the wire through the battery of four cells
const TOP_Y = 629;            // the top wire of the main loop (with the arrow pointing left)
const BOT_Y = 741;            // the bottom wire through X, R, Y, the ammeter and the key
const BAT_L = 583.3;          // the short wire from the + end of the battery down to the top wire
const LEFT_X = 532.2;         // the left side of the loop (arrow pointing down)
const RIGHT_X = 901.6;        // the right side of the loop
const CONN = [616.7, 646, 672.9, 702.7];   // the dotted connectors: after 1, 2, 3 or 4 cells
const CELLX = [600.5, 631.4, 659.6, 689.2]; // the centre of each cell's two plates
const PX = 581.1, PY = 696.7; // the dots at X and at Y
const R0 = 591, R1 = 686.7;   // the ends of the zigzag (the nichrome wire)
const AM = { x: 773.3, y: BOT_Y, r: 12.5 };   // the ammeter
const VM = { x: 634.4, y: 795.1, r: 10 };     // the voltmeter, on the branch from X down and back up to Y
const KEY = { x: 842.2, y: BOT_Y };           // the plug key K
// ---- the printed table (rows for 1, 2, 3, 4 cells)
const ROW = [1056, 1089, 1122, 1155];
const COL_I = 366, COL_V = 623, COL_R = 793;  // left of the current column, centres of the V and V/I columns
const TINT = 'rgba(203,239,251,0.78)';        // the blue of the activity box

// ---- the loop, in the direction of the printed arrows: from the connector up into the battery, left through the
// cells, down, left, down the left side, right along XY, the ammeter and the key, up the right side, left to the connector
const A1 = TOP_Y - BAT_Y;   // 35: up the connector (and down the short wire)
const DL = f1(BAT_L - LEFT_X), DV = f1(BOT_Y - TOP_Y), DB = f1(RIGHT_X - LEFT_X);
const LOOP = f1(2 * A1 + DL + 2 * DV + DB + (RIGHT_X - BAT_L));   // the same for any number of cells
const N = 22, GAP = LOOP / N;
const S = (i) => `mod(ph + ${f1(i * GAP)}, ${LOOP})`;
const bx = (i) => `cx - clamp(${S(i)} - ${A1}, 0, b) - clamp(${S(i)} - b - ${2 * A1}, 0, ${DL}) + clamp(${S(i)} - b - ${f1(2 * A1 + DL + DV)}, 0, ${DB}) - clamp(${S(i)} - b - ${f1(2 * A1 + DL + 2 * DV + DB)}, 0, ${f1(RIGHT_X)} - cx)`;
const by = (i) => `${TOP_Y} - clamp(${S(i)}, 0, ${A1}) + clamp(${S(i)} - b - ${A1}, 0, ${A1}) + clamp(${S(i)} - b - ${f1(2 * A1 + DL)}, 0, ${DV}) - clamp(${S(i)} - b - ${f1(2 * A1 + DL + DV + DB)}, 0, ${DV})`;
const AM_S = f1(2 * A1 + DL + DV + (AM.x - LEFT_X));   // where the ammeter is along the loop (plus b)
const seen = (i) => `abs(${S(i)} - b - ${AM_S}) > ${AM.r + 3}`;

const ORANGE = '#ff8a00', RED = '#e63946', GREEN = '#2a9d5c';
const G = { x: 752, y: 716, sx: 22, sy: 15 };   // the small graph inside the loop: origin, units per cell
const ring = (id, c, r, color, extra = {}) => ({ id, type: 'shape', shape: 'circle', x: c.x - r, y: c.y - r, w: 2 * r, stroke: color, strokeW: 4, opacity: '0.65 + 0.35*sin(t*5)', ...extra });

export const scene = {
  kind: 'simulation', title: "Ohm's law", lang: 'en',
  vars: [{ id: 'cells', label: 'Number of cells', min: 1, max: 4, init: 1, step: 1 }],
  derived: [
    { id: 'V', expr: '1.5*cells', label: 'Potential difference across XY', unit: 'V' },
    { id: 'cx', expr: `cells < 1.5 ? ${CONN[0]} : (cells < 2.5 ? ${CONN[1]} : (cells < 3.5 ? ${CONN[2]} : ${CONN[3]}))` },
    { id: 'b', expr: `cx - ${BAT_L}` },
    { id: 'ph', expr: '34*cells*t' },
  ],
  assets: [],
  elements: [
    // the path the current takes, lit; it runs through the connected cells only
    { id: 'trace', type: 'path', points: [['cx', TOP_Y], ['cx', BAT_Y], [BAT_L, BAT_Y], [BAT_L, TOP_Y], [LEFT_X, TOP_Y], [LEFT_X, BOT_Y], [RIGHT_X, BOT_Y], [RIGHT_X, TOP_Y]], closed: true, stroke: '#ffb703', strokeW: 6, opacity: '0.35 + 0.08*cells + 0.1*sin(t*3)', z: 0 },
    // cells not connected fade back into the paper; connected ones glow
    { id: 'unused', type: 'shape', shape: 'polygon', points: [['cx + 3', BAT_Y - 10], [708, BAT_Y - 10], [708, BAT_Y + 9], ['cx + 3', BAT_Y + 9]], fill: TINT, visible: 'cells < 4', z: 1 },
    ...CELLX.map((x, k) => ({ id: `cg${k}`, type: 'shape', shape: 'ellipse', x: x - 11, y: BAT_Y - 15, w: 22, h: 30, fill: 'rgba(255,183,3,0.55)', glow: true, opacity: `0.6 + 0.3*sin(t*4 + ${k})`, visible: `cells >= ${k + 1}`, z: 1 })),
    // the nichrome wire XY: brighter as the current grows
    { id: 'wireGlow', type: 'shape', shape: 'ellipse', x: R0 - 4, y: BOT_Y - 11, w: R1 - R0 + 8, h: 20, fill: 'rgba(255,120,40,0.5)', glow: true, opacity: '0.25 + 0.17*cells + 0.08*sin(t*6)', z: 1 },
    // the charge: beads on the printed wire, faster with more cells
    ...Array.from({ length: N }, (_, i) => ({ id: `q${i}`, type: 'shape', shape: 'circle', x: `${bx(i)} - 5`, y: `${by(i)} - 5`, w: 10, fill: ORANGE, stroke: '#ffffff', strokeW: 2, visible: seen(i), z: 5 })),
    // the meters
    ring('amRing', AM, 19, RED, { hidden: true }),
    ring('vmRing', VM, 17, GREEN, { hidden: true }),
    { id: 'vBranch', type: 'path', points: [[PX, BOT_Y], [PX, VM.y], [VM.x - VM.r, VM.y]], stroke: GREEN, strokeW: 4, opacity: 0.7, hidden: true, z: 2 },
    { id: 'vBranch2', type: 'path', points: [[PY, BOT_Y], [PY, VM.y], [VM.x + VM.r, VM.y]], stroke: GREEN, strokeW: 4, opacity: 0.7, hidden: true, z: 2 },
    { id: 'xyMark', type: 'shape', shape: 'circle', x: `${PX} - 7 - 2*sin(t*5)`, y: `${BOT_Y} - 7 - 2*sin(t*5)`, w: '14 + 4*sin(t*5)', fill: 'rgba(42,157,92,0.55)', glow: true, hidden: true, z: 3 },
    { id: 'yMark', type: 'shape', shape: 'circle', x: `${PY} - 7 - 2*sin(t*5)`, y: `${BOT_Y} - 7 - 2*sin(t*5)`, w: '14 + 4*sin(t*5)', fill: 'rgba(42,157,92,0.55)', glow: true, hidden: true, z: 3 },
    { id: 'vCard', type: 'label', text: 'V = {V:0.1} V', x: VM.x + 4, y: 769, size: 18, scale: 0.55, bg: '#e2f5e3', hidden: true, z: 12 },
    { id: 'aCard', type: 'label', text: 'I = {cells:0} × the one-cell current', x: 808, y: 776, size: 18, scale: 0.5, bg: '#ffe1e1', hidden: true, z: 12 },
    { id: 'batCard', type: 'label', text: '{cells:0} × 1.5 V = {V:0.1} V', x: 812, y: 600, size: 18, scale: 0.6, bg: '#fff3c4', z: 12 },
    // the page's table fills in: the current as a bar (units of the 1-cell current), V in volts, and V/I the same
    ...ROW.flatMap((y, r) => [
      { id: `bar${r}`, type: 'shape', shape: 'polygon', points: [[COL_I + 14, y - 7], [COL_I + 14 + 32 * (r + 1), y - 7], [COL_I + 14 + 32 * (r + 1), y + 7], [COL_I + 14, y + 7]], fill: ORANGE, stroke: '#7a3b00', strokeW: 2, visible: `cells >= ${r + 1}`, hidden: true, z: 6, anim: [{ prop: 'scale', from: 0.4, to: 1, dur: 0.5, ease: 'back' }] },
      { id: `tv${r}`, type: 'label', text: `${(1.5 * (r + 1)).toFixed(1)} V`, x: COL_V, y, size: 18, scale: 0.55, bg: '#e2f5e3', visible: `cells >= ${r + 1}`, hidden: true, z: 7 },
      { id: `tr${r}`, type: 'label', text: 'the same', x: COL_R, y, size: 18, scale: 0.55, bg: '#fff3c4', visible: `cells >= ${r + 1}`, hidden: true, z: 7, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.4, delay: 0.3 * r }] },
    ]),
    { id: 'rowRing', type: 'shape', shape: 'rect', x: 162, y: `${ROW[0] - 16} + 33*(cells - 1)`, w: 702, h: 32, stroke: RED, strokeW: 3, fill: 'rgba(230,57,70,0.06)', opacity: '0.7 + 0.3*sin(t*4)', hidden: true, z: 5 },
    { id: 'colRing', type: 'shape', shape: 'rect', x: 721, y: ROW[0] - 18, w: 145, h: 134, stroke: '#ffb703', strokeW: 4, opacity: '0.6 + 0.35*sin(t*4)', glow: true, hidden: true, z: 5 },
    // a small graph of V against I inside the loop: a straight line through the origin
    { id: 'gx', type: 'shape', shape: 'arrow', points: [[G.x, G.y], [G.x + 4 * G.sx + 18, G.y]], stroke: '#333333', strokeW: 3, hidden: true, z: 4 },
    { id: 'gy', type: 'shape', shape: 'arrow', points: [[G.x, G.y], [G.x, G.y - 4 * G.sy - 14]], stroke: '#333333', strokeW: 3, hidden: true, z: 4 },
    { id: 'gline', type: 'path', points: [[G.x, G.y], [G.x + 4 * G.sx, G.y - 4 * G.sy]], stroke: GREEN, strokeW: 4, hidden: true, z: 5 },
    { id: 'gdot', type: 'shape', shape: 'circle', x: `${G.x} + ${G.sx}*cells - 6`, y: `${G.y} - ${G.sy}*cells - 6`, w: 12, fill: RED, stroke: '#ffffff', strokeW: 2, hidden: true, z: 6 },
    { id: 'gI', type: 'label', text: 'I', x: G.x + 4 * G.sx + 30, y: G.y - 14, size: 18, scale: 0.5, hidden: true, z: 7 },
    { id: 'gV', type: 'label', text: 'V', x: G.x - 13, y: G.y - 4 * G.sy - 6, size: 18, scale: 0.5, hidden: true, z: 7 },
    { id: 'ratio', type: 'label', text: 'V ÷ I stays the same', x: 640, y: 684, size: 18, scale: 0.55, bg: '#fff3c4', hidden: true, z: 12, anim: [{ prop: 'scale', from: 0.3, to: 0.55, dur: 0.5, ease: 'back' }] },
    { id: 'tryNote', type: 'label', text: 'Slide: 1 to 4 cells', x: 640, y: 684, size: 18, scale: 0.55, bg: '#fff9c4', hidden: true, z: 12 },
  ],
  steps: [
    { id: 's1', title: 'Figure 11.2', narration: 'This is the circuit of Figure 11.2. One cell of 1.5 volts drives a current round the loop: through the nichrome wire XY, the ammeter and the plug key K.', set: { cells: 1 }, hide: ['amRing', 'vmRing', 'vBranch', 'vBranch2', 'xyMark', 'yMark', 'vCard', 'aCard', 'bar0', 'bar1', 'bar2', 'bar3', 'tv0', 'tv1', 'tv2', 'tv3', 'tr0', 'tr1', 'tr2', 'tr3', 'rowRing', 'colRing', 'gx', 'gy', 'gline', 'gdot', 'gI', 'gV', 'ratio', 'tryNote'] },
    { id: 's2', title: 'The two meters', narration: 'The ammeter measures the current I. The voltmeter, joined across X and Y, measures the potential difference V. With one cell, V is 1.5 volts.', show: ['amRing', 'vmRing', 'vBranch', 'vBranch2', 'xyMark', 'yMark', 'vCard', 'aCard', 'bar0', 'tv0', 'rowRing'] },
    { id: 's3', title: 'Two cells', narration: 'Now two cells are connected. The potential difference is 3 volts, and the current through the wire grows with it.', set: { cells: 2 }, show: ['bar1', 'tv1'], hide: ['vBranch', 'vBranch2'] },
    { id: 's4', title: 'Three and four cells', narration: 'Connect three cells, then four. V becomes 4.5 volts, then 6 volts, and the current keeps rising.', set: { cells: 4 }, show: ['bar2', 'tv2', 'bar3', 'tv3'] },
    { id: 's5', title: 'The ratio V to I', narration: 'Now divide V by I for each pair. The ratio comes out the same every time. So the graph of V against I is a straight line.', show: ['tr0', 'tr1', 'tr2', 'tr3', 'colRing', 'gx', 'gy', 'gline', 'gdot', 'gI', 'gV', 'ratio'], hide: ['rowRing', 'amRing', 'vmRing', 'xyMark', 'yMark'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to connect one to four cells. Watch the charge, the meters and the dot on the graph.', set: { cells: 2 }, show: ['tryNote', 'rowRing', 'amRing', 'vmRing'], hide: ['ratio', 'colRing'] },
  ],
  interactions: [{ type: 'slider', var: 'cells', label: 'Number of cells' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [] },
};
