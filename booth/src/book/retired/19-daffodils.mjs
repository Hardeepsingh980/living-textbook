// Page: "I Wandered Lonely as a Cloud" (William Wordsworth). The printed picture becomes a small film while the poem
// is read: the cloud is cut out of the sky and drifts, every large daffodil is its own cut-out and sways about the
// foot of its stem, the lake sparkles, and the sky of the second stanza turns to night with stars.
// The picture and the lesson are built from the same numbers (the shore, the hills, the place of every flower).
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'daffodils';
const S = SUBJECTS.literature;
const RAD = Math.PI / 180;
const f1 = (v) => Number(v).toFixed(1);
const r1 = (v) => Math.round(v * 10) / 10;
const pl = (P) => P.map(([x, y]) => `${f1(x)},${f1(y)}`).join(' ');
const sstep = (a, b, x) => { const t = Math.min(Math.max((x - a) / (b - a), 0), 1); return t * t * (3 - 2 * t); };
/** a smooth line through the points (Catmull-Rom), `per` points for each span */
function smooth(P, per = 6) {
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let j = 0; j < per; j++) { const t = j / per, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); }
  }
  out.push(P[P.length - 1]);
  return out;
}

// ---- the picture: its frame, the horizon, the hills, the shore of the bay, the path
const PIC = { x0: 70, y0: 334, x1: 930, y1: 868 };
const HOR = 521;                                       // the far edge of the lake
const COL = { sky: '#d8ebf7', lake: '#8fcdea', field: '#a2d36c', land: '#8cc462', sand: '#eadfae', line: '#35523a' };
const hillF = (x) => 462 - 28 * Math.sin((x - 70) * 0.0062 + 0.2) - 9 * Math.sin((x - 70) * 0.017 + 1.3);
const hillM = (x) => 486 - 30 * Math.sin((x - 70) * 0.0071 + 3.6) - 7 * Math.sin((x - 70) * 0.021);
const hillR = (x) => HOR - 92 * sstep(470, 900, x) - 6 * Math.sin(x * 0.02);
const hillL = (x) => HOR - 46 * Math.exp(-(((x - 150) / 120) ** 2));
const XS = Array.from({ length: 59 }, (_, i) => PIC.x0 + (i * (PIC.x1 - PIC.x0)) / 58);
const hill = (fn) => `${pl(XS.map((x) => [x, fn(x)]))} ${PIC.x1},${HOR} ${PIC.x0},${HOR}`;
const skyline = XS.map((x) => [x, Math.min(hillF(x), hillM(x), hillR(x), hillL(x))]);   // where the sky ends
// the shore: from the near left, round the head of the bay, and back along the far headland to its tip
const BAY = [[70, 668], [140, 665], [220, 657], [300, 647], [380, 636], [460, 624], [540, 611], [620, 597], [700, 582], [770, 568], [815, 558], [838, 549]];
const HEAD = [[838, 549], [822, 542], [780, 538], [720, 534], [660, 529], [618, 524]];
const bay = smooth(BAY, 6), headland = smooth(HEAD, 6), shore = [...bay, ...headland.slice(1)];
const shoreY = (x) => { for (let i = 1; i < bay.length; i++) if (x <= bay[i][0]) { const a = bay[i - 1], b = bay[i]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); } return bay[bay.length - 1][1]; };
// the footpath: centre line and width, from the bottom of the picture to the head of the bay
const PATH = [[742, 868, 46], [752, 812, 38], [744, 752, 30], [760, 696, 22], [784, 640, 15], [806, 598, 9], [822, 570, 5], [832, 555, 3]];
const pathL = smooth(PATH.map(([x, y, w]) => [x - w / 2, y]), 2), pathR = smooth(PATH.map(([x, y, w]) => [x + w / 2, y]), 2);
// the daffodil field: everything between the shore and the path. The lesson lays a patch of the same green over it,
// under the cut-out flowers, so a flower that sways does not show its printed copy beside it.
const bayTo = bay.filter((p) => p[0] <= 815.5);
const FIELD = [...bayTo, ...[...pathL].reverse(), [PIC.x0, PIC.y1]];
const COVER = [...bayTo.filter((_, i) => i % 2 === 0).map(([x, y]) => [r1(Math.max(x, PIC.x0 + 1)), r1(y + 1.5)]), ...[...pathL].reverse().map(([x, y]) => [r1(x - 1.5), r1(Math.min(y, PIC.y1 - 1))]), [PIC.x0 + 1, PIC.y1 - 1]];

