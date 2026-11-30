// Page: how salt is made. A sodium atom and a chlorine atom; their electrons go round their printed shells. Sodium's
// one outer electron (printed orange) jumps across into the empty place in chlorine's outer shell, which rocks in step
// with it, so the jump is the same move wherever the two are at that moment. The printed ions in the second row are cut
// out and pull together, and a salt crystal grows over its printed piece, ion after ion. The slider moves the electron.
import { frame, tag, SUBJECTS } from '../frame.mjs';

export const id = 'ionic-bond';
const S = SUBJECTS.chemistry;
const f1 = (v) => Number(v).toFixed(1);
const f4 = (v) => Number(v).toFixed(4);
const ER = 10;                                                     // drawn radius of an electron
const R = [46, 82, 116];                                           // shell radii
const NR = 28;                                                     // drawn radius of a nucleus
const NA = { x: 250, y: 520 }, CL = { x: 750, y: 520 };            // the two atoms
const DX = CL.x - NA.x;                                            // the electron's jump, as a move of the whole frame
const LIFT = 38;                                                   // how high it arcs on the way
const W1 = 1.6, W2 = 0.7;                                          // turns of the inner shells (radians a second)
const A3 = (t) => -Math.PI / 2 + 0.45 * Math.sin(0.6 * t);         // the outer shells rock round the top
const ROCK = '-1.5708+0.45*sin(0.6*t)';
const BLUE = '#2f6fde', BLUE_D = '#153a80', GOLD = '#f39c12', GOLD_D = '#8a4b00';
const NAC = '#8e6cc9', NAC_D = '#4b2f80', CLC = '#3aa655', CLC_D = '#1d5e2e';

// every electron of the two atoms: shell, angle offset at time 0
const shellsOf = (a, offs) => [
  ...[0, 1].map((i) => ({ s: 0, off: offs[0] + Math.PI * i })),
  ...Array.from({ length: 8 }, (_, i) => ({ s: 1, off: offs[1] + (Math.PI * 2 * i) / 8 })),
];
const NAE = [...shellsOf(NA, [0, Math.PI / 8]).map((e, i) => ({ ...e, id: `na${i}` })), { s: 2, off: 0, id: 'naM0', gold: true }];
const CLE = [...shellsOf(CL, [Math.PI / 2, 0]).map((e, i) => ({ ...e, id: `cl${i}` })), ...Array.from({ length: 7 }, (_, k) => ({ s: 2, off: (Math.PI * 2 * (k + 1)) / 8, id: `clM${k + 1}` }))];
const angle0 = (e) => (e.s === 0 ? e.off : e.s === 1 ? e.off : A3(0) + e.off);
const pos0 = (c, e) => ({ x: c.x + R[e.s] * Math.cos(angle0(e)), y: c.y + R[e.s] * Math.sin(angle0(e)) });

// the second row: the two ions, in brackets with their charge
const NAI = { x: 190, y: 870 }, CLI = { x: 480, y: 870 };
const BR = { na: 100, cl: 132 };                                   // half size of each bracket
const PULL = 26;                                                   // each ion moves this far towards the other
const NAI_BOX = [NAI.x - BR.na - 8, NAI.y - BR.na - 30, NAI.x + BR.na + 26, NAI.y + BR.na + 8];
const CLI_BOX = [CLI.x - BR.cl - 8, CLI.y - BR.cl - 12, CLI.x + BR.cl + 26, CLI.y + BR.cl + 8];
// the crystal: 5 columns and 4 rows; the print shows the 3 by 3 piece in columns 1 to 3, rows 0 to 2
const CR = { x0: 704, y0: 792, s: 50, cols: 5, rows: 4, rNa: 12, rCl: 19 };
const GRID = [];
for (let r = 0; r < CR.rows; r++) for (let c = 0; c < CR.cols; c++) GRID.push({ c, r, x: CR.x0 + c * CR.s, y: CR.y0 + r * CR.s, na: (c + r) % 2 === 1, printed: c >= 1 && c <= 3 && r <= 2 });

