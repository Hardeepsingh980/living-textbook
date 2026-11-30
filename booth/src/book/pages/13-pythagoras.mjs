// Page: the Pythagoras theorem. A 3-4-5 right triangle with a square on each side, each ruled into unit squares.
// The 9 and the 16 unit squares are cut-outs that lift off, turn and fly into the 25 places of the big square.
// Then two sliders change the short sides and the three squares are drawn again from a and b.
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'pythagoras';
const S = SUBJECTS.maths;
const U = 64;                                   // one unit of length, in page units
const C = { x: 372, y: 888 };                   // the right angle
const A = { x: C.x, y: C.y - 3 * U };           // top of side a (3 units, upright)
const B = { x: C.x + 4 * U, y: C.y };           // end of side b (4 units, level)
// a point of the big square: i units along the longest side from A, j units out from it
const cp = (i, j) => [A.x + U * (i * 0.8 + j * 0.6), A.y + U * (i * 0.6 - j * 0.8)];
const f1 = (v) => Number(v.toFixed(1));
const BLUE = { fill: '#8db8ef', ink: '#2c5aa0', soft: '#dbe7f7' }, ORANGE = { fill: '#f6b765', ink: '#a55e0f', soft: '#fde9cc' }, GREEN = { fill: '#8fd3a2', ink: '#1f7a3d', soft: '#dff3e4' };
const K1 = { x: 92, y: 410 }, K2 = { x: 92, y: 498 };   // the two unit squares of the key (the cut-outs are copied from these)

const tile = (x, y, c) => `<rect x="${f1(x)}" y="${f1(y)}" width="${U}" height="${U}" fill="${c.fill}" stroke="${c.ink}" stroke-width="1.6"/>`;
const aCell = (p, q) => [C.x - 3 * U + (p + 0.5) * U, A.y + (q + 0.5) * U];      // centres of the 9 unit squares
const bCell = (p, q) => [C.x + (p + 0.5) * U, C.y + (q + 0.5) * U];              // centres of the 16 unit squares
const poly = (pts) => pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ');

