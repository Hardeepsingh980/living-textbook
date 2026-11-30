// Page: the structure of an atom, with sodium as the example. The printed electrons are the ones that move: each is
// cut out of the page and carried round its printed shell, the inner ones faster. A slider picks the atom from
// hydrogen (1) to argon (18): the right electrons appear in the right shells, and a frame slides along the printed table.
import { frame, tag, SUBJECTS } from '../frame.mjs';

export const id = 'atom';
const S = SUBJECTS.chemistry;
const f1 = (v) => Number(v).toFixed(1);
const C = { x: 500, y: 682 };
const ER = 13;                                         // drawn radius of an electron
// shell: radius, turns (radians a second), angle of its first electron, electrons it holds for the first 18 elements, first atomic number that puts an electron in it
const SHELLS = [
  { key: 'k', name: '1st shell', r: 100, w: 1.5, off: 0, cap: 2, first: 1, col: '#1f9e89' },
  { key: 'l', name: '2nd shell', r: 185, w: 0.62, off: Math.PI / 8, cap: 8, first: 3, col: '#7b4bd6' },
  { key: 'm', name: '3rd shell', r: 270, w: 0.34, off: (200 * Math.PI) / 180, cap: 8, first: 11, col: '#e07a12' },
];
const NA = [2, 8, 1];                                  // sodium
// every electron the lesson can show: its shell, its place in the shell, and (for sodium's 11) where it is printed
const EL = SHELLS.flatMap((sh, si) => Array.from({ length: sh.cap }, (_, i) => {
  const printed = i < NA[si], a0 = sh.off + (2 * Math.PI * i) / NA[si];
  return { sh, si, i, printed, z: sh.first + i, id: `e_${sh.key}${i}`, x: C.x + sh.r * Math.cos(a0), y: C.y + sh.r * Math.sin(a0) };
}));
const PRINTED = EL.filter((e) => e.printed);
// the nucleus: 11 protons and 12 neutrons packed in a ball
const NUC = Array.from({ length: 23 }, (_, i) => { const r = 11.2 * Math.sqrt(i + 0.35), a = i * 2.39996; return { x: C.x + r * Math.cos(a), y: C.y + r * Math.sin(a), proton: i % 2 === 1 }; });
const NR = 66;
const ELEMENTS = [['H', '1'], ['He', '2'], ['Li', '2,1'], ['Be', '2,2'], ['B', '2,3'], ['C', '2,4'], ['N', '2,5'], ['O', '2,6'], ['F', '2,7'], ['Ne', '2,8'], ['Na', '2,8,1'], ['Mg', '2,8,2'], ['Al', '2,8,3'], ['Si', '2,8,4'], ['P', '2,8,5'], ['S', '2,8,6'], ['Cl', '2,8,7'], ['Ar', '2,8,8']];
const TAB = { x: 70, y: 1078, w: 860 / 18, h: 72 };

const electron = (x, y, r = ER) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#2f6fde" stroke="#153a80" stroke-width="1.8"/><path d="M${f1(x - r * 0.5)} ${f1(y)} H${f1(x + r * 0.5)}" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>`;
const nucleon = (x, y, proton, r = 12) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${proton ? '#e2574c' : '#aab2bc'}" stroke="#3a2a2a" stroke-width="1.4"/>${proton ? `<path d="M${f1(x - r * 0.48)} ${f1(y)} H${f1(x + r * 0.48)} M${f1(x)} ${f1(y - r * 0.48)} V${f1(y + r * 0.48)}" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>` : ''}`;
const ringTag = (sh) => `<rect x="${C.x - 48}" y="${C.y - sh.r - 13}" width="96" height="26" fill="#fff"/>${tag(C.x, C.y - sh.r + 6, sh.name, `text-anchor="middle" font-size="17" font-weight="700" fill="${sh.col}"`)}`;
const LEAD = { a: (135 * Math.PI) / 180, r0: NR + 4, r1: 318 };

