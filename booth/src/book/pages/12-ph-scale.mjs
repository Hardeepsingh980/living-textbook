// Page: acids, bases and the pH scale. The liquid in the printed beaker takes the colour of universal indicator for the
// pH: one coloured layer per whole pH, each fading in over the one below, so the colour flows as the pH changes. A
// pointer slides along the printed colour strip, the everyday liquid at that pH pops up, and its printed name is ringed.
// The steps sweep the scale, then walk through acids, neutral and bases; one step adds a base to an acid (the printed
// hydrogen ion and hydroxide ion are cut out and meet to make water). The slider sets the pH.
import { frame, tag, SUBJECTS } from '../frame.mjs';

export const id = 'ph-scale';
const S = SUBJECTS.chemistry;
const f1 = (v) => Number(v).toFixed(1);
// universal indicator, pH 0 to 14
const UI = ['#b5121b', '#e1251b', '#f04e23', '#f7861e', '#fbaa19', '#fdd20e', '#c9d92b', '#5bb946', '#21a366', '#0f9b9b', '#2b7cc0', '#2c55a3', '#3d3a94', '#5c2d91', '#4a1f6e'];
const DARK_TEXT = (k) => k >= 4 && k <= 7;
const THINGS = ['battery acid', 'stomach acid', 'lemon juice', 'vinegar', 'tomato juice', 'black coffee', 'milk', 'pure water', 'baking soda', 'toothpaste', 'soap', 'ammonia', 'lime water', 'bleach', 'drain cleaner'];
const ST = { x0: 100, y0: 412, h: 64, cw: 800 / 15 };             // the strip
const cx = (k) => ST.x0 + ST.cw * (k + 0.5);
const NAME_Y = [502, 522, 542];                                     // the names, in three rows
const BK = { x0: 140, x1: 400, y0: 720, y1: 1060, level: 820 };     // the beaker
const LIQ = { x0: 144, x1: 396, y1: 1056 };
const DROP = { x: 330, tip: 712 };
const BOX = { x0: 500, x1: 930, y0: 590, y1: 1064 };
const HP = { x: 548, y: 700, r: 18 }, OH = { x: 682, y: 702, r: 24 }, OHH = { x: 708, y: 684, r: 15 };
const WAT = { x: 862, y: 708 };
const MEET = 612;                                                   // where the two ions meet

const sub = (s) => `<tspan dy="5" font-size="13">${s}</tspan><tspan dy="-5"></tspan>`;
const sup = (s) => `<tspan dy="-8" font-size="14">${s}</tspan><tspan dy="8"></tspan>`;
const atom = (x, y, r, fill, sym, ink = '#fff') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#333" stroke-width="1.8"/><text x="${x}" y="${y + r * 0.36}" text-anchor="middle" font-family="Noto Sans" font-weight="700" font-size="${Math.round(r * 0.95)}" fill="${ink}">${sym}</text>`;
const smallBeaker = (x, y, col) => `<path d="M${x - 34} ${y} V${y + 78} q0 8 8 8 H${x + 26} q8 0 8 -8 V${y}" fill="#f2f8fc" stroke="#2b3a45" stroke-width="2.4"/><path d="M${x - 32} ${y + 30} H${x + 32} V${y + 78} q0 6 -6 6 H${x - 26} q-6 0 -6 -6 Z" fill="${col}"/>`;