// ---- a daffodil, drawn from the foot of its stem (0, 0) upwards, about 100 high. Four kinds.
const INK = '#7a5200', STEM = '#3f9a3c', STEM_INK = '#285f2b', LEAF = '#58ad4e';
function glyph(v) {
  const parts = []; let bb = [1e9, 1e9, -1e9, -1e9];
  const path = (P, fill, stroke, sw, closed = true) => {
    for (const [x, y] of P) bb = [Math.min(bb[0], x - sw / 2), Math.min(bb[1], y - sw / 2), Math.max(bb[2], x + sw / 2), Math.max(bb[3], y + sw / 2)];
    parts.push(`<path d="M${P.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}${closed ? 'Z' : ''}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`);
  };
  const quad = (a, c, b, n = 10) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]; });
  const oval = (cx, cy, rx, ry, deg = 0) => Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * 2 * Math.PI, c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), x = rx * Math.cos(a), y = ry * Math.sin(a); return [cx + x * c - y * s, cy + x * s + y * c]; });
  const blade = (tip, c1, c2) => path([...quad([0, 0], c1, tip), ...quad(tip, c2, [0, 0]).slice(1, -1)], LEAF, STEM_INK, 1.1);
  const stem = (c, top, from = [0, 0]) => { const q = quad(from, c, top, 12); path(q, 'none', STEM_INK, 5.2, false); path(q, 'none', STEM, 3); };
  const [hx, hy] = v.head, sq = v.side ? 0.8 : 1;
  for (const b of v.blades.filter((b) => b[3])) blade(b[0], b[1], b[2]);              // the leaves behind the stem
  if (v.bud) { stem(v.bud[1], v.bud[0], [0, -8]); path(oval(v.bud[0][0], v.bud[0][1] - 6, 4.2, 8.5, v.bud[2]), '#ffd83a', INK, 1.1); }
  stem(v.stem, [hx, hy + 4]);
  for (const b of v.blades.filter((b) => !b[3])) blade(b[0], b[1], b[2]);
  const petal = (a, fill) => { const P = oval(hx + 10.6 * Math.sin(a * RAD), hy - 10.6 * Math.cos(a * RAD), 6.4, 12, a).map(([x, y]) => [hx + (x - hx) * sq, y]); path(P, fill, INK, 1.1); };
  for (const a of [60, 180, 300]) petal(a + v.turn, '#f5c41f');                       // three petals behind, three in front
  for (const a of [0, 120, 240]) petal(a + v.turn, '#ffe04a');
  if (!v.side) { path(oval(hx, hy, 8.8, 8.8), '#ff9a1f', '#a04f00', 1.2); path(oval(hx, hy, 5, 5), '#ffc15e', '#c46a00', 0.9); path(oval(hx, hy, 1.7, 1.7), '#c46a00', 'none', 0); }
  else { const d = v.side; path([[hx - d * 1, hy - 5.5], [hx + d * 11, hy - 8.4], [hx + d * 11, hy + 8.4], [hx - d * 1, hy + 5.5]], '#ff9a1f', '#a04f00', 1.2); path(oval(hx + d * 11.4, hy, 3.8, 8.8), '#ffc15e', '#a04f00', 1.1); }
  return { svg: parts.join(''), bb };
}
// blades: [tip, control 1, control 2, behind the stem?]
const KINDS = [
  { head: [2, -78], turn: 0, stem: [6, -38], blades: [[[-18, -57], [-23, -22], [-6, -30], 1], [[15, -46], [21, -17], [5, -24], 0]] },
  { head: [-4, -76], turn: 12, side: -1, stem: [-9, -36], blades: [[[17, -60], [22, -24], [5, -30], 1], [[-13, -38], [-18, -14], [-4, -20], 0]] },
  { head: [5, -70], turn: -14, side: 1, stem: [9, -32], blades: [[[-16, -50], [-21, -20], [-5, -26], 1], [[14, -62], [8, -30], [18, -26], 1]] },
  { head: [-1, -79], turn: 30, stem: [-6, -40], bud: [[15, -44], [13, -22], 20], blades: [[[-15, -44], [-20, -16], [-5, -22], 0], [[10, -30], [15, -10], [3, -14], 0]] },
].map(glyph);

// ---- where each daffodil stands: [x of the foot, y of the foot, kind, mirrored]. A flower that is further away
// (higher on the page) is drawn smaller. The four at the front right stand alone: the lesson cuts them out of the
// page, one of each kind, and every other flower is a copy of one of them.
const size = (y) => (y - HOR) / (858 - HOR);
const back = [88, 136, 183, 229, 274, 318, 361, 403, 444, 484, 523, 561, 598, 633].map((x, i) => [x, (shoreY(x) - 150.6) / 0.7033 + 6 + [0, 5, 1, 7, 2, 6, 0, 4, 8, 1, 5, 2, 7, 3][i], [0, 1, 3, 2, 0, 2, 1, 3, 0, 1, 2, 0, 3, 1][i], i % 3 === 1]);
const STAND = [
  ...back,
  [476, 730, 2, 1], [531, 738, 0, 0], [588, 728, 1, 0], [643, 735, 3, 1], [694, 722, 2, 0],
  [128, 790, 1, 1], [201, 802, 3, 0], [272, 788, 2, 0], [345, 800, 0, 1], [416, 790, 1, 0],
  [96, 850, 2, 0], [167, 856, 0, 0], [238, 849, 1, 1], [310, 857, 3, 1], [383, 851, 2, 1],
  [462, 856, 0, 0, 1], [528, 858, 1, 0, 1], [594, 855, 2, 0, 1], [660, 857, 3, 0, 1],
].map(([x, y, kind, flip, master], n) => {
  const k = size(y), g = KINDS[kind], bb = flip ? [-g.bb[2], g.bb[1], -g.bb[0], g.bb[3]] : g.bb;
  return { n, x, y, kind, flip: !!flip, master: !!master, k, box: [x + k * bb[0], y + k * bb[1], x + k * bb[2], y + k * bb[3]] };
}).sort((a, b) => a.y - b.y);
const MASTER = [0, 1, 2, 3].map((kind) => STAND.find((d) => d.kind === kind && d.master));