const TBL = { x: 650, y: 912, w: 280, h: 232 }, RULE = { x: 80, y: 912, w: 270, h: 232 };
const figure = `
<polygon points="${poly([cp(0, 0), cp(5, 0), cp(5, 5), cp(0, 5)])}" fill="#fbfaf4" stroke="#333" stroke-width="1.8"/>
<g stroke="#8d8d8d" stroke-width="1.4">${[1, 2, 3, 4].map((k) => `<path d="M${poly([cp(k, 0)])} L${poly([cp(k, 5)])} M${poly([cp(0, k)])} L${poly([cp(5, k)])}"/>`).join('')}</g>
${[0, 1, 2].flatMap((q) => [0, 1, 2].map((p) => tile(aCell(p, q)[0] - U / 2, aCell(p, q)[1] - U / 2, BLUE))).join('')}
${[0, 1, 2, 3].flatMap((q) => [0, 1, 2, 3].map((p) => tile(bCell(p, q)[0] - U / 2, bCell(p, q)[1] - U / 2, ORANGE))).join('')}
<polygon points="${poly([[C.x, C.y], [A.x, A.y], [B.x, B.y]])}" fill="#ffe9a8" stroke="#2b2b2b" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M${C.x + 24} ${C.y} V${C.y - 24} H${C.x}" fill="none" stroke="#2b2b2b" stroke-width="1.8"/>
${tag(C.x + 12, C.y - 86, '<tspan font-style="italic" font-weight="700">a</tspan> = 3', 'font-size="21"')}
${tag(C.x + 100, C.y - 12, '<tspan font-style="italic" font-weight="700">b</tspan> = 4', 'font-size="21"')}
${tag(0, 0, '<tspan font-style="italic" font-weight="700">c</tspan> = 5', `font-size="21" text-anchor="middle" transform="translate(${f1(A.x + 0.56 * 4 * U - 11)} ${f1(A.y + 0.56 * 3 * U + 21)}) rotate(36.87)"`)}
${tile(K1.x, K1.y, BLUE)}${tile(K2.x, K2.y, ORANGE)}
${tag(K1.x - 4, K1.y - 20, 'KEY', `font-weight="700" font-size="17" letter-spacing="1.5" style="fill:${S.ink}"`)}
${tag(K1.x + U + 20, K1.y + 28, 'one unit square of')}${tag(K1.x + U + 20, K1.y + 52, 'the square on side <tspan font-style="italic" font-weight="700">a</tspan>')}
${tag(K2.x + U + 20, K2.y + 28, 'one unit square of')}${tag(K2.x + U + 20, K2.y + 52, 'the square on side <tspan font-style="italic" font-weight="700">b</tspan>')}
${tag(K1.x - 4, K2.y + U + 38, 'Each unit square has area 1.', 'font-size="18"')}
<rect x="${RULE.x}" y="${RULE.y}" width="${RULE.w}" height="${RULE.h}" fill="${S.wash}" stroke="${S.ink}" stroke-width="1.6"/>
${tag(RULE.x + 18, RULE.y + 32, 'THE RULE', `font-weight="700" font-size="17" letter-spacing="1.5" style="fill:${S.ink}"`)}
${text(RULE.x + RULE.w / 2, RULE.y + 84, '<tspan font-style="italic">a</tspan>² + <tspan font-style="italic">b</tspan>² = <tspan font-style="italic">c</tspan>²', 38, 'text-anchor="middle" font-weight="700"')}
${text(RULE.x + RULE.w / 2, RULE.y + 128, '3² + 4² = 5²', 25, 'text-anchor="middle"')}
${text(RULE.x + RULE.w / 2, RULE.y + 164, '9 + 16 = 25', 25, 'text-anchor="middle"')}
<path d="M${RULE.x + 18} ${RULE.y + 182} H${RULE.x + RULE.w - 18}" stroke="${S.ink}" stroke-width="1"/>
${text(RULE.x + RULE.w / 2, RULE.y + 214, 'so <tspan font-style="italic">c</tspan> = √(<tspan font-style="italic">a</tspan>² + <tspan font-style="italic">b</tspan>²)', 22, 'text-anchor="middle"')}
<rect x="${TBL.x}" y="${TBL.y}" width="${TBL.w}" height="${TBL.h}" fill="#fff" stroke="${S.ink}" stroke-width="1.6"/>
<rect x="${TBL.x}" y="${TBL.y}" width="${TBL.w}" height="42" fill="${S.ink}"/>
${['Side', 'Length', 'Area'].map((s, i) => tag(TBL.x + [36, 112, 216][i], TBL.y + 28, s, 'text-anchor="middle" font-size="16" font-weight="700" style="fill:#fff"')).join('')}
${[['a', 3, 9, BLUE.fill], ['b', 4, 16, ORANGE.fill], ['c', 5, 25, '#fbfaf4']].map(([n, len, ar, col], i) => { const y = TBL.y + 42 + i * 46; return `<path d="M${TBL.x} ${y + 46} H${TBL.x + TBL.w}" stroke="${S.ink}" stroke-width="1"/><rect x="${TBL.x + 12}" y="${y + 13}" width="20" height="20" fill="${col}" stroke="#333" stroke-width="1.2"/>${tag(TBL.x + 50, y + 30, n, 'text-anchor="middle" font-style="italic" font-weight="700" font-size="21"')}${tag(TBL.x + 112, y + 30, len, 'text-anchor="middle" font-size="20"')}${tag(TBL.x + 216, y + 30, `${len} × ${len} = ${ar}`, 'text-anchor="middle" font-size="20"')}`; }).join('')}
<path d="M${TBL.x + 72} ${TBL.y + 42} V${TBL.y + 180} M${TBL.x + 152} ${TBL.y + 42} V${TBL.y + 180}" stroke="${S.ink}" stroke-width="1"/>
${tag(TBL.x + TBL.w / 2, TBL.y + 213, '9 + 16 = 25', 'text-anchor="middle" font-size="22" font-weight="700"')}
`;