const figure = `
<!-- the shells -->
<g fill="none" stroke="#8a94a3" stroke-width="2">${SHELLS.map((sh) => `<circle cx="${C.x}" cy="${C.y}" r="${sh.r}"/>`).join('')}</g>
${SHELLS.map(ringTag).join('')}
<path d="M${f1(C.x + LEAD.r0 * Math.cos(LEAD.a))} ${f1(C.y + LEAD.r0 * Math.sin(LEAD.a))} L${f1(C.x + LEAD.r1 * Math.cos(LEAD.a))} ${f1(C.y + LEAD.r1 * Math.sin(LEAD.a))} h-18" fill="none" stroke="#333" stroke-width="1.6"/>
${tag(C.x + LEAD.r1 * Math.cos(LEAD.a) - 24, C.y + LEAD.r1 * Math.sin(LEAD.a) + 6, 'nucleus', 'text-anchor="end" font-weight="700"')}
<!-- the nucleus -->
<circle cx="${C.x}" cy="${C.y}" r="${NR + 4}" fill="#fff"/>
${[...NUC].reverse().map((n) => nucleon(n.x, n.y, n.proton)).join('')}
<!-- the electrons, each on a clear patch of paper -->
${PRINTED.map((e) => `<circle cx="${f1(e.x)}" cy="${f1(e.y)}" r="${ER + 7}" fill="#fff"/>`).join('')}
${PRINTED.map((e) => electron(e.x, e.y)).join('')}
<!-- sodium -->
<rect x="70" y="376" width="92" height="96" fill="${S.wash}" stroke="${S.ink}" stroke-width="2"/>
${tag(80, 398, '11', 'font-size="17" font-weight="700"')}
<text x="116" y="440" text-anchor="middle" font-family="Noto Sans" font-weight="700" font-size="38" fill="${S.ink}">Na</text>
${tag(116, 463, 'sodium', 'text-anchor="middle" font-size="16"')}
${tag(176, 398, '11 protons', 'font-size="18"')}${tag(176, 426, '12 neutrons', 'font-size="18"')}${tag(176, 454, '11 electrons', 'font-size="18"')}
<!-- the key -->
<rect x="70" y="990" width="860" height="46" fill="#fbf6f1" stroke="${S.ink}" stroke-width="1.5"/>
${nucleon(98, 1013, true)}${tag(118, 1020, 'proton: charge +', 'font-size="18"')}
${nucleon(388, 1013, false)}${tag(408, 1020, 'neutron: no charge', 'font-size="18"')}
${electron(686, 1013, 12)}${tag(706, 1020, 'electron: charge −', 'font-size="18"')}
${tag(70, 1064, 'The first 18 elements. Under each symbol: the electrons in its shells (they fill 2, 8, 8).', 'font-size="17"')}
<!-- the table -->
${ELEMENTS.map(([sym, cfg], i) => { const x = TAB.x + i * TAB.w; return `<rect x="${f1(x)}" y="${TAB.y}" width="${f1(TAB.w)}" height="${TAB.h}" fill="${i === 10 ? S.wash : '#fff'}" stroke="#555" stroke-width="1.2"/>${tag(x + 5, TAB.y + 17, i + 1, 'font-size="13"')}<text x="${f1(x + TAB.w / 2)}" y="${TAB.y + 43}" text-anchor="middle" font-family="Noto Sans" font-weight="700" font-size="20" fill="#1c1c1c">${sym}</text>${tag(x + TAB.w / 2, TAB.y + 63, cfg, 'text-anchor="middle" font-size="12.5"')}`; }).join('')}
`;