// ---- drawing helpers
const electron = (x, y, gold = false, r = ER) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${gold ? GOLD : BLUE}" stroke="${gold ? GOLD_D : BLUE_D}" stroke-width="1.8"/><path d="M${f1(x - r * 0.5)} ${f1(y)} H${f1(x + r * 0.5)}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`;
const nucleus = (c, sym, charge) => `<circle cx="${c.x}" cy="${c.y}" r="${NR}" fill="#e2574c" stroke="#7d2a22" stroke-width="2"/><text x="${c.x}" y="${c.y + 3}" text-anchor="middle" font-family="Noto Sans" font-weight="700" font-size="19" fill="#fff">${sym}</text><text x="${c.x}" y="${c.y + 19}" text-anchor="middle" font-family="Noto Sans" font-weight="700" font-size="12" fill="#fff">${charge}</text>`;
const rings = (c, n) => R.slice(0, n).map((r) => `<circle cx="${c.x}" cy="${c.y}" r="${r}" fill="none" stroke="#8a94a3" stroke-width="2"/>`).join('');
const ion = (x, y, na, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${na ? NAC : CLC}" stroke="${na ? NAC_D : CLC_D}" stroke-width="1.8"/><ellipse cx="${f1(x - r * 0.3)}" cy="${f1(y - r * 0.35)}" rx="${f1(r * 0.35)}" ry="${f1(r * 0.22)}" fill="#fff" opacity="0.45"/>`;
const sup = (s) => `<tspan dy="-7" font-size="14">${s}</tspan>`;
const bracket = (c, h, ch) => `<path d="M${c.x - h + 14} ${c.y - h} H${c.x - h} V${c.y + h} H${c.x - h + 14} M${c.x + h - 14} ${c.y - h} H${c.x + h} V${c.y + h} H${c.x + h - 14}" fill="none" stroke="#333" stroke-width="2.4"/><text x="${c.x + h + 12}" y="${c.y - h + 8}" text-anchor="middle" font-family="Noto Sans" font-weight="700" font-size="26" fill="${S.ink}">${ch}</text>`;
const atomLabels = (x, y, a, b, cfg) => `${tag(x, y, a, `text-anchor="middle" font-weight="700" font-size="19" fill="${S.ink}"`)}${tag(x, y + 24, b, 'text-anchor="middle" font-size="17"')}${tag(x, y + 48, cfg, 'text-anchor="middle" font-size="17" font-weight="700"')}`;

// the printed ions of the second row: sodium 2, 8; chloride 2, 8, 8 with the moved electron at the top
const NAI_E = shellsOf(NAI, [0, Math.PI / 8]).map((e) => pos0(NAI, e));
const CLI_E = [...shellsOf(CLI, [Math.PI / 2, 0]).map((e) => pos0(CLI, e)), ...Array.from({ length: 8 }, (_, k) => ({ x: CLI.x + R[2] * Math.cos(-Math.PI / 2 + (Math.PI * 2 * k) / 8), y: CLI.y + R[2] * Math.sin(-Math.PI / 2 + (Math.PI * 2 * k) / 8), gold: k === 0 }))];
const GAP0 = { x: CL.x + R[2] * Math.cos(A3(0)), y: CL.y + R[2] * Math.sin(A3(0)) };
const NAOUT0 = { x: NA.x + R[2] * Math.cos(A3(0)), y: NA.y + R[2] * Math.sin(A3(0)) };