export const head = {
  n: 13, subject: 'maths', chapter: 'Triangles and squares', title: 'The Pythagoras theorem',
  intro: 'A <b>right triangle</b> has one square corner. The side opposite that corner is the longest side, the <b>hypotenuse</b>. Draw a square on each of the three sides. The two small squares together have the same area as the square on the hypotenuse.',
  caption: 'A right triangle with sides of 3, 4 and 5 units, and the square on each side', captionY: 1180,
  think: 'The short sides of a right triangle are 6 and 8 units long. How long is its longest side?', thinkY: 1206, thinkH: 96,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const TS = 70;                         // the box of a cut-out square (its picture is a little larger than the square: the edge and the trim)
const LX = 1.5, LY = 2.4;              // a cut-out floats a little up and left of its place; this puts it back
const fly = (name, asset, home, target, turn, delay, dur, z) => ({
  id: name, type: 'sprite', asset, x: f1(home[0] - TS / 2 + LX), y: f1(home[1] - TS / 2 + LY), w: TS, h: TS, z, hidden: true,
  anim: [
    { prop: 'x', from: f1(home[0] - TS / 2 + LX), to: f1(target[0] - TS / 2 + LX), dur, delay, ease: 'inout' },
    { prop: 'y', from: f1(home[1] - TS / 2 + LY), to: f1(target[1] - TS / 2 + LY), dur, delay, ease: 'inout' },
    { prop: 'rot', from: 0, to: turn, dur, delay, ease: 'inout' },
    { prop: 'scale', keys: [{ t: 0, v: 1 }, { t: 0.5, v: 1.3 }, { t: 1, v: 1 }], dur, delay },
  ],
});
// the 9: the column next to the triangle leaves first and lands next to the blue block's inner edge
const aOrder = [2, 1, 0].flatMap((p) => [0, 1, 2].map((q) => ({ home: aCell(p, q), target: cp(q + 0.5, 4 - p + 0.5) })));
const aTiles = aOrder.map((m, k) => fly(`ta${k}`, 'cutA', m.home, m.target, 126.87, 1.2 + k * 0.36, 1.1, 30 + k));
// the 16: two rows along the longest side, then the two columns at the far end
const bTargets = [...[0, 1].flatMap((j) => [0, 1, 2, 3, 4].map((i) => cp(i + 0.5, j + 0.5))), ...[3, 4].flatMap((i) => [2, 3, 4].map((j) => cp(i + 0.5, j + 0.5)))];
const bTiles = bTargets.map((target, k) => fly(`tb${k}`, 'cutB', bCell(k % 4, Math.floor(k / 4)), target, -53.13, 0.9 + k * 0.2, 1.0, 40 + k));
const ids = (list) => list.map((e) => e.id);

const hole = (name, x, y, n) => ({ id: name, type: 'shape', shape: 'polygon', points: [[x + 2, y + 2], [x + n * U - 2, y + 2], [x + n * U - 2, y + n * U - 2], [x + 2, y + n * U - 2]], fill: 'rgba(255,255,255,0.84)', opacity: 0, z: 10, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.25, delay: 0.5 }] });
const pulse = (k) => `0.5 + 0.4*sin(t*3 + ${k})`;
const pop = (delay) => [{ prop: 'opacity', from: 0, to: 1, dur: 0.3, delay }, { prop: 'scale', from: 0.3, to: 1, dur: 0.5, delay, ease: 'back' }];
const NOTE = { x: 812, y1: 404, y2: 470 };
// the lines that rule the two small squares when the sliders have changed them
const rules = [1, 2, 3].flatMap((k) => [
  { id: `aV${k}`, type: 'shape', shape: 'line', points: [[C.x - k * U, `${C.y} - a*${U}`], [C.x - k * U, C.y]], stroke: BLUE.ink, strokeW: 3.5, opacity: 0.75, visible: `a > ${k}`, z: 46, hidden: true },
  { id: `aH${k}`, type: 'shape', shape: 'line', points: [[`${C.x} - a*${U}`, C.y - k * U], [C.x, C.y - k * U]], stroke: BLUE.ink, strokeW: 3.5, opacity: 0.75, visible: `a > ${k}`, z: 46, hidden: true },
  { id: `bV${k}`, type: 'shape', shape: 'line', points: [[C.x + k * U, C.y], [C.x + k * U, `${C.y} + b*${U}`]], stroke: ORANGE.ink, strokeW: 3.5, opacity: 0.75, visible: `b > ${k}`, z: 46, hidden: true },
  { id: `bH${k}`, type: 'shape', shape: 'line', points: [[C.x, C.y + k * U], [`${C.x} + b*${U}`, C.y + k * U]], stroke: ORANGE.ink, strokeW: 3.5, opacity: 0.75, visible: `b > ${k}`, z: 46, hidden: true },
]);

const dynamic = ['patch', 'dynTri', 'dynA', 'dynB', 'dynC', ...ids(rules), 'numA', 'numB', 'numC', 'liveSum', 'liveC'];
const still = ['glowA', 'glowB', 'glowC', 'corner'];