const figure = `
<!-- acid, neutral, base -->
<path d="M${ST.x0 + 4} 404 V392 H${cx(6) + ST.cw / 2 - 4} V404" fill="none" stroke="${UI[1]}" stroke-width="2.2"/>
<path d="M${cx(8) - ST.cw / 2 + 4} 404 V392 H${ST.x0 + 800 - 4} V404" fill="none" stroke="${UI[12]}" stroke-width="2.2"/>
${tag(cx(3), 382, 'ACID: stronger to the left', `text-anchor="middle" font-weight="700" font-size="17" fill="${UI[1]}"`)}
${tag(cx(11), 382, 'BASE: stronger to the right', `text-anchor="middle" font-weight="700" font-size="17" fill="${UI[12]}"`)}
${tag(cx(7), 382, 'NEUTRAL', `text-anchor="middle" font-weight="700" font-size="15" fill="#2a7a2a"`)}<path d="M${cx(7)} 390 V404" stroke="#2a7a2a" stroke-width="2.2"/>
<!-- the strip -->
${UI.map((c, k) => `<rect x="${f1(ST.x0 + k * ST.cw)}" y="${ST.y0}" width="${f1(ST.cw)}" height="${ST.h}" fill="${c}"/><text x="${f1(cx(k))}" y="${ST.y0 + 42}" text-anchor="middle" font-family="Noto Sans" font-weight="700" font-size="24" fill="${DARK_TEXT(k) ? '#1c1c1c' : '#fff'}">${k}</text>`).join('')}
<rect x="${ST.x0}" y="${ST.y0}" width="800" height="${ST.h}" fill="none" stroke="#333" stroke-width="2"/>
${THINGS.map((s, k) => `<path d="M${f1(cx(k))} ${ST.y0 + ST.h} V${NAME_Y[k % 3] - 15}" stroke="#666" stroke-width="1.2"/>${tag(f1(cx(k)), NAME_Y[k % 3], s, 'text-anchor="middle" font-size="15"')}`).join('')}
<!-- the dropper and the beaker -->
<path d="M${DROP.x - 5} 652 V${DROP.tip - 6} L${DROP.x} ${DROP.tip} L${DROP.x + 5} ${DROP.tip - 6} V652 Z" fill="#e8f2f8" stroke="#2b3a45" stroke-width="2"/>
<path d="M${DROP.x - 3} 680 V${DROP.tip - 8} H${DROP.x + 3} V680 Z" fill="#2e7d32"/>
<path d="M${DROP.x - 14} 654 V626 q0 -26 14 -26 q14 0 14 26 V654 Z" fill="#b23a3a" stroke="#5a1d1d" stroke-width="2"/>
<rect x="${DROP.x - 17}" y="650" width="34" height="8" rx="3" fill="#7a2a2a"/>
${tag(DROP.x + 26, 628, 'dropper of', 'font-size="15"')}${tag(DROP.x + 26, 646, 'universal', 'font-size="15"')}${tag(DROP.x + 26, 664, 'indicator', 'font-size="15"')}
<path d="M${BK.x0 - 10} ${BK.y0} H${BK.x0} V${BK.y1 - 14} q0 14 14 14 H${BK.x1 - 14} q14 0 14 -14 V${BK.y0} H${BK.x1 + 6}" fill="#f2f8fc" stroke="#2b3a45" stroke-width="3.4"/>
<path d="M${LIQ.x0} ${BK.level} H${LIQ.x1} V${LIQ.y1 - 12} q0 10 -10 10 H${LIQ.x0 + 10} q-10 0 -10 -10 Z" fill="${UI[7]}"/>
${[860, 940, 1020].map((y, i) => `<path d="M${BK.x1} ${y} h16" stroke="#2b3a45" stroke-width="2"/>${tag(BK.x1 + 20, y + 5, `${300 - i * 100} ml`, 'font-size="14"')}`).join('')}
${tag((BK.x0 + BK.x1) / 2, 1090, 'A liquid with a few drops of indicator', 'text-anchor="middle" font-size="17"')}
<!-- acid meets base -->
<rect x="${BOX.x0}" y="${BOX.y0}" width="${BOX.x1 - BOX.x0}" height="${BOX.y1 - BOX.y0}" fill="#fbf6f1" stroke="${S.ink}" stroke-width="1.5"/>
${tag(BOX.x0 + 20, BOX.y0 + 34, 'When an acid meets a base', `font-weight="700" font-size="20" fill="${S.ink}"`)}
<circle cx="${HP.x}" cy="${HP.y}" r="${HP.r + 14}" fill="#fbf6f1"/>
${atom(HP.x, HP.y, HP.r, '#eeeeee', 'H', '#222')}<text x="${HP.x + 24}" y="${HP.y - 12}" font-family="Noto Sans" font-weight="700" font-size="20" fill="#222">+</text>
${tag(MEET, HP.y + 8, '+', 'text-anchor="middle" font-size="26" font-weight="700"')}
${atom(OHH.x, OHH.y, OHH.r, '#eeeeee', 'H', '#222')}${atom(OH.x, OH.y, OH.r, '#e05a47', 'O')}<text x="${OHH.x + 22}" y="${OHH.y - 6}" font-family="Noto Sans" font-weight="700" font-size="22" fill="#222">−</text>
<path d="M752 ${WAT.y} H806 M806 ${WAT.y} l-10 -7 M806 ${WAT.y} l-10 7" stroke="#333" stroke-width="2.4" fill="none"/>
${atom(WAT.x - 26, WAT.y - 20, 15, '#eeeeee', 'H', '#222')}${atom(WAT.x + 26, WAT.y - 20, 15, '#eeeeee', 'H', '#222')}${atom(WAT.x, WAT.y, 24, '#e05a47', 'O')}
${tag(HP.x, 760, 'hydrogen ion', 'text-anchor="middle" font-size="15"')}${tag(HP.x, 778, 'from the acid', 'text-anchor="middle" font-size="15" font-style="italic"')}
${tag(OH.x + 8, 760, 'hydroxide ion', 'text-anchor="middle" font-size="15"')}${tag(OH.x + 8, 778, 'from the base', 'text-anchor="middle" font-size="15" font-style="italic"')}
${tag(WAT.x, 760, 'water', 'text-anchor="middle" font-size="15"')}
${tag(BOX.x0 + 20, 820, 'hydrochloric acid + sodium hydroxide', 'font-size="17"')}
${tag(BOX.x0 + 20, 844, '→ sodium chloride (a salt) + water', 'font-size="17"')}
${tag(BOX.x0 + 20, 876, `HCl + NaOH → NaCl + H${sub('2')}O`, 'font-size="19" font-weight="700"')}
${smallBeaker(570, 906, UI[1])}${tag(626, 958, '+', 'text-anchor="middle" font-size="26" font-weight="700"')}${smallBeaker(690, 906, UI[13])}
<path d="M748 950 H800 M800 950 l-10 -7 M800 950 l-10 7" stroke="#333" stroke-width="2.4" fill="none"/>${smallBeaker(860, 906, UI[7])}
${tag(570, 1018, 'acid, pH 1', 'text-anchor="middle" font-size="15"')}${tag(690, 1018, 'base, pH 13', 'text-anchor="middle" font-size="15"')}${tag(860, 1018, 'salt water, pH 7', 'text-anchor="middle" font-size="15"')}
${tag((BOX.x0 + BOX.x1) / 2, 1048, 'Just enough base makes the liquid neutral.', 'text-anchor="middle" font-size="15" font-style="italic"')}
`;