const figure = `
<!-- the jump -->
<path d="M${NAOUT0.x + 14} ${NAOUT0.y - 12} Q 500 330 ${GAP0.x - 16} ${GAP0.y - 12}" fill="none" stroke="${GOLD}" stroke-width="2.6" stroke-dasharray="9 7"/>
<path d="M${GAP0.x - 16} ${GAP0.y - 12} l -14 -12 M${GAP0.x - 16} ${GAP0.y - 12} l -18 2" stroke="${GOLD}" stroke-width="2.6" stroke-linecap="round"/>
${tag(500, 432, 'one electron moves', `text-anchor="middle" font-size="17" font-style="italic" fill="${GOLD_D}"`)}
<!-- the two atoms -->
${rings(NA, 3)}${rings(CL, 3)}
<circle cx="${f1(GAP0.x)}" cy="${f1(GAP0.y)}" r="${ER + 1}" fill="#fff" stroke="${GOLD}" stroke-width="2" stroke-dasharray="4 3"/>
${nucleus(NA, 'Na', '11+')}${nucleus(CL, 'Cl', '17+')}
${NAE.map((e) => { const p = pos0(NA, e); return `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${ER + 5}" fill="#fff"/>${electron(p.x, p.y, e.gold)}`; }).join('')}
${CLE.map((e) => { const p = pos0(CL, e); return `<circle cx="${f1(p.x)}" cy="${f1(p.y)}" r="${ER + 5}" fill="#fff"/>${electron(p.x, p.y)}`; }).join('')}
${atomLabels(NA.x, 672, 'Sodium atom, Na', '11 protons, 11 electrons', 'Shells: 2, 8, 1')}
${atomLabels(CL.x, 672, 'Chlorine atom, Cl', '17 protons, 17 electrons', 'Shells: 2, 8, 7')}
<!-- the two ions -->
${bracket(NAI, BR.na, '+')}${bracket(CLI, BR.cl, '−')}
${rings(NAI, 2)}${rings(CLI, 3)}
${nucleus(NAI, 'Na', '11+')}${nucleus(CLI, 'Cl', '17+')}
${NAI_E.map((p) => electron(p.x, p.y)).join('')}${CLI_E.map((p) => electron(p.x, p.y, p.gold)).join('')}
${tag(NAI.x, 1030, `Sodium ion, Na${sup('+')}`, `text-anchor="middle" font-weight="700" font-size="19" fill="${S.ink}"`)}${tag(NAI.x, 1054, '11 protons, 10 electrons', 'text-anchor="middle" font-size="17"')}${tag(NAI.x, 1078, 'Shells: 2, 8', 'text-anchor="middle" font-size="17" font-weight="700"')}
${tag(CLI.x, 1030, `Chloride ion, Cl${sup('−')}`, `text-anchor="middle" font-weight="700" font-size="19" fill="${S.ink}"`)}${tag(CLI.x, 1054, '17 protons, 18 electrons', 'text-anchor="middle" font-size="17"')}${tag(CLI.x, 1078, 'Shells: 2, 8, 8', 'text-anchor="middle" font-size="17" font-weight="700"')}
<!-- a piece of the salt crystal -->
<g stroke="#8a94a3" stroke-width="2">${[0, 1, 2].map((r) => `<path d="M${CR.x0 + CR.s} ${CR.y0 + r * CR.s} H${CR.x0 + 3 * CR.s}"/><path d="M${CR.x0 + (r + 1) * CR.s} ${CR.y0} V${CR.y0 + 2 * CR.s}"/>`).join('')}</g>
${GRID.filter((g) => g.printed).map((g) => ion(g.x, g.y, g.na, g.na ? CR.rNa : CR.rCl)).join('')}
${tag(CR.x0 + 2 * CR.s, 1030, 'Salt, sodium chloride', `text-anchor="middle" font-weight="700" font-size="19" fill="${S.ink}"`)}${tag(CR.x0 + 2 * CR.s, 1054, 'a small piece of the crystal:', 'text-anchor="middle" font-size="17"')}${tag(CR.x0 + 2 * CR.s, 1078, `Na${sup('+')}<tspan dy="7"> and Cl</tspan>${sup('−')}<tspan dy="7"> take turns</tspan>`, 'text-anchor="middle" font-size="17"')}
<!-- the key -->
<rect x="70" y="1098" width="860" height="40" fill="#fbf6f1" stroke="${S.ink}" stroke-width="1.5"/>
${electron(96, 1118, false, 9)}${tag(114, 1124, 'electron', 'font-size="17"')}
${electron(236, 1118, true, 9)}${tag(254, 1124, 'the electron that moves', 'font-size="17"')}
${ion(506, 1118, true, 9)}${tag(522, 1124, `sodium ion, Na${sup('+')}`, 'font-size="17"')}
${ion(716, 1118, false, 12)}${tag(736, 1124, `chloride ion, Cl${sup('−')}`, 'font-size="17"')}
`;

export const head = {
  n: 11, subject: 'chemistry', chapter: 'Atoms join up', title: 'Salt and the ionic bond',
  intro: 'Common salt is <b>sodium chloride</b>. It forms when a sodium atom gives one electron to a chlorine atom. Then both have a full outer shell of 8, and both have a charge: they are <b>ions</b>. Opposite charges attract. This pull is an <b>ionic bond</b>.',
  caption: 'Sodium gives one electron to chlorine, and the two ions pull together', captionY: 1170,
  think: 'Magnesium has shells 2, 8, 2. It gives one electron to each chlorine atom. How many chlorine atoms can it bond with?', thinkY: 1192, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const ang = (e) => (e.s === 0 ? `a1+${f4(e.off)}` : e.s === 1 ? `a2+${f4(e.off)}` : `a3+${f4(e.off)}`);
const ePart = (c, e, more = {}) => ({ id: e.id, type: 'shape', shape: 'circle', x: `${c.x}+${R[e.s]}*cos(${ang(e)})-${ER}`, y: `${c.y}+${R[e.s]}*sin(${ang(e)})-${ER}`, w: 2 * ER, fill: e.gold ? GOLD : BLUE, stroke: e.gold ? GOLD_D : BLUE_D, strokeW: 3.5, z: 5, ...more });
const ringPts = (c, r, n = 60) => Array.from({ length: n + 1 }, (_, j) => [Number(f1(c.x + r * Math.cos((2 * Math.PI * j) / n))), Number(f1(c.y + r * Math.sin((2 * Math.PI * j) / n)))]);
const disc = (c, r, n = 48) => Array.from({ length: n }, (_, j) => [Number(f1(c.x + r * Math.cos((2 * Math.PI * j) / n))), Number(f1(c.y + r * Math.sin((2 * Math.PI * j) / n)))]);
const ring = (pid, c, r, more = {}) => ({ id: pid, type: 'shape', shape: 'line', points: ringPts(c, r), stroke: '#8a94a3', strokeW: 3.5, z: 2, ...more });
// the jump: the electron's place in chlorine's outer shell, moved back by the distance between the atoms at first
const FLY = 2.6;
const flyAnim = (lag = 0) => [
  { prop: 'x', relative: true, dur: FLY, ease: 'inout', keys: [{ t: 0, v: -DX }, { t: 0.3 + lag, v: -DX }, { t: 1, v: 0 }] },
  { prop: 'y', relative: true, dur: FLY, ease: 'inout', keys: [{ t: 0, v: 0 }, { t: 0.3 + lag, v: 0 }, { t: 0.65 + lag / 2, v: -LIFT }, { t: 1, v: 0 }] },
];
// the crystal: the printed nine first, then the rest, one after another
const ORDER = [...GRID.filter((g) => g.printed), ...GRID.filter((g) => !g.printed)];
const GROW = 5.4;
const crystalPart = (g, i) => {
  const rr = g.na ? CR.rNa : CR.rCl, t0 = (0.3 + i * 0.22) / GROW, t1 = (0.3 + i * 0.22 + 0.4) / GROW;
  const k = (a, b) => [{ t: 0, v: a }, { t: t0, v: a }, { t: t1, v: b }, { t: 1, v: b }];
  return { id: `x${g.c}${g.r}`, type: 'shape', shape: 'circle', x: g.x - rr, y: g.y - rr, w: 2 * rr, fill: g.na ? NAC : CLC, stroke: g.na ? NAC_D : CLC_D, strokeW: 3.5, hidden: true, z: 6,
    anim: [{ prop: 'w', dur: GROW, ease: 'back', keys: k(0, 2 * rr) }, { prop: 'x', relative: true, dur: GROW, ease: 'back', keys: k(rr, 0) }, { prop: 'y', relative: true, dur: GROW, ease: 'back', keys: k(rr, 0) }] };
};
const pullAnim = (dir) => [{ prop: 'x', relative: true, dur: 2.4, ease: 'in', keys: [{ t: 0, v: 0 }, { t: 0.3, v: 0 }, { t: 0.82, v: dir * PULL }, { t: 0.9, v: dir * (PULL - 5) }, { t: 1, v: dir * PULL }] }];
const NOTE = { x: 500, y: 600, size: 23, maxW: 230 };
const note = (nid, text, bg) => ({ id: nid, type: 'label', text, ...NOTE, bg, hidden: true, z: 9 });
const crystalIds = GRID.map((g) => `x${g.c}${g.r}`);
const notes = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'];

export const scene = {
  kind: 'simulation', title: 'Salt and the ionic bond', lang: 'en',
  vars: [{ id: 'e', label: 'Move the electron', min: 0, max: 1, init: 0, step: 0.01 }, { id: 'auto', min: 0, max: 1, init: 0 }],
  derived: [
    { id: 'a1', expr: `${W1}*t` }, { id: 'a2', expr: `${W2}*t` }, { id: 'a3', expr: ROCK },
    { id: 'ex', expr: `${NA.x}+${R[2]}*cos(a3)+${DX}*e` }, { id: 'ey', expr: `${NA.y}+${R[2]}*sin(a3)-${LIFT}*sin(3.1416*e)` },
    { id: 'gx', expr: `${CL.x}+${R[2]}*cos(a3)` }, { id: 'gy', expr: `${CL.y}+${R[2]}*sin(a3)` },
    { id: 'moved', expr: 'auto || e>0.97' },
  ],
  assets: [
    { id: 'cut_naN', type: 'crop', box: [NA.x - NR - 3, NA.y - NR - 3, NA.x + NR + 3, NA.y + NR + 3], tight: true },
    { id: 'cut_clN', type: 'crop', box: [CL.x - NR - 3, CL.y - NR - 3, CL.x + NR + 3, CL.y + NR + 3], tight: true },
    { id: 'cut_naIon', type: 'crop', box: NAI_BOX, tight: true },
    { id: 'cut_clIon', type: 'crop', box: CLI_BOX, tight: true },
  ],
  elements: [
    // clean paper under the two atoms: the lesson draws their shells and electrons again, and moves them
    { id: 'coverNa', type: 'shape', shape: 'polygon', points: disc(NA, R[2] + ER + 6), fill: '#ffffff', z: 0 },
    { id: 'coverCl', type: 'shape', shape: 'polygon', points: disc(CL, R[2] + ER + 6), fill: '#ffffff', z: 0 },
    ring('rNa1', NA, R[0]), ring('rNa2', NA, R[1]), ring('rNa3', NA, R[2], { opacity: '1-0.85*e' }),
    ring('rNa3f', NA, R[2], { hidden: true, anim: [{ prop: 'opacity', dur: 3, keys: [{ t: 0, v: 1 }, { t: 0.75, v: 1 }, { t: 1, v: 0 }] }] }),
    ring('rCl1', CL, R[0]), ring('rCl2', CL, R[1]), ring('rCl3', CL, R[2]),
    { id: 'naN', type: 'sprite', asset: 'cut_naN', x: NA.x - NR - 3, y: NA.y - NR - 3, w: 2 * NR + 6, h: 2 * NR + 6, z: 4, anim: [{ prop: 'scale', from: 1, to: 1.08, dur: 0.6, loop: 'pingpong' }] },
    { id: 'clN', type: 'sprite', asset: 'cut_clN', x: CL.x - NR - 3, y: CL.y - NR - 3, w: 2 * NR + 6, h: 2 * NR + 6, z: 4, anim: [{ prop: 'scale', from: 1, to: 1.08, dur: 0.6, delay: 0.3, loop: 'pingpong' }] },
    // the electrons go round their shells
    ...NAE.filter((e) => !e.gold).map((e) => ePart(NA, e)),
    ...CLE.map((e) => ePart(CL, e)),
    // sodium's outer electron; the slider carries it across
    { id: 'haloNa', type: 'shape', shape: 'circle', x: 'ex-(21+4*sin(t*6))', y: 'ey-(21+4*sin(t*6))', w: '42+8*sin(t*6)', fill: 'rgba(255,200,40,0.55)', glow: true, hidden: true, z: 4.5 },
    { id: 'naM0', type: 'shape', shape: 'circle', x: `ex-${ER}`, y: `ey-${ER}`, w: 2 * ER, fill: GOLD, stroke: GOLD_D, strokeW: 3.5, z: 6 },
    { id: 'gapRing', type: 'shape', shape: 'circle', x: 'gx-(17+3*sin(t*6))', y: 'gy-(17+3*sin(t*6))', w: '34+6*sin(t*6)', stroke: GOLD, strokeW: 4, visible: 'e<0.97', hidden: true, z: 6 },
    // the jump itself, with a short tail
    { id: 'haloFly', type: 'shape', shape: 'circle', x: 'gx-24', y: 'gy-24', w: 48, fill: 'rgba(255,200,40,0.6)', glow: true, hidden: true, z: 4.5, anim: flyAnim() },
    { id: 'tail', type: 'shape', shape: 'circle', x: `gx-${ER * 0.8}`, y: `gy-${ER * 0.8}`, w: ER * 1.6, fill: 'rgba(243,156,18,0.5)', hidden: true, z: 5.5, anim: flyAnim(0.05) },
    { id: 'flyer', type: 'shape', shape: 'circle', x: `gx-${ER}`, y: `gy-${ER}`, w: 2 * ER, fill: GOLD, stroke: GOLD_D, strokeW: 3.5, hidden: true, z: 6, anim: flyAnim() },
    // the new shells and the charges
    { id: 'cfgNa', type: 'label', text: 'Na+ ion: 2, 8', x: NA.x, y: 706, size: 24, bg: '#e7defa', visible: 'moved', hidden: true, z: 9, anim: [{ prop: 'scale', from: 0.3, to: 1, dur: 0.5, delay: 2, ease: 'back' }] },
    { id: 'cfgCl', type: 'label', text: 'Cl− ion: 2, 8, 8', x: CL.x, y: 706, size: 24, bg: '#d8f1dd', visible: 'moved', hidden: true, z: 9, anim: [{ prop: 'scale', from: 0.3, to: 1, dur: 0.5, delay: 2, ease: 'back' }] },
    { id: 'pullNa', type: 'shape', shape: 'arrow', points: [['392+10*sin(t*6)', NA.y], ['462+10*sin(t*6)', NA.y]], stroke: NAC, strokeW: 7, hidden: true, z: 7 },
    { id: 'pullCl', type: 'shape', shape: 'arrow', points: [['608-10*sin(t*6)', CL.y], ['538-10*sin(t*6)', CL.y]], stroke: CLC, strokeW: 7, hidden: true, z: 7 },
    // the printed ions are cut out and pull together
    { id: 'rowCover', type: 'shape', shape: 'polygon', points: [[NAI_BOX[0], CLI_BOX[1]], [CLI_BOX[2], CLI_BOX[1]], [CLI_BOX[2], CLI_BOX[3]], [NAI_BOX[0], CLI_BOX[3]]], fill: '#ffffff', layer: 'under', hidden: true, z: -1 },
    { id: 'ionNa', type: 'sprite', asset: 'cut_naIon', x: NAI_BOX[0], y: NAI_BOX[1], w: NAI_BOX[2] - NAI_BOX[0], h: NAI_BOX[3] - NAI_BOX[1], hidden: true, z: 5, anim: pullAnim(1) },
    { id: 'ionCl', type: 'sprite', asset: 'cut_clIon', x: CLI_BOX[0], y: CLI_BOX[1], w: CLI_BOX[2] - CLI_BOX[0], h: CLI_BOX[3] - CLI_BOX[1], hidden: true, z: 5, anim: pullAnim(-1) },
    { id: 'spark', type: 'shape', shape: 'circle', x: `${(NAI.x + BR.na + CLI.x - BR.cl) / 2}-40`, y: `${NAI.y}-90`, w: 80, h: 180, fill: 'rgba(255,190,40,0.7)', glow: true, hidden: true, z: 4, anim: [{ prop: 'opacity', dur: 2.6, keys: [{ t: 0, v: 0 }, { t: 0.78, v: 0 }, { t: 0.86, v: 1 }, { t: 1, v: 0.75 }] }] },
    { id: 'sparkle', type: 'particles', preset: 'sparkle', region: [(NAI.x + BR.na + CLI.x - BR.cl) / 2 - 30, NAI.y - 110, (NAI.x + BR.na + CLI.x - BR.cl) / 2 + 30, NAI.y + 110], rate: 16, color: '#ffb703', hidden: true, z: 8 },
    // the crystal grows
    ...ORDER.map(crystalPart),
    note('n1', 'Sodium: 2, 8, 1\nChlorine: 2, 8, 7', '#fff9c4'),
    note('n2', 'Sodium: 1 outer electron\nChlorine: 7, it needs 1 more', '#ffe6c9'),
    note('n3', 'Now both outer shells hold 8', '#fff9c4'),
    note('n4', 'Opposite charges attract: an ionic bond', '#ffe1dc'),
    note('n5', 'Na+ and Cl− stack in turn: a salt crystal', '#e7defa'),
    note('n6', 'Drag the slider. Move the electron.', '#fff9c4'),
  ],
  steps: [
    { id: 's1', title: 'Two atoms', narration: 'A sodium atom meets a chlorine atom. Their electrons go round the nucleus in shells. Sodium has 2, 8 and 1 electrons. Chlorine has 2, 8 and 7.', set: { e: 0, auto: 0 }, show: ['n1', 'naM0', 'rNa3'], hide: [...notes.slice(1), 'haloNa', 'gapRing', 'haloFly', 'tail', 'flyer', 'rNa3f', 'cfgNa', 'cfgCl', 'pullNa', 'pullCl', 'rowCover', 'ionNa', 'ionCl', 'spark', 'sparkle', ...crystalIds] },
    { id: 's2', title: 'The outer shells', narration: 'Look at the outer shells. Sodium has just 1 electron there. Chlorine has 7, and it needs only one more to make a full shell of 8.', show: ['n2', 'haloNa', 'gapRing'], hide: ['n1'] },
    { id: 's3', title: 'The jump', narration: 'Sodium gives its outer electron to chlorine. It jumps across and fills the gap. Now sodium has 2 and 8 electrons, and chlorine has 2, 8 and 8.', set: { auto: 1 }, show: ['n3', 'flyer', 'tail', 'haloFly', 'rNa3f', 'cfgNa', 'cfgCl'], hide: ['n2', 'naM0', 'haloNa', 'gapRing', 'rNa3'] },
    { id: 's4', title: 'Two ions attract', narration: 'Sodium has 11 protons but now 10 electrons, so it is a positive ion. Chlorine has one extra electron, so it is a negative ion. Opposite charges pull together. This is an ionic bond.', show: ['n4', 'pullNa', 'pullCl', 'rowCover', 'ionNa', 'ionCl', 'spark', 'sparkle'], hide: ['n3', 'haloFly', 'tail'] },
    { id: 's5', title: 'A crystal of salt', narration: 'Many sodium and chloride ions do the same. Each ion pulls on the ions of the other kind round it, and they stack in a regular grid. This is a crystal of salt.', show: ['n5', ...crystalIds], hide: ['n4', 'pullNa', 'pullCl', 'sparkle'] },
    { id: 's6', title: 'Your turn', narration: 'Now you move the electron. Drag the slider to carry it from sodium to chlorine, and watch the two ions form.', set: { auto: 0, e: 0.45 }, show: ['n6', 'naM0', 'haloNa', 'gapRing', 'rNa3'], hide: ['n5', 'flyer', 'rNa3f'] },
  ],
  interactions: [{ type: 'slider', var: 'e', label: 'Move the electron' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s3', name: 'whoosh' }, { on: 'step:s4', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