export const scene = {
  kind: 'simulation', title: 'The Pythagoras theorem', lang: 'en',
  vars: [
    { id: 'a', label: 'Side a', min: 1, max: 4, init: 3, step: 1, unit: 'units' },
    { id: 'b', label: 'Side b', min: 1, max: 4, init: 4, step: 1, unit: 'units' },
  ],
  derived: [
    { id: 'a2', expr: 'a*a', label: 'Area of the square on a' },
    { id: 'b2', expr: 'b*b', label: 'Area of the square on b' },
    { id: 'c2', expr: 'a*a + b*b', label: 'Area of the square on c' },
    { id: 'c', expr: 'sqrt(a*a + b*b)', label: 'Side c', unit: 'units' },
    // a dot that runs round the triangle: up side a, down the longest side, back along side b
    { id: 'rs', expr: 'mod(t*2.4, a + b + c)' },
    { id: 'rx', expr: `${C.x} + ${U}*if(rs < a, 0, if(rs < a + c, (rs - a)*b/c, a + b + c - rs))` },
    { id: 'ry', expr: `${C.y} - ${U}*if(rs < a, rs, if(rs < a + c, a - (rs - a)*a/c, 0))` },
    // counting the 25 places of the big square
    { id: 'cnt', expr: 'floor(mod(t*3.2, 25)) + 1', label: 'Places counted' },
    { id: 'hx', expr: `${A.x} + ${U}*((mod(cnt - 1, 5) + 0.5)*0.8 + (floor((cnt - 1)/5) + 0.5)*0.6)` },
    { id: 'hy', expr: `${A.y} + ${U}*((mod(cnt - 1, 5) + 0.5)*0.6 - (floor((cnt - 1)/5) + 0.5)*0.8)` },
  ],
  assets: [
    { id: 'cutA', type: 'crop', box: [K1.x - 8, K1.y - 8, K1.x + U + 8, K1.y + U + 8], tight: true },
    { id: 'cutB', type: 'crop', box: [K2.x - 8, K2.y - 8, K2.x + U + 8, K2.y + U + 8], tight: true },
  ],
  elements: [
    // the three sides glow, and a dot runs round the triangle
    { id: 'glowA', type: 'shape', shape: 'line', points: [[C.x, C.y], [A.x, A.y]], stroke: '#2c6fd6', strokeW: 8, opacity: pulse(0), glow: true, z: 3, hidden: true },
    { id: 'glowB', type: 'shape', shape: 'line', points: [[C.x, C.y], [B.x, B.y]], stroke: '#f08a00', strokeW: 8, opacity: pulse(2.1), glow: true, z: 3, hidden: true },
    { id: 'glowC', type: 'shape', shape: 'line', points: [[A.x, A.y], [B.x, B.y]], stroke: '#e63946', strokeW: 8, opacity: pulse(4.2), glow: true, z: 3, hidden: true },
    { id: 'corner', type: 'shape', shape: 'polygon', points: [[C.x, C.y], [C.x + 26, C.y], [C.x + 26, C.y - 26], [C.x, C.y - 26]], fill: 'rgba(230,57,70,0.3)', stroke: '#e63946', strokeW: 4, opacity: '0.55 + 0.45*sin(t*4)', z: 4, hidden: true },
    // the places that the unit squares leave
    hole('holeA', C.x - 3 * U, A.y, 3), hole('holeB', C.x, C.y, 4),
    // the printed unit squares: cut-outs that lift, turn and fly to the big square
    ...aTiles, ...bTiles,
    { id: 'n9', type: 'label', text: '9', x: f1(cp(1.5, 3.5)[0]), y: f1(cp(1.5, 3.5)[1]), size: 30, weight: 'bold', bg: BLUE.soft, opacity: 0, z: 80, hidden: true, anim: pop(5.0) },
    { id: 'n16', type: 'label', text: '16', x: f1(cp(4, 2.5)[0]), y: f1(cp(4, 2.5)[1]), size: 30, weight: 'bold', bg: ORANGE.soft, opacity: 0, z: 80, hidden: true, anim: pop(4.8) },
    { id: 'full', type: 'particles', preset: 'sparkle', region: [430, 430, 830, 880], rate: 26, color: '#ffb703', opacity: 0, z: 85, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.4, delay: 4.6 }] },
    // counting the big square
    { id: 'blockA', type: 'shape', shape: 'polygon', points: [cp(0, 2), cp(3, 2), cp(3, 5), cp(0, 5)].map((p) => p.map(f1)), stroke: '#1d4fa8', strokeW: 6, opacity: '0.5 + 0.5*sin(t*3)', z: 70, hidden: true },
    { id: 'blockB', type: 'shape', shape: 'polygon', points: [cp(0, 0), cp(5, 0), cp(5, 5), cp(3, 5), cp(3, 2), cp(0, 2)].map((p) => p.map(f1)), stroke: '#c46a00', strokeW: 6, opacity: '0.5 - 0.5*sin(t*3)', z: 70, hidden: true },
    { id: 'ring', type: 'shape', shape: 'polygon', points: [['hx + 44.8', 'hy - 6.4'], ['hx + 6.4', 'hy + 44.8'], ['hx - 44.8', 'hy + 6.4'], ['hx - 6.4', 'hy - 44.8']], fill: 'rgba(255,255,255,0.45)', stroke: '#e63946', strokeW: 6, z: 72, hidden: true },
    { id: 'sum', type: 'label', text: '9 + 16 = 25', x: NOTE.x, y: NOTE.y1, size: 30, weight: 'bold', bg: '#fff9c4', z: 82, hidden: true },
    { id: 'count', type: 'label', text: 'counted: {cnt:0}', x: NOTE.x, y: NOTE.y2, size: 26, bg: '#ffe1e1', z: 82, hidden: true },
    // the rule: each square lights up in turn
    { id: 'outA', type: 'shape', shape: 'square', points: [[C.x, C.y], [A.x, A.y]], away: [B.x, B.y], stroke: '#2c6fd6', strokeW: 8, opacity: 'max(0, sin(t*1.6))', glow: true, z: 74, hidden: true },
    { id: 'outB', type: 'shape', shape: 'square', points: [[C.x, C.y], [B.x, B.y]], away: [A.x, A.y], stroke: '#f08a00', strokeW: 8, opacity: 'max(0, sin(t*1.6 - 1.2))', glow: true, z: 74, hidden: true },
    { id: 'outC', type: 'shape', shape: 'square', points: [[A.x, A.y], [B.x, B.y]], away: [C.x, C.y], stroke: '#e63946', strokeW: 8, opacity: 'max(0, sin(t*1.6 - 2.4))', glow: true, z: 74, hidden: true },
    { id: 'rule', type: 'label', text: 'a² + b² = c²', x: NOTE.x, y: NOTE.y2, size: 30, weight: 'bold', bg: '#e2f5e3', z: 82, hidden: true, anim: pop(0.2) },
    // another triangle: the sliders set a and b, and everything is drawn again from them
    { id: 'patch', type: 'shape', shape: 'polygon', points: [[368, 372], [890, 372], [890, 892], [632, 892], [632, 1148], [368, 1148], [368, 892], [112, 892], [112, 628], [368, 628]], fill: 'rgba(255,255,255,0.9)', z: 40, hidden: true },
    { id: 'dynA', type: 'shape', shape: 'square', points: [[C.x, C.y], [C.x, `${C.y} - a*${U}`]], away: [C.x + 200, C.y - 60], fill: 'rgba(141,184,239,0.55)', stroke: BLUE.ink, strokeW: 5, z: 44, hidden: true },
    { id: 'dynB', type: 'shape', shape: 'square', points: [[C.x, C.y], [`${C.x} + b*${U}`, C.y]], away: [C.x + 60, C.y - 200], fill: 'rgba(246,183,101,0.55)', stroke: ORANGE.ink, strokeW: 5, z: 44, hidden: true },
    { id: 'dynC', type: 'shape', shape: 'square', points: [[C.x, `${C.y} - a*${U}`], [`${C.x} + b*${U}`, C.y]], away: [C.x, C.y], fill: 'rgba(143,211,162,0.55)', stroke: GREEN.ink, strokeW: 5, z: 44, hidden: true },
    ...rules,
    { id: 'dynTri', type: 'shape', shape: 'polygon', points: [[C.x, C.y], [C.x, `${C.y} - a*${U}`], [`${C.x} + b*${U}`, C.y]], fill: 'rgba(255,225,130,0.95)', stroke: '#2b2b2b', strokeW: 5, z: 48, hidden: true },
    { id: 'numA', type: 'label', text: '{a2:0}', x: `${C.x} - a*${U / 2}`, y: `${C.y} - a*${U / 2}`, size: 30, weight: 'bold', bg: BLUE.soft, z: 84, hidden: true },
    { id: 'numB', type: 'label', text: '{b2:0}', x: `${C.x} + b*${U / 2}`, y: `${C.y} + b*${U / 2}`, size: 30, weight: 'bold', bg: ORANGE.soft, z: 84, hidden: true },
    { id: 'numC', type: 'label', text: '{c2:0}', x: `${C.x} + (a + b)*${U / 2}`, y: `${C.y} - (a + b)*${U / 2}`, size: 30, weight: 'bold', bg: GREEN.soft, z: 84, hidden: true },
    { id: 'liveSum', type: 'label', text: '{a2:0} + {b2:0} = {c2:0}', x: NOTE.x, y: NOTE.y1, size: 30, weight: 'bold', bg: '#fff9c4', z: 86, hidden: true },
    { id: 'liveC', type: 'label', text: 'side c = {c:0.01}', x: NOTE.x, y: NOTE.y2, size: 26, bg: GREEN.soft, z: 86, hidden: true },
    { id: 'runGlow', type: 'shape', shape: 'circle', x: 'rx - 22', y: 'ry - 22', w: 44, fill: 'rgba(230,57,70,0.35)', glow: true, z: 88 },
    { id: 'runner', type: 'shape', shape: 'circle', x: 'rx - 10', y: 'ry - 10', w: 20, fill: '#e63946', z: 89 },
    // the two squares of the key stay in their places (and so the page's own copies stay in view under them)
    { id: 'keyA', type: 'sprite', asset: 'cutA', x: K1.x + U / 2 - TS / 2 + LX, y: K1.y + U / 2 - TS / 2 + LY, w: TS, h: TS, z: 95, anim: [{ prop: 'scale', from: 1, to: 1.1, dur: 0.9, loop: 'pingpong' }] },
    { id: 'keyB', type: 'sprite', asset: 'cutB', x: K2.x + U / 2 - TS / 2 + LX, y: K2.y + U / 2 - TS / 2 + LY, w: TS, h: TS, z: 95, anim: [{ prop: 'scale', from: 1, to: 1.1, dur: 0.9, delay: 0.45, loop: 'pingpong' }] },
  ],
  steps: [
    { id: 's1', title: 'Nine small squares', narration: 'This right triangle has a square on each side. The square on side a has nine small squares. Watch them fly to the big square on the longest side.',
      set: { a: 3, b: 4 }, show: [...still, 'holeA', ...ids(aTiles), 'n9'], hide: [...dynamic, 'holeB', ...ids(bTiles), 'n16', 'full', 'blockA', 'blockB', 'ring', 'sum', 'count', 'outA', 'outB', 'outC', 'rule'] },
    { id: 's2', title: 'Sixteen more', narration: 'The square on side b has sixteen small squares. They fill the rest of the big square exactly. No place is empty, and nothing is left over.',
      show: ['holeB', ...ids(bTiles), 'n16', 'full'] },
    { id: 's3', title: 'Count the places', narration: 'Count the places in the big square. Nine and sixteen make twenty-five. And twenty-five is five times five, the area of the square on side c.',
      show: ['blockA', 'blockB', 'ring', 'sum', 'count'], hide: ['full', 'n9', 'n16'] },
    { id: 's4', title: 'The rule', narration: 'So a squared plus b squared equals c squared. This is the Pythagoras theorem. It is true for every right triangle.',
      show: ['outA', 'outB', 'outC', 'rule'], hide: ['blockA', 'blockB', 'ring', 'count'] },
    { id: 's5', title: 'Another triangle', narration: 'Here is another right triangle. Side a is 2 and side b is 4. The small squares have areas 4 and 16. Together they make 20, the area of the big square.',
      set: { a: 2, b: 4 }, show: dynamic, hide: [...still, 'holeA', 'holeB', ...ids(aTiles), ...ids(bTiles), 'sum', 'rule', 'outA', 'outB', 'outC'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the sliders to change the two short sides. The squares grow and shrink, but the two small areas always add up to the big one.',
      set: { a: 4, b: 4 } },
  ],
  interactions: [{ type: 'slider', var: 'a', label: 'Side a' }, { type: 'slider', var: 'b', label: 'Side b' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s4', name: 'ding' }] },
};