export const head = {
  n: 12, subject: 'chemistry', chapter: 'Acids and bases', title: 'Acids, bases and pH',
  intro: 'Some liquids are <b>acids</b>, like lemon juice. Some are <b>bases</b>, like soap. The <b>pH scale</b> runs from 0 to 14 and tells how strong an acid or a base is. A pH of 7 is neutral. <b>Universal indicator</b> turns a different colour at each pH.',
  caption: 'The pH scale, the colours of universal indicator, and some everyday liquids', captionY: 1134,
  think: 'Lemon juice has a pH of 2. Tomato juice has a pH of 4. Which one is the stronger acid? What colour does each one turn the indicator?', thinkY: 1158, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
// the top of the liquid ripples a little; the layer covers the printed liquid exactly
const N = 16;
const liquidPts = [
  ...Array.from({ length: N + 1 }, (_, i) => { const x = LIQ.x0 + ((LIQ.x1 - LIQ.x0) * i) / N; return [Number(f1(x)), `${BK.level - 5}+3*sin(t*2.2+${(i * 0.7).toFixed(2)})`]; }),
  [LIQ.x1, LIQ.y1 - 12], [LIQ.x1 - 3, LIQ.y1 - 3], [LIQ.x1 - 12, LIQ.y1], [LIQ.x0 + 12, LIQ.y1], [LIQ.x0 + 3, LIQ.y1 - 3], [LIQ.x0, LIQ.y1 - 12],
];
const layer = (k) => ({ id: `liq${k}`, type: 'shape', shape: 'polygon', points: liquidPts, fill: UI[k], opacity: `clamp(P-${k}+1,0,1)`, visible: `P>${k - 1}`, z: 1 + k * 0.01 });
const overlay = (oid, k, a, b, z) => ({ id: oid, type: 'shape', shape: 'polygon', points: liquidPts, fill: UI[k], hidden: true, z, anim: [{ prop: 'opacity', dur: 6, keys: [{ t: 0, v: 1 }, { t: a, v: 1 }, { t: b, v: 0 }, { t: 1, v: 0 }] }] });
const thing = (k) => ({ id: `th${k}`, type: 'label', text: `${THINGS[k]}: pH ${k}`, x: 228, y: 606, size: 26, bg: '#ffffff', scale: `0.75+0.25*clamp(1-2*abs(P-${k}),0,1)`, visible: `m!=5 && abs(P-${k})<0.5`, z: 9 });
const word = (wid, text, cond, bg) => ({ id: wid, type: 'label', text, x: (BK.x0 + BK.x1) / 2, y: 768, size: 28, weight: 'bold', bg, visible: `m!=5 && ${cond}`, z: 9 });
const NOTE = { x: 690, y: 1093, size: 21, maxW: 460 };
const note = (nid, text, bg) => ({ id: nid, type: 'label', text, ...NOTE, bg, hidden: true, z: 9 });
const notes = ['n1', 'n2', 'n3', 'n4', 'n5', 'n6'];
const HBOX = [HP.x - HP.r - 4, HP.y - HP.r - 18, HP.x + HP.r + 18, HP.y + HP.r + 4];
const OHBOX = [OH.x - OH.r - 4, OHH.y - OHH.r - 14, OHH.x + OHH.r + 26, OH.y + OH.r + 4];
const meetAnim = (dx) => [
  { prop: 'x', relative: true, dur: 9, ease: 'in', keys: [{ t: 0, v: 0 }, { t: 0.08, v: 0 }, { t: 0.28, v: dx }, { t: 0.6, v: dx }, { t: 0.61, v: 0 }, { t: 1, v: 0 }] },
  { prop: 'opacity', dur: 9, keys: [{ t: 0, v: 1 }, { t: 0.28, v: 1 }, { t: 0.37, v: 0 }, { t: 0.61, v: 0 }, { t: 0.7, v: 1 }, { t: 1, v: 1 }] },
];
const RATE = 1.1;                                                   // drops a second
const dropY = `${DROP.tip}+${BK.level - DROP.tip}*mod(t*${RATE},1)*mod(t*${RATE},1)`;

export const scene = {
  kind: 'simulation', title: 'Acids, bases and pH', lang: 'en',
  vars: [{ id: 'ph', label: 'pH', min: 0, max: 14, init: 7, step: 0.1 }, { id: 'm', min: 0, max: 5, init: 1 }],
  derived: [
    // the pH the page shows: a sweep, the acids, near neutral, the bases, a neutral end, or the reader's own
    { id: 'P', expr: 'if(m==1, 7-7*cos(t*0.5), if(m==2, 2.5-1.5*cos(t*0.9), if(m==3, 7+sin(t*0.9), if(m==4, 11.5-2.5*cos(t*0.9), if(m==5, 7, ph)))))', label: 'pH' },
    { id: 'px', expr: `${ST.x0}+${ST.cw.toFixed(4)}*(P+0.5)` },
    { id: 'kx', expr: `${ST.x0}+${ST.cw.toFixed(4)}*(round(P)+0.5)` },
    { id: 'ky', expr: `${NAME_Y[0]}+${NAME_Y[1] - NAME_Y[0]}*mod(round(P),3)` },
    { id: 'ripple', expr: `mod(t*${RATE},1)` },
  ],
  assets: [{ id: 'cut_h', type: 'crop', box: HBOX, tight: true }, { id: 'cut_oh', type: 'crop', box: OHBOX, tight: true }],
  elements: [
    // the liquid takes the indicator's colour
    ...UI.map((_, k) => layer(k)),
    overlay('ovY', 5, 0.5, 0.72, 1.3), overlay('ovO', 3, 0.34, 0.55, 1.4), overlay('ovR', 1, 0.18, 0.38, 1.5),
    { id: 'bubbles', type: 'particles', preset: 'bubbles', region: [LIQ.x0 + 16, BK.level + 20, LIQ.x1 - 16, LIQ.y1 - 8], rate: 7, color: '#ffffff', z: 2 },
    // drops fall from the dropper
    { id: 'drop', type: 'shape', shape: 'circle', x: DROP.x - 6, y: `${dropY}-6`, w: 12, fill: '#2e7d32', stroke: '#16451a', strokeW: 3.5, visible: 'm!=5', z: 3 },
    { id: 'dropB', type: 'shape', shape: 'circle', x: DROP.x - 6, y: `${dropY}-6`, w: 12, fill: UI[13], stroke: '#2a1040', strokeW: 3.5, visible: 'm==5', z: 3 },
    { id: 'ring', type: 'shape', shape: 'ellipse', x: `${DROP.x}-(6+46*ripple)`, y: `${BK.level - 5}-(2+10*ripple)`, w: '12+92*ripple', h: '4+20*ripple', stroke: '#ffffff', strokeW: 3.5, opacity: '1-ripple', z: 2 },
    // the pointer on the strip, and the name of the thing at that pH
    { id: 'cellGlow', type: 'shape', shape: 'rect', x: `px-${(ST.cw / 2 + 8).toFixed(1)}`, y: ST.y0 - 8, w: ST.cw + 16, h: ST.h + 16, fill: 'rgba(255,255,255,0.35)', glow: true, visible: 'm!=5', z: 4 },
    { id: 'cellFrame', type: 'shape', shape: 'rect', x: `px-${(ST.cw / 2 + 3).toFixed(1)}`, y: ST.y0 - 4, w: ST.cw + 6, h: ST.h + 8, stroke: '#1c1c1c', strokeW: 5, visible: 'm!=5', z: 5 },
    { id: 'pointer', type: 'shape', shape: 'polygon', points: [['px-14', 380], ['px+14', 380], ['px', 404]], fill: '#1c1c1c', visible: 'm!=5', z: 6 },
    { id: 'nameRing', type: 'shape', shape: 'ellipse', x: 'kx-58', y: 'ky-21', w: 116, h: 30, stroke: '#e63946', strokeW: 4, opacity: '0.7+0.3*sin(t*6)', visible: 'm!=5', z: 6 },
    { id: 'readout', type: 'label', text: 'pH {P:1}', x: 228, y: 662, size: 26, bg: '#dbe7f7', visible: 'm!=5', z: 9 },
    ...UI.map((_, k) => thing(k)),
    word('wAcid', 'ACID', 'P<6.5', '#ffe1dc'), word('wNeutral', 'NEUTRAL', 'P>=6.5 && P<7.5', '#e2f5e3'), word('wBase', 'BASE', 'P>=7.5', '#e7defa'),
    // acid meets base: the printed ions are cut out and meet, and make water
    { id: 'ionH', type: 'sprite', asset: 'cut_h', x: HBOX[0], y: HBOX[1], w: HBOX[2] - HBOX[0], h: HBOX[3] - HBOX[1], hidden: true, z: 6, anim: meetAnim(MEET - HP.x - 6) },
    { id: 'ionOH', type: 'sprite', asset: 'cut_oh', x: OHBOX[0], y: OHBOX[1], w: OHBOX[2] - OHBOX[0], h: OHBOX[3] - OHBOX[1], hidden: true, z: 6, anim: meetAnim(MEET - OH.x + 30) },
    { id: 'flash', type: 'shape', shape: 'circle', x: MEET - 44, y: HP.y - 44, w: 88, fill: 'rgba(80,170,255,0.7)', glow: true, hidden: true, z: 5, anim: [{ prop: 'opacity', dur: 6, keys: [{ t: 0, v: 0 }, { t: 0.27, v: 0 }, { t: 0.34, v: 1 }, { t: 1, v: 0.5 }] }] },
    { id: 'water', type: 'label', text: 'water!', x: MEET, y: HP.y, size: 26, bg: '#dff1fb', hidden: true, z: 9, anim: [{ prop: 'scale', dur: 9, ease: 'back', keys: [{ t: 0, v: 0 }, { t: 0.32, v: 0 }, { t: 0.4, v: 1 }, { t: 1, v: 1 }] }] },
    { id: 'neutralRing', type: 'shape', shape: 'rect', x: 818, y: 896, w: 84, h: 106, stroke: '#2a9d4b', strokeW: 6, opacity: '0.6+0.4*sin(t*5)', hidden: true, z: 6 },
    note('n1', 'A colour for every pH', '#fff9c4'),
    note('n2', 'Acids: below 7. Lower is stronger.', '#ffe1dc'),
    note('n3', 'pH 7 is neutral: pure water', '#e2f5e3'),
    note('n4', 'Bases: above 7. Higher is stronger.', '#e7defa'),
    note('n5', 'Acid + base → salt + water', '#dff1fb'),
    note('n6', 'Drag the slider. Choose a pH.', '#fff9c4'),
  ],
  steps: [
    { id: 's1', title: 'The pH scale', narration: 'The pH scale runs from 0 to 14. It tells how acidic or basic a liquid is. Universal indicator turns a different colour at every pH. Watch the colour change.', set: { m: 1, ph: 7 }, show: ['n1'], hide: [...notes.slice(1), 'ovY', 'ovO', 'ovR', 'ionH', 'ionOH', 'flash', 'water', 'neutralRing'] },
    { id: 's2', title: 'Acids', narration: 'Acids have a pH below 7. Stomach acid is about 1, lemon juice 2 and vinegar 3. The lower the number, the stronger the acid. Acids turn the indicator red or orange.', set: { m: 2 }, show: ['n2'], hide: ['n1'] },
    { id: 's3', title: 'Neutral', narration: 'Pure water has a pH of 7. It is neutral: not an acid and not a base. Milk, at 6, is a very weak acid. Baking soda, at 8, is a very weak base.', set: { m: 3 }, show: ['n3'], hide: ['n2'] },
    { id: 's4', title: 'Bases', narration: 'Bases have a pH above 7. Toothpaste is about 9 and soap 10. Bleach and drain cleaner are strong bases. Bases turn the indicator blue, then purple.', set: { m: 4 }, show: ['n4'], hide: ['n3'] },
    { id: 's5', title: 'Acid meets base', narration: 'Now add a base to an acid, drop by drop. The hydrogen ion of the acid meets the hydroxide ion of the base, and they make water. A salt is left. The liquid becomes neutral.', set: { m: 5 }, show: ['n5', 'ovY', 'ovO', 'ovR', 'ionH', 'ionOH', 'flash', 'water', 'neutralRing'], hide: ['n4'] },
    { id: 's6', title: 'Your turn', narration: 'Now you choose the pH. Drag the slider from 0 to 14. See the colour of the indicator, and find a liquid from everyday life with that pH.', set: { m: 0, ph: 2 }, show: ['n6'], hide: ['n5', 'ovY', 'ovO', 'ovR', 'flash', 'water', 'neutralRing'] },
  ],
  interactions: [{ type: 'slider', var: 'ph', label: 'pH' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