export const head = {
  n: 9, subject: 'chemistry', chapter: 'Inside matter', title: 'The structure of an atom',
  intro: 'Everything is made of atoms. In the middle of an atom is the <b>nucleus</b>. It is made of protons and neutrons. Electrons go round the nucleus in paths called <b>shells</b>. The first shell holds up to 2 electrons and the second holds up to 8. The figure shows an atom of sodium.',
  caption: 'A model of a sodium atom (not to scale: a real nucleus is far smaller than this)', captionY: 1178,
  think: 'A sodium atom has 11 protons and 11 electrons. What is its total charge? What is its charge after it gives one electron away?', thinkY: 1204, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const count = { k: 'k', l: 'l', m: 'm' };
const ang = (e, lag = 0) => `${e.sh.off.toFixed(4)}+${e.sh.w}*(t-${lag})+${(2 * Math.PI * e.i).toFixed(4)}/max(1,${count[e.sh.key]})`;
const rad = (e) => (e.id === 'e_m0' ? `(${e.sh.r}+loose*14*sin(t*7))` : `${e.sh.r}`);
const ex = (e, lag) => `${C.x}+${rad(e)}*cos(${ang(e, lag)})`, ey = (e, lag) => `${C.y}+${rad(e)}*sin(${ang(e, lag)})`;
const BOX = ER + 4;
const box = (e) => [Math.round(e.x - BOX), Math.round(e.y - BOX), Math.round(e.x + BOX), Math.round(e.y + BOX)];
const assetOf = (e) => (e.printed ? `cut_${e.id}` : 'cut_e_m0');       // the electrons that sodium does not have borrow the picture of its outer one
const LONE = EL.find((e) => e.id === 'e_m0');
// a shell drawn by the lesson: it closes the gaps that the cut-out electrons leave, and stays clear of the printed name at the top
const ringPts = (r, n = 60) => Array.from({ length: n + 1 }, (_, j) => { const a = -Math.PI / 2 + 50 / r + ((2 * Math.PI - 100 / r) * j) / n; return [Number((C.x + r * Math.cos(a)).toFixed(1)), Number((C.y + r * Math.sin(a)).toFixed(1))]; });
const glowIds = SHELLS.map((sh) => `glow_${sh.key}`), shellNotes = SHELLS.map((sh) => `n_${sh.key}`);

export const scene = {
  kind: 'simulation', title: 'The structure of an atom', lang: 'en',
  vars: [{ id: 'z', label: 'Atomic number', min: 1, max: 18, init: 11, step: 1 }, { id: 'loose', min: 0, max: 1, init: 0 }],
  derived: [
    { id: 'k', expr: 'min(z,2)', label: 'Electrons in the 1st shell' },
    { id: 'l', expr: 'clamp(z-2,0,8)', label: 'Electrons in the 2nd shell' },
    { id: 'm', expr: 'clamp(z-10,0,8)', label: 'Electrons in the 3rd shell' },
    { id: 'lx', expr: ex(LONE, 0) }, { id: 'ly', expr: ey(LONE, 0) },
  ],
  assets: [...PRINTED.map((e) => ({ id: `cut_${e.id}`, type: 'crop', box: box(e), tight: true })), { id: 'cut_nucleus', type: 'crop', box: [C.x - NR - 3, C.y - NR - 3, C.x + NR + 3, C.y + NR + 3], tight: true }],
  elements: [
    // the nucleus shimmers
    { id: 'nucGlow', type: 'shape', shape: 'circle', x: `${C.x}-(84+10*sin(t*3.2))`, y: `${C.y}-(84+10*sin(t*3.2))`, w: '168+20*sin(t*3.2)', fill: 'rgba(255,120,50,0.45)', glow: true, layer: 'under', z: -2 },
    { id: 'nucleus', type: 'sprite', asset: 'cut_nucleus', x: C.x - NR - 3, y: C.y - NR - 3, w: 2 * NR + 6, h: 2 * NR + 6, z: 4, anim: [{ prop: 'scale', from: 1, to: 1.07, dur: 0.55, loop: 'pingpong' }] },
    { id: 'nucSpark', type: 'particles', preset: 'sparkle', region: [C.x - 60, C.y - 60, C.x + 60, C.y + 60], rate: 9, color: '#ffd166', z: 6 },
    // the shells
    ...SHELLS.map((sh) => ({ id: `ring_${sh.key}`, type: 'shape', shape: 'line', points: ringPts(sh.r), stroke: '#8a94a3', strokeW: 3.5, opacity: '0.9', z: 1 })),
    ...SHELLS.map((sh, i) => ({ id: `glow_${sh.key}`, type: 'shape', shape: 'line', points: ringPts(sh.r), stroke: sh.col, strokeW: 9, glow: true, opacity: `0.7+0.3*sin(t*4+${i})`, hidden: true, z: 2 })),
    // a short tail behind each electron shows how fast it goes
    ...EL.filter((e) => e.si < 2 || e.i === 0).flatMap((e) => [0.1, 0.2].map((lag, n) => ({ id: `tail_${e.id}_${n}`, type: 'shape', shape: 'circle', x: `${ex(e, lag)}-${ER * (0.75 - n * 0.22)}`, y: `${ey(e, lag)}-${ER * (0.75 - n * 0.22)}`, w: ER * (1.5 - n * 0.44), fill: `rgba(47,111,222,${0.5 - n * 0.2})`, visible: `z>=${e.z}`, z: 3 }))).slice(0, 22),
    // the printed electrons themselves, cut out of the page and carried round their shells
    ...EL.map((e) => ({ id: e.id, type: 'sprite', asset: assetOf(e), x: `${ex(e, 0)}-${BOX}`, y: `${ey(e, 0)}-${BOX}`, w: 2 * BOX, h: 2 * BOX, visible: `z>=${e.z}`, z: 5, anim: [{ prop: 'scale', from: 1, to: 1.12, dur: 0.8, ease: 'back' }] })),
    // notes
    { id: 'aProt', type: 'shape', shape: 'arrow', points: [[672, 902], [C.x + 44, C.y + 52]], stroke: '#c0392b', strokeW: 4, z: 7 },
    { id: 'nProt', type: 'label', text: '11 protons (+)\n12 neutrons', x: 760, y: 930, size: 24, bg: '#ffe1dc', z: 9 },
    ...SHELLS.map((sh, i) => ({ id: `n_${sh.key}`, type: 'label', text: [`1st shell: 2 electrons`, `2nd shell: 8 electrons`, `3rd shell: 1 electron`][i], x: 778, y: 420, size: 24, maxW: 250, bg: ['#d5f3ee', '#e7defa', '#ffe6c9'][i], hidden: true, z: 9 })),
    { id: 'nSum', type: 'label', text: '2 + 8 + 1 = 11 electrons', x: 770, y: 930, size: 24, maxW: 250, bg: '#dbe7f7', hidden: true, z: 9 },
    { id: 'loneRing', type: 'shape', shape: 'circle', x: 'lx-(27+4*sin(t*6))', y: 'ly-(27+4*sin(t*6))', w: '54+8*sin(t*6)', stroke: '#e63946', strokeW: 5, hidden: true, z: 6 },
    { id: 'loneArrow', type: 'shape', shape: 'arrow', points: [[`lx+(lx-${C.x})*0.12`, `ly+(ly-${C.y})*0.12`], [`lx+(lx-${C.x})*(0.26+0.07*sin(t*5))`, `ly+(ly-${C.y})*(0.26+0.07*sin(t*5))`]], stroke: '#e63946', strokeW: 5, hidden: true, z: 6 },
    { id: 'nLone', type: 'label', text: 'The outer electron: easy to give away', x: 778, y: 424, size: 24, maxW: 250, bg: '#fff9c4', hidden: true, z: 9 },
    // the slider: any atom from hydrogen to argon
    { id: 'nucDisc', type: 'shape', shape: 'circle', x: C.x - NR - 4, y: C.y - NR - 4, w: 2 * NR + 8, fill: '#e2574c', stroke: '#7d2a22', strokeW: 3.5, hidden: true, z: 4 },
    { id: 'nucCount', type: 'label', text: '{z:0} protons', x: C.x, y: C.y, size: 22, bg: '#ffffff', hidden: true, z: 9 },
    { id: 'pick', type: 'shape', shape: 'rect', x: `${TAB.x}+(z-1)*${TAB.w.toFixed(3)}`, y: TAB.y, w: TAB.w, h: TAB.h, fill: 'rgba(255,214,10,0.3)', stroke: '#e63946', strokeW: 5, opacity: '0.75+0.25*sin(t*5)', z: 8 },
    { id: 'nShells', type: 'label', text: 'electrons: {z:0}\nshells: {k:0}, {l:0}, {m:0}', x: 778, y: 430, size: 24, bg: '#dbe7f7', hidden: true, z: 9 },
    { id: 'nTry', type: 'label', text: 'Drag the slider. Pick an atom.', x: 770, y: 930, size: 24, maxW: 250, bg: '#fff9c4', hidden: true, z: 9 },
  ],
  steps: [
    { id: 's1', title: 'The nucleus', narration: 'This is an atom of sodium. In the middle is the nucleus. It holds 11 protons, which have a positive charge, and 12 neutrons, which have no charge.', set: { z: 11, loose: 0 }, show: ['nucleus', 'aProt', 'nProt'], hide: [...glowIds, ...shellNotes, 'nSum', 'loneRing', 'loneArrow', 'nLone', 'nucDisc', 'nucCount', 'nShells', 'nTry'] },
    { id: 's2', title: 'The first shell', narration: 'Electrons have a negative charge. They go round the nucleus in shells. The first shell is the smallest. It holds only 2 electrons, and they go round fastest.', show: ['glow_k', 'n_k'], hide: ['aProt', 'nProt'] },
    { id: 's3', title: 'The second shell', narration: 'The second shell is larger. It holds 8 electrons. In sodium this shell is full.', show: ['glow_l', 'n_l'], hide: ['glow_k', 'n_k'] },
    { id: 's4', title: 'The third shell', narration: 'That makes 10 electrons, but sodium has 11. The last one goes into the third shell, alone. 2 and 8 and 1 make 11 electrons, the same as the number of protons.', show: ['glow_m', 'n_m', 'nSum'], hide: ['glow_l', 'n_l'] },
    { id: 's5', title: 'The lonely electron', narration: 'Look at the outer electron. It is far from the nucleus, so the nucleus holds it weakly. Sodium gives this electron away easily. That is why sodium reacts so fast.', set: { loose: 1 }, show: ['loneRing', 'loneArrow', 'nLone'], hide: ['n_m', 'nSum'] },
    { id: 's6', title: 'Your turn', narration: 'Now you choose the atom. Drag the slider from hydrogen, with 1 electron, to argon, with 18. Watch the shells fill: first 2, then 8, then 8 again.', set: { z: 6, loose: 0 }, show: ['nucDisc', 'nucCount', 'nShells', 'nTry'], hide: ['nucleus', 'glow_m', 'loneRing', 'loneArrow', 'nLone'] },
  ],
  interactions: [{ type: 'slider', var: 'z', label: 'Atomic number' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