// ---- the cloud, the trees, the small things
const CLOUD = { x: 190, y: 384, s: 0.9 };
const cloudBlobs = [[0, 0, 26], [28, -12, 30], [62, -4, 26], [88, 6, 20], [-24, 8, 18]];
const cloudBox = [CLOUD.x - 42 * CLOUD.s, CLOUD.y - 42 * CLOUD.s, CLOUD.x + 108 * CLOUD.s, CLOUD.y + 26 * CLOUD.s];
const cloudSvg = `<g transform="translate(${CLOUD.x} ${CLOUD.y}) scale(${CLOUD.s})">
  <g fill="#ffffff" stroke="#5b6f86" stroke-width="3.4">${cloudBlobs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}<rect x="-36" y="2" width="136" height="24" rx="12"/></g>
  <g fill="#ffffff">${cloudBlobs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}<rect x="-36" y="2" width="136" height="24" rx="12"/></g>
  <path d="M-30 16 Q10 4 40 14 T96 12 V20 Q40 28 -30 22 Z" fill="#e3edf5"/>
  <path d="M8 -12 q8 -12 20 -10 M48 -18 q10 -6 18 2" fill="none" stroke="#c9d8e6" stroke-width="2" stroke-linecap="round"/>
</g>`;
const crown = (blobs, dark, mid, light) => `<g fill="${dark}" stroke="#274d2b" stroke-width="3.2">${blobs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g><g fill="${dark}">${blobs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`
  + blobs.map(([x, y, r], i) => `<circle cx="${f1(x - r * 0.22)}" cy="${f1(y - r * 0.25)}" r="${f1(r * 0.62)}" fill="${mid}"/>${i % 2 ? '' : `<circle cx="${f1(x - r * 0.36)}" cy="${f1(y - r * 0.42)}" r="${f1(r * 0.26)}" fill="${light}"/>`}`).join('');
const TREE1 = [[880, 612, 62], [836, 644, 42], [915, 652, 46], [864, 574, 40], [906, 588, 42]];
const TREE2 = [[850, 544, 19], [836, 556, 13], [865, 555, 14]];
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// tiny daffodils, far away: round the head of the bay, along the headland and under the trees
const far = [
  ...headland.filter((_, i) => i % 2 === 1).map(([x, y]) => [x + rnd() * 6, y - 2 - rnd() * 3, 2.1]),
  ...Array.from({ length: 26 }, () => { const y = 566 + rnd() * 92, w = PATH.reduce((a, p) => (Math.abs(p[1] - y) < Math.abs(a[1] - y) ? p : a)); return [w[0] + w[2] / 2 + 14 + rnd() * (912 - w[0] - w[2] / 2 - 14), y, 2 + (y - 560) * 0.022]; }),
];
const tuft = (x, y, s = 1) => `<path d="M${x} ${y} l${-5 * s} ${-13 * s} M${x} ${y} l${1 * s} ${-17 * s} M${x} ${y} l${7 * s} ${-12 * s}" stroke="#4d8f3f" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;

// ---- the poem
const STANZA = [
  ['I wandered lonely as a cloud', 'That floats on high o’er vales and hills,', 'When all at once I saw a crowd,', 'A host, of golden daffodils;', 'Beside the lake, beneath the trees,', 'Fluttering and dancing in the breeze.'],
  ['Continuous as the stars that shine', 'And twinkle on the milky way,', 'They stretched in never-ending line', 'Along the margin of a bay:', 'Ten thousand saw I at a glance,', 'Tossing their heads in sprightly dance.'],
];
const POEM = { y0: 910, y1: 1190, colX: [104, 520], first: 986, pitch: 31, size: 21, words: 1176 };

const figure = `
<defs><clipPath id="daf-pic"><rect x="${PIC.x0}" y="${PIC.y0}" width="${PIC.x1 - PIC.x0}" height="${PIC.y1 - PIC.y0}"/></clipPath></defs>
<g clip-path="url(#daf-pic)">
  <rect x="${PIC.x0}" y="${PIC.y0}" width="${PIC.x1 - PIC.x0}" height="${PIC.y1 - PIC.y0}" fill="${COL.sky}"/>
  <circle cx="858" cy="374" r="23" fill="#fff0b3" stroke="#e2b23e" stroke-width="1.6"/>
  <path d="M452 372 q8 -9 15 0 q8 -9 15 0 M500 388 q6 -7 12 0 q6 -7 12 0 M428 394 q5 -6 10 0 q5 -6 10 0" fill="none" stroke="#44546a" stroke-width="2" stroke-linecap="round"/>
  <polygon points="${hill(hillF)}" fill="#b9c6e4" stroke="#56628c" stroke-width="1.4"/>
  <polygon points="${hill(hillM)}" fill="#9ec6a8" stroke="#3f6b57" stroke-width="1.4"/>
  <path d="M520 ${f1(hillM(520) + 16)} Q600 ${f1(hillM(600) + 6)} 690 ${f1(hillM(690) + 22)} M560 ${f1(hillM(560) + 34)} Q640 ${f1(hillM(640) + 26)} 740 ${f1(hillM(740) + 30)}" fill="none" stroke="#6f9f86" stroke-width="1.6" stroke-linecap="round"/>
  <polygon points="${hill(hillL)}" fill="#86bd7c" stroke="#35623a" stroke-width="1.4"/>
  <polygon points="${hill(hillR)}" fill="#7fb876" stroke="#35623a" stroke-width="1.4"/>
  <g fill="#3f7d45" stroke="#274d2b" stroke-width="1">${[[98, 12], [116, 9], [140, 13], [163, 10], [205, 11], [228, 8], [262, 9], [700, 9], [722, 12], [748, 8], [640, 7], [905, 13], [925, 10]].map(([x, r]) => `<ellipse cx="${x}" cy="${HOR - r * 0.8}" rx="${r}" ry="${r * 1.15}"/>`).join('')}</g>
  <g fill="#4a8c4b" stroke="#274d2b" stroke-width="1">${[[600, 494, 7], [642, 480, 8], [690, 470, 6], [760, 468, 9], [800, 478, 7], [730, 490, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
  <rect x="${PIC.x0}" y="${HOR}" width="${PIC.x1 - PIC.x0}" height="200" fill="${COL.lake}"/>
  <rect x="${PIC.x0}" y="${HOR}" width="${PIC.x1 - PIC.x0}" height="9" fill="#74b9da"/>
  <g stroke="#c6e7f6" stroke-width="5" stroke-linecap="round">${[[96, 545, 150], [300, 539, 110], [470, 548, 90], [150, 578, 190], [400, 572, 120], [92, 612, 120], [260, 606, 150], [120, 640, 90]].map(([x, y, w]) => `<path d="M${x} ${y} h${w}"/>`).join('')}</g>
  <g stroke="#ffffff" stroke-width="2.4" stroke-linecap="round">${[[130, 556, 26], [250, 562, 20], [356, 553, 24], [520, 562, 22], [206, 594, 24], [330, 588, 18], [470, 590, 20], [110, 626, 22], [300, 624, 20], [200, 650, 16], [600, 560, 18], [560, 584, 16], [676, 552, 14]].map(([x, y, w]) => `<path d="M${x} ${y} h${w}"/>`).join('')}</g>
  <path d="M${shore.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}" fill="none" stroke="${COL.sand}" stroke-width="9" stroke-linejoin="round"/>
  <polygon points="${pl(shore)} 612,${HOR} ${PIC.x1},${HOR} ${PIC.x1},${PIC.y1} ${PIC.x0},${PIC.y1}" fill="${COL.land}" stroke="${COL.line}" stroke-width="1.6" stroke-linejoin="round"/>
  <polygon points="${pl(FIELD)}" fill="${COL.field}"/>
  <path d="M${bayTo.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}" fill="none" stroke="${COL.line}" stroke-width="1.6"/>
  <polygon points="${pl([...pathL, ...[...pathR].reverse()])}" fill="${COL.sand}" stroke="#9c8650" stroke-width="1.4" stroke-linejoin="round"/>
  <g fill="#c9b983">${[[746, 846, 4], [756, 800, 3], [742, 770, 3], [752, 724, 2.4], [766, 680, 2]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r}"/>`).join('')}</g>
  ${far.map(([x, y, r]) => `<path d="M${f1(x)} ${f1(y + r * 2.6)} V${f1(y)}" stroke="#3f8a3c" stroke-width="${f1(r * 0.5)}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#ffd92e" stroke="${INK}" stroke-width="0.7"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * 0.4)}" fill="#ff9a1f"/>`).join('')}
  <path d="M846 606 L844 566 L852 566 L853 606 Z" fill="#8a5a33" stroke="#4a2f1a" stroke-width="1.2"/>
  ${crown(TREE2, '#3d8643', '#57a551', '#7cc06c')}
  <path d="M868 848 Q878 760 872 690 L866 640 L896 640 Q894 760 906 848 Q886 856 868 848 Z" fill="#8a5a33" stroke="#4a2f1a" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M880 830 Q886 760 882 700 M894 800 Q892 750 890 712" fill="none" stroke="#6b4425" stroke-width="2" stroke-linecap="round"/>
  ${crown(TREE1, '#377f3e', '#4f9c49', '#74bb63')}
  ${[[800, 842, 1.2], [832, 800, 1], [824, 852, 1.1], [916, 828, 1], [796, 760, 0.8], [840, 716, 0.7], [920, 758, 0.8], [806, 690, 0.6]].map(([x, y, s]) => tuft(x, y, s)).join('')}
  <ellipse cx="812" cy="806" rx="13" ry="8" fill="#b9b3a6" stroke="#5c574d" stroke-width="1.3"/><ellipse cx="832" cy="812" rx="8" ry="5" fill="#cfcabd" stroke="#5c574d" stroke-width="1.2"/>
  ${cloudSvg}
  ${STAND.map((d) => `<g transform="translate(${f1(d.x)} ${f1(d.y)}) scale(${(d.flip ? -d.k : d.k).toFixed(3)} ${d.k.toFixed(3)})">${KINDS[d.kind].svg}</g>`).join('\n  ')}
</g>
<rect x="${PIC.x0}" y="${PIC.y0}" width="${PIC.x1 - PIC.x0}" height="${PIC.y1 - PIC.y0}" fill="none" stroke="#2f2a22" stroke-width="2"/>
<rect x="${PIC.x0}" y="${POEM.y0}" width="${PIC.x1 - PIC.x0}" height="${POEM.y1 - POEM.y0}" fill="#fdf8ee" stroke="${S.ink}" stroke-width="1.5"/>
${tag(POEM.colX[0], POEM.y0 + 31, 'I WANDERED LONELY AS A CLOUD', `font-weight="700" font-size="16" letter-spacing="2" fill="${S.ink}"`)}
${text(906, POEM.y0 + 31, 'William Wordsworth, 1807', 19, 'text-anchor="end" font-style="italic"')}
<path d="M${POEM.colX[0]} ${POEM.y0 + 44} H906" stroke="${S.ink}" stroke-width="1"/>
${STANZA.map((lines, c) => lines.map((s, i) => text(POEM.colX[c], POEM.first + i * POEM.pitch, s, POEM.size)).join('')).join('\n')}
<path d="M${POEM.colX[0]} ${POEM.words - 21} H906" stroke="${S.ink}" stroke-width="1"/>
${tag(POEM.colX[0], POEM.words, 'WORDS', `font-weight="700" font-size="15" letter-spacing="1.5" fill="${S.ink}"`)}
${tag(POEM.colX[0] + 88, POEM.words, '<tspan font-weight="700">host</tspan>: a very large crowd    <tspan font-weight="700">vales</tspan>: valleys    <tspan font-weight="700">margin</tspan>: edge    <tspan font-weight="700">sprightly</tspan>: lively', 'font-size="17" xml:space="preserve"')}
`;

export const head = {
  n: 19, subject: 'literature', chapter: 'A poem to read aloud', title: 'Daffodils',
  intro: 'In the spring of 1802 William Wordsworth saw daffodils beside a lake. Later he wrote this poem about them. He printed it in 1807, and in 1815 he added the lines about the stars. Here are the first two <b>stanzas</b>.',
  caption: 'The daffodils beside the lake, and the first two stanzas of the poem', captionY: 894,
  think: 'At first the poet is <b>lonely as a cloud</b>. Then he sees the daffodils. How do you think he feels now? Which words tell you?', thinkY: 1208, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
// a cut-out is trimmed to its drawing with a small edge of 2 units; the box of each flower allows for it
const EDGE = 2;
const cutBox = (b, m) => [Math.floor(b[0] - m), Math.floor(b[1] - m), Math.ceil(b[2] + m), Math.ceil(b[3] + m)];
const flowers = STAND.map((d, i) => {
  const m = MASTER[d.kind], e = (EDGE * d.k) / m.k, b = [d.box[0] - e, d.box[1] - e, d.box[2] + e, d.box[3] + e];
  const w = b[2] - b[0], h = b[3] - b[1], L = d.y - (b[1] + h / 2);       // L: from the middle of the picture down to the foot
  const q = ((i * 2.399) % 6.283).toFixed(2), px = (d.x * 0.011).toFixed(2);
  // the angle of the stem in degrees: a steady lean, a slow gust that travels across the field, a quick flutter
  const th = `breeze*(3+7*sin(1.7*t-${px})+2.2*sin(4.3*t+${q}))+dance*13*sin(6.3*t+${q})`;
  return { id: `daf${i}`, type: 'sprite', asset: `cut${d.kind}`, flip: d.flip, w: r1(w), h: r1(h), z: 10 + i * 0.1,
    x: `${r1(b[0])}+${r1(L)}*sin(rad(${th}))`, y: `${r1(b[1])}+${r1(L)}*(1-cos(rad(${th})))-dance*${r1(9 * d.k)}*abs(sin(5.2*t+${q}))`, rot: th,
    anim: [{ prop: 'scale', keys: [{ t: 0, v: 0.5 }, { t: 0.3 + 0.5 * (d.x / 760), v: 0.5 }, { t: 1, v: 1 }], dur: 1.2, ease: 'back' }] };
});
const cb = [cloudBox[0] - EDGE, cloudBox[1] - EDGE, cloudBox[2] + EDGE, cloudBox[3] + EDGE], cw = cb[2] - cb[0], ch = cb[3] - cb[1];
const TRAVEL = Math.floor(PIC.x1 - 6 - cw - (PIC.x0 + 6));
// how far the cloud has drifted from the left: a steady drift, and a quick glide away from its printed place at the start
const cu = `mod(t*16+44*(1-exp(-1.6*t))+${r1(cb[0] - PIC.x0 - 6)},${TRAVEL})`;
const cloudX = `${PIC.x0 + 6}+${cu}`, cloudFade = `clamp(min(${cu},${TRAVEL}-${cu})/36,0,1)`;
const NIGHT = [[PIC.x0 + 1, PIC.y0 + 1], [PIC.x1 - 1, PIC.y0 + 1], ...[...skyline].reverse().map(([x, y]) => [r1(Math.min(Math.max(x, PIC.x0 + 1), PIC.x1 - 1)), r1(y + 1.2)])];
const WHOLE = [[PIC.x0 + 1, PIC.y0 + 1], [PIC.x1 - 1, PIC.y0 + 1], [PIC.x1 - 1, PIC.y1 - 1], [PIC.x0 + 1, PIC.y1 - 1]];
const MILKY = [[96, 414], [330, 382], [600, 360], [904, 348]];
const milkyAt = (f) => { const s = f * 3, i = Math.min(2, Math.floor(s)), a = MILKY[i], b = MILKY[i + 1]; return [a[0] + (b[0] - a[0]) * (s - i), a[1] + (b[1] - a[1]) * (s - i)]; };
const margin = [...bay.filter((_, i) => i % 3 === 0).map(([x, y]) => [r1(Math.max(x, 76)), r1(y - 3)]), ...headland.filter((_, i) => i % 3 === 0).slice(1).map(([x, y]) => [r1(x), r1(y - 1)])];
const hiX = (c) => POEM.colX[c] - 12, hiY = POEM.first - 25;
const leaf = (i, y0, v, off, fill) => {
  const u = `mod(t*${v}+${off},820)`, cx = `${PIC.x0 + 20}+${u}`, cy = `${y0}+24*sin(t*1.3+${i * 2})`, a = `t*${4 + i}`;
  return { id: `leaf${i}`, type: 'shape', shape: 'polygon', fill, z: 24, opacity: `min(1,breeze)*clamp(min(${u},820-${u})/30,0,1)`,
    points: [[`${cx}+11*cos(${a})`, `${cy}+11*sin(${a})`], [`${cx}-5*sin(${a})`, `${cy}+5*cos(${a})`], [`${cx}-11*cos(${a})`, `${cy}-11*sin(${a})`], [`${cx}+5*sin(${a})`, `${cy}-5*cos(${a})`]] };
};
const gust = (i, y0, v, off) => {
  const u = `mod(t*${v}+${off},690)`;
  return { id: `gust${i}`, type: 'shape', shape: 'line', stroke: '#ffffff', strokeW: 4, hidden: true, z: 23, opacity: `0.85*clamp(min(${u},690-${u})/40,0,1)`,
    points: Array.from({ length: 9 }, (_, n) => [`${PIC.x0 + 20 + n * 16}+${u}`, `${y0}+${n < 6 ? 7 : 7 + (n - 5) * 5}*sin(${(n * 0.75).toFixed(2)}+t*4)${n > 5 ? `-${(n - 5) * 6}` : ''}`]) };
};
const NIGHT_PARTS = ['dim', 'night', 'milky', 'stars', 'starDust', ...[0, 1, 2, 3, 4].map((i) => `star${i}`)];
const LATER = ['cloudNote', 'glowA', 'glowB', 'gold', 'gust0', 'gust1', 'gust2', ...NIGHT_PARTS, 'dimOut', 'nightOut', 'marginLine', 'marginFlow', 'lineNote', 'tenNote', 'hostWord', 'valesWord', 'hostArrow', 'valesArrow', 'tryNote', 'wordsHi'];
const except = (...keep) => LATER.filter((id) => !keep.includes(id));

export const scene = {
  kind: 'picture', title: 'Daffodils', lang: 'en',
  vars: [
    { id: 'breeze', label: 'Breeze', min: 0, max: 2.5, init: 0.7, step: 0.1 },
    { id: 'pair', label: 'Lines being read', min: 0, max: 5, init: 0, step: 1 },
    { id: 'dance', label: 'Dance', min: 0, max: 1, init: 0, step: 1 },
  ],
  assets: [
    { id: 'cutCloud', type: 'crop', box: cutBox(cloudBox, 7), tight: true },
    ...MASTER.map((m) => ({ id: `cut${m.kind}`, type: 'crop', box: cutBox(m.box, 5), tight: true })),
  ],
  elements: [
    { id: 'sunGlow', type: 'shape', shape: 'circle', x: '858-(40+6*sin(t*2))', y: '374-(40+6*sin(t*2))', w: '80+12*sin(t*2)', fill: 'rgba(255,214,90,0.5)', glow: true, layer: 'under', z: -20 },
    { id: 'field', type: 'shape', shape: 'polygon', points: COVER, fill: COL.field, layer: 'under', z: -10 },
    { id: 'glowA', type: 'shape', shape: 'ellipse', x: 84, y: 690, w: 380, h: 170, fill: 'rgba(255,206,40,0.55)', glow: true, opacity: '0.6+0.3*sin(t*3)', layer: 'under', z: -5, hidden: true },
    { id: 'glowB', type: 'shape', shape: 'ellipse', x: 400, y: 630, w: 320, h: 230, fill: 'rgba(255,206,40,0.55)', glow: true, opacity: '0.6+0.3*sin(t*3+1.5)', layer: 'under', z: -5, hidden: true },
    // the lake
    { id: 'cloudShade', type: 'shape', shape: 'ellipse', x: `${cloudX}-8`, y: 558, w: 170, h: 20, fill: 'rgba(30,60,95,0.2)', glow: true, opacity: cloudFade, z: 1 },
    ...[[150, 549, 60], [392, 575, 52]].map(([x, y, w], i) => ({ id: `ripple${i}`, type: 'shape', shape: 'line', stroke: '#ffffff', strokeW: 3.5, opacity: 0.85, z: 1, points: [[`${x}+16*sin(t*0.7+${i * 2})`, y], [`${x + w}+26*sin(t*0.7+${i * 2}+0.9)`, y]] })),
    { id: 'lake1', type: 'particles', preset: 'sparkle', region: [86, 532, 580, 596], rate: '3+breeze*6', speed: 0.25, color: '#ffffff', z: 2 },
    // night, for the stanza of the stars
    { id: 'dim', type: 'shape', shape: 'polygon', points: WHOLE, fill: 'rgba(13,24,60,0.42)', z: 3, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 1.4 }] },
    { id: 'night', type: 'shape', shape: 'polygon', points: NIGHT, fill: '#0f1c45', z: 4, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 0.95, dur: 1.4 }] },
    { id: 'dimOut', type: 'shape', shape: 'polygon', points: WHOLE, fill: 'rgba(13,24,60,0.42)', z: 3, hidden: true, anim: [{ prop: 'opacity', from: 1, to: 0, dur: 1.3 }] },
    { id: 'nightOut', type: 'shape', shape: 'polygon', points: NIGHT, fill: '#0f1c45', z: 4, hidden: true, anim: [{ prop: 'opacity', from: 0.95, to: 0, dur: 1.3 }] },
    { id: 'milky', type: 'shape', shape: 'line', points: MILKY, stroke: 'rgba(196,210,255,0.55)', strokeW: 30, glow: true, opacity: '0.7+0.25*sin(t*1.6)', z: 5, hidden: true },
    { id: 'starDust', type: 'particles', preset: 'dust', region: [86, 342, 914, 420], rate: 16, color: '#ffffff', z: 5, hidden: true },
    { id: 'stars', type: 'particles', preset: 'sparkle', region: [90, 346, 910, 414], rate: 8, speed: 0.1, color: '#fff3b0', z: 5, hidden: true },
    ...[0.08, 0.3, 0.52, 0.74, 0.95].map((f, i) => { const [x, y] = milkyAt(f), r = `(9+4*sin(t*${3 + i}+${i * 1.7}))`; return { id: `star${i}`, type: 'shape', shape: 'star', x: `${r1(x)}-${r}`, y: `${r1(y + (i % 2 ? 9 : -7))}-${r}`, w: `2*${r}`, fill: '#fff3b0', z: 6, hidden: true }; }),
    // the cloud, cut out of the sky
    { id: 'cloud', type: 'sprite', asset: 'cutCloud', x: cloudX, y: `${r1(cb[1])}+4*sin(t*0.7)`, w: r1(cw), h: r1(ch), opacity: cloudFade, z: 7, anim: [{ prop: 'scale', from: 1, to: 1.08, dur: 0.9, ease: 'back' }] },
    { id: 'cloudNote', type: 'label', text: 'lonely as a cloud', x: `${cloudX}+${r1(cw / 2)}`, y: r1(cb[3] + 44), size: 24, bg: '#ffffff', opacity: cloudFade, z: 30, hidden: true },
    // the margin of the bay
    { id: 'marginLine', type: 'path', points: margin, stroke: '#ffb703', strokeW: 6, z: 8, hidden: true },
    { id: 'marginFlow', type: 'particles', preset: 'sparkle', path: margin, rate: 10, speed: 0.55, color: '#ffd43b', z: 9, hidden: true },
    // the daffodils, each cut out of the page
    ...flowers,
    { id: 'gold', type: 'particles', preset: 'sparkle', region: [84, 650, 720, 850], rate: 16, speed: 0.4, color: '#ffe066', z: 20, hidden: true },
    // the breeze
    gust(0, 600, 150, 0), gust(1, 706, 190, 300), gust(2, 800, 170, 520),
    leaf(0, 470, 120, 0, '#6aa84f'), leaf(1, 566, 150, 310, '#ffd84d'), leaf(2, 650, 105, 560, '#8bc34a'), leaf(3, 730, 170, 150, '#ffe066'),
    { id: 'treeLeaves', type: 'particles', preset: 'leaves', region: [800, 566, 894, 800], rate: '0.6+breeze*2', speed: '0.5+breeze*0.5', color: '#5f9e3f', z: 22 },
    // the lines that are being read
    { id: 'reading', type: 'shape', shape: 'rect', x: `pair<3?${hiX(0)}:${hiX(1)}`, y: `${hiY}+${POEM.pitch * 2}*mod(pair,3)`, w: 404, h: POEM.pitch * 2 - 4, fill: 'rgba(255,208,40,0.38)', opacity: '0.85+0.15*sin(t*3)', z: 1 },
    { id: 'wordsHi', type: 'shape', shape: 'rect', x: POEM.colX[0] - 12, y: POEM.words - 21, w: 700, h: 30, fill: 'rgba(255,208,40,0.38)', opacity: '0.8+0.2*sin(t*3)', z: 1, hidden: true },
    // notes
    { id: 'lineNote', type: 'label', text: 'the margin (the edge) of the bay', x: 330, y: 566, size: 24, bg: '#fff9c4', z: 30, hidden: true },
    { id: 'tenNote', type: 'label', text: 'Ten thousand, at one glance!', x: 300, y: 580, size: 26, bg: '#fff9c4', z: 30, hidden: true },
    { id: 'hostWord', type: 'label', text: 'host = a very large crowd', x: 286, y: 592, size: 24, bg: '#fff9c4', z: 30, hidden: true },
    { id: 'hostArrow', type: 'shape', shape: 'arrow', points: [[286, 620], [300, 676]], stroke: '#e63946', strokeW: 5, z: 29, hidden: true },
    { id: 'valesWord', type: 'label', text: 'vales = valleys', x: 716, y: 398, size: 24, bg: '#dbe7f7', z: 30, hidden: true },
    { id: 'valesArrow', type: 'shape', shape: 'arrow', points: [[640, 420], [584, 460]], stroke: '#e63946', strokeW: 5, z: 29, hidden: true },
    { id: 'tryNote', type: 'label', text: 'Drag the slider: change the breeze', x: 300, y: 362, size: 24, bg: '#e2f5e3', z: 30, hidden: true },
  ],
  steps: [
    { id: 's1', title: 'Lonely as a cloud', narration: `${STANZA[0][0]}\n${STANZA[0][1]}`.replace('’', "'"), set: { pair: 0, breeze: 0.7, dance: 0 }, show: ['reading', 'cloudNote'], hide: except('cloudNote') },
    { id: 's2', title: 'A host of golden daffodils', narration: `${STANZA[0][2]}\n${STANZA[0][3]}`, set: { pair: 1, breeze: 1 }, show: ['glowA', 'glowB', 'gold', 'hostWord'], hide: ['cloudNote'] },
    { id: 's3', title: 'Dancing in the breeze', narration: `${STANZA[0][4]}\n${STANZA[0][5]}`, set: { pair: 2, breeze: 1.7 }, show: ['gust0', 'gust1', 'gust2'], hide: ['glowA', 'glowB', 'gold', 'hostWord'] },
    { id: 's4', title: 'Like the stars', narration: `${STANZA[1][0]}\n${STANZA[1][1]}`, set: { pair: 3, breeze: 0.8 }, show: [...NIGHT_PARTS, 'gold'], hide: ['gust0', 'gust1', 'gust2'] },
    { id: 's5', title: 'A never-ending line', narration: `${STANZA[1][2]}\n${STANZA[1][3]}`, set: { pair: 4, breeze: 1 }, show: ['dimOut', 'nightOut', 'marginLine', 'marginFlow', 'lineNote'], hide: [...NIGHT_PARTS, 'gold'] },
    { id: 's6', title: 'Ten thousand, dancing', narration: `${STANZA[1][4]}\n${STANZA[1][5]}`, set: { pair: 5, breeze: 1.2, dance: 1 }, show: ['gold', 'tenNote', 'glowA', 'glowB'], hide: ['dimOut', 'nightOut', 'marginLine', 'marginFlow', 'lineNote'] },
    { id: 's7', title: 'Two old words, and your turn', narration: 'A host is a very large crowd. Vales are valleys. Now you try. Drag the slider to make the breeze soft or strong, and watch the daffodils.', set: { breeze: 1, dance: 0 }, show: ['hostWord', 'hostArrow', 'valesWord', 'valesArrow', 'tryNote', 'wordsHi'], hide: ['gold', 'tenNote', 'glowA', 'glowB', 'reading'] },
  ],
  interactions: [{ type: 'slider', var: 'breeze', label: 'Breeze' }],
  audio: { narrator: { style: 'a calm, warm voice that reads a poem slowly, with feeling' }, ambience: 'wind', sfx: [{ on: 'step:s2', name: 'sparkle' }, { on: 'step:s3', name: 'whoosh' }, { on: 'step:s4', name: 'chime' }, { on: 'step:s6', name: 'sparkle' }, { on: 'step:s7', name: 'ding' }] },
};
