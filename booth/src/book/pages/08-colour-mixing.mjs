// Page: mixing colours of light. Three circles of light on a wall in a dark room slide over each other. The scene
// language has no "add the light" drawing mode, so every overlap is its own part: the lens between two circles and
// the three-sided middle are polygons whose points follow the circles, and each is a stack (black, a primary colour,
// a two-lamp colour, white) whose opacities follow the three brightness sliders. The stack gives the true sum
// (r, g, b) for any brightness. The same stack colours the phone screen below.
import { frame, tag, SUBJECTS } from '../frame.mjs';

export const id = 'colour-mixing';
const S = SUBJECTS.colour;
const f1 = (v) => Number(v).toFixed(1);
const WALL = '#12141a';
const PANEL = { x0: 70, y0: 362, x1: 930, y1: 806 };
const C = { x: 500, y: 614 }, R = 118, S0 = 70;       // S0: printed distance of each circle's centre from C
const LAMPS = [
  { k: 'r', v: 'red', name: 'red', col: '#ff2a2a', th: -Math.PI / 2 },
  { k: 'g', v: 'green', name: 'green', col: '#19e53a', th: (5 * Math.PI) / 6 },
  { k: 'b', v: 'blue', name: 'blue', col: '#2f55ff', th: Math.PI / 6 },
].map((l) => ({ ...l, ux: Math.cos(l.th), uy: Math.sin(l.th) }));
const [LR, LG, LB] = LAMPS;
// a pair of lamps, the colour they make together, and the lamp that is not in the pair
const PAIRS = [
  { id: 'rg', a: LR, b: LG, o: LB, name: 'yellow', col: '#fff23a' },
  { id: 'gb', a: LG, b: LB, o: LR, name: 'cyan', col: '#2ff3ff' },
  { id: 'rb', a: LR, b: LB, o: LG, name: 'magenta', col: '#ff4dff' },
];
const WHITE = '#ffffff';

// ---- the same geometry twice: as numbers (print) and as expressions over s, phi, psi (lesson)
const num = {
  c: (l, s) => [C.x + s * l.ux, C.y + s * l.uy],
  circle: (l, s, n = 60) => Array.from({ length: n }, (_, j) => { const a = (2 * Math.PI * j) / n, c = num.c(l, s); return [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)]; }),
  lens: (p, s, n = 14) => {
    const phi = Math.acos(Math.min(1, (0.866025 * s) / R)), al = Math.atan2(p.b.uy - p.a.uy, p.b.ux - p.a.ux), ca = num.c(p.a, s), cb = num.c(p.b, s), out = [];
    for (let m = 0; m <= n; m++) { const sg = -1 + (2 * m) / n; out.push([ca[0] + R * Math.cos(al + sg * phi), ca[1] + R * Math.sin(al + sg * phi)]); }
    for (let m = 1; m < n; m++) { const sg = -1 + (2 * m) / n; out.push([cb[0] + R * Math.cos(al + Math.PI + sg * phi), cb[1] + R * Math.sin(al + Math.PI + sg * phi)]); }
    return out;
  },
  triple: (s, n = 10) => {
    const h = Math.sqrt(R * R - 0.75 * s * s), q = Math.max(0, h - s / 2), psi = Math.atan2(0.866025 * q, s + q / 2), out = [];
    for (const l of [LR, LB, LG]) { const c = num.c(l, s); for (let m = 0; m < n; m++) { const sg = -1 + (2 * m) / n; out.push([c[0] + R * Math.cos(l.th + Math.PI + sg * psi), c[1] + R * Math.sin(l.th + Math.PI + sg * psi)]); } }
    return out;
  },
};
const k4 = (v) => `(${Number(v).toFixed(4)})`;
const ex = {
  cx: (l) => `${C.x}+${k4(l.ux)}*s`, cy: (l) => `${C.y}+${k4(l.uy)}*s`,
  circle: (l, n = 60) => Array.from({ length: n }, (_, j) => { const a = (2 * Math.PI * j) / n; return [`${ex.cx(l)}+${k4(R * Math.cos(a))}`, `${ex.cy(l)}+${k4(R * Math.sin(a))}`]; }),
  lens: (p, n = 14) => {
    const al = Math.atan2(p.b.uy - p.a.uy, p.b.ux - p.a.ux), out = [];
    for (let m = 0; m <= n; m++) { const sg = -1 + (2 * m) / n; out.push([`${ex.cx(p.a)}+${R}*cos(${k4(al)}+${k4(sg)}*phi)`, `${ex.cy(p.a)}+${R}*sin(${k4(al)}+${k4(sg)}*phi)`]); }
    for (let m = 1; m < n; m++) { const sg = -1 + (2 * m) / n; out.push([`${ex.cx(p.b)}+${R}*cos(${k4(al + Math.PI)}+${k4(sg)}*phi)`, `${ex.cy(p.b)}+${R}*sin(${k4(al + Math.PI)}+${k4(sg)}*phi)`]); }
    return out;
  },
  triple: (n = 10) => {
    const out = [];
    for (const l of [LR, LB, LG]) for (let m = 0; m < n; m++) { const sg = -1 + (2 * m) / n; out.push([`${ex.cx(l)}+${R}*cos(${k4(l.th + Math.PI)}+${k4(sg)}*psi)`, `${ex.cy(l)}+${R}*sin(${k4(l.th + Math.PI)}+${k4(sg)}*psi)`]); }
    return out;
  },
};
const poly = (pts) => pts.map((p) => `${f1(p[0])},${f1(p[1])}`).join(' ');

// ---- the phone and its dots
const SCREEN = { x0: 106, y0: 894, x1: 236, y1: 1116 };
const PIX = { x0: 300, y0: 876, x1: 908, y1: 1094, cols: 7, pitch: 84, bar: 22, gap: 6, rows: [[886, 980], [990, 1084]] };
const barX = (col, ch) => PIX.x0 + 10 + col * PIX.pitch + PIX.gap + ch * (PIX.bar + PIX.gap);
/** the bars of one colour in one row as a single comb-shaped polygon (the back of the comb has no thickness) */
const comb = (ch, row) => { const [ya, yb] = PIX.rows[row], out = []; for (let c = 0; c < PIX.cols; c++) { const x = barX(c, ch); out.push([x, yb], [x, ya], [x + PIX.bar, ya], [x + PIX.bar, yb]); } return out; };

const eqRow = (x, y, cols, res, name) => {
  let out = '', cx = x;
  cols.forEach((c, i) => { out += `<circle cx="${cx}" cy="${y}" r="11" fill="${c}"/>`; cx += 22; if (i < cols.length - 1) { out += `<text x="${cx}" y="${y + 7}" text-anchor="middle" font-family="Noto Sans" font-size="20" fill="#e8eaf0">+</text>`; cx += 22; } });
  out += `<text x="${cx}" y="${y + 7}" text-anchor="middle" font-family="Noto Sans" font-size="20" fill="#e8eaf0">=</text><circle cx="${cx + 24}" cy="${y}" r="11" fill="${res}"/>`;
  return out + `<text x="${x - 11}" y="${y + 36}" font-family="Noto Sans" font-size="17" fill="#e8eaf0">${name}</text>`;
};
const regionTag = (x, y, s, fill = '#14161c') => `<text x="${f1(x)}" y="${f1(y + 6)}" text-anchor="middle" font-family="Noto Sans" font-weight="700" font-size="16" fill="${fill}">${s}</text>`;
const h0 = Math.sqrt(R * R - 0.75 * S0 * S0), dY0 = (R - S0 / 2 + h0) / 2, dP0 = S0 + R * 0.5;

const figure = `
<defs><filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="12"/></filter></defs>
<rect x="${PANEL.x0}" y="${PANEL.y0}" width="${PANEL.x1 - PANEL.x0}" height="${PANEL.y1 - PANEL.y0}" fill="${WALL}"/>
<text x="90" y="392" font-family="Noto Sans" font-size="17" fill="#c9cdd8">a white wall in a dark room</text>
${LAMPS.map((l) => { const c = num.c(l, S0); return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${R + 10}" fill="${l.col}" opacity="0.55" filter="url(#soft)"/>`; }).join('')}
${LAMPS.map((l) => { const c = num.c(l, S0); return `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${R}" fill="${l.col}"/>`; }).join('')}
${PAIRS.map((p) => `<polygon points="${poly(num.lens(p, S0, 40))}" fill="${p.col}"/>`).join('')}
<polygon points="${poly(num.triple(S0, 30))}" fill="${WHITE}"/>
${LAMPS.map((l) => regionTag(C.x + dP0 * l.ux, C.y + dP0 * l.uy, l.name, l.k === 'g' ? '#14161c' : '#ffffff')).join('')}
${PAIRS.map((p) => regionTag(C.x - dY0 * p.o.ux, C.y - dY0 * p.o.uy, p.name)).join('')}
${regionTag(C.x, C.y, 'white')}
${eqRow(100, 446, [LR.col, LG.col], PAIRS[0].col, 'red + green = yellow')}
${eqRow(100, 716, [LG.col, LB.col], PAIRS[1].col, 'green + blue = cyan')}
${eqRow(748, 446, [LR.col, LB.col], PAIRS[2].col, 'red + blue = magenta')}
${eqRow(748, 716, [LR.col, LG.col, LB.col], WHITE, 'all three = white')}
<!-- the phone -->
<rect x="70" y="826" width="860" height="320" fill="#fbf4f9" stroke="${S.ink}" stroke-width="1.5"/>
${tag(92, 857, 'A phone screen mixes light too', 'font-weight="700" font-size="20"')}
<rect x="94" y="872" width="154" height="262" rx="20" fill="#2a2d34" stroke="#111" stroke-width="2"/>
<rect x="${SCREEN.x0}" y="${SCREEN.y0}" width="${SCREEN.x1 - SCREEN.x0}" height="${SCREEN.y1 - SCREEN.y0}" rx="4" fill="#ffffff"/>
<circle cx="171" cy="883" r="4" fill="#555b66"/><rect x="152" y="1122" width="38" height="5" rx="2.5" fill="#555b66"/>
<path d="M186 986 L${PIX.x0} ${PIX.y0} M186 1024 L${PIX.x0} ${PIX.y1}" stroke="#444" stroke-width="1.6" stroke-dasharray="7 6" fill="none"/>
<circle cx="171" cy="1005" r="22" fill="none" stroke="#333" stroke-width="3"/>
<rect x="${PIX.x0}" y="${PIX.y0}" width="${PIX.x1 - PIX.x0}" height="${PIX.y1 - PIX.y0}" rx="6" fill="#0c0d10" stroke="#111" stroke-width="2"/>
${[0, 1].map((row) => LAMPS.map((l, ch) => Array.from({ length: PIX.cols }, (_, c) => `<rect x="${barX(c, ch)}" y="${PIX.rows[row][0]}" width="${PIX.bar}" height="${PIX.rows[row][1] - PIX.rows[row][0]}" rx="3" fill="${l.col}"/>`).join('')).join('')).join('')}
${tag(PIX.x0, 1126, 'Very close up, every dot is three small lights: red, green and blue.', 'font-size="17"')}
`;

export const head = {
  n: 8, subject: 'colour', chapter: 'Where colours come from', title: 'Mixing coloured light',
  intro: 'Shine a red lamp, a green lamp and a blue lamp on a white wall in a dark room. Where two colours of light fall on the same place, you see a new colour: yellow, cyan or magenta. Where all three fall, you see white. Red, green and blue are the <b>primary colours of light</b>.',
  caption: 'Red, green and blue light on a white wall, and the dots of a phone screen', captionY: 1174,
  think: 'A phone shows orange with red at 100%, green at 60% and blue at 0%. How bright are the three dots for white? And for black?', thinkY: 1202, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const hi = (a, b, c) => `max(0,(${a}-max(${b},${c}))/max(0.001,1-max(${b},${c})))`;   // how much of the pure colour of lamp a
const two = (a, b, c) => `max(0,(min(${a},${b})-${c})/max(0.001,1-${c}))`;             // how much of the colour that lamps a and b make
const rect = (b) => [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];
const part = (pid, points, fill, opacity, more = {}) => ({ id: pid, type: 'shape', shape: 'polygon', points, fill, opacity, ...more });
const triplePts = ex.triple(), tripleOn = { visible: 'q>0.5' };
const scr = rect(SCREEN);
const leadTo = { rg: [`${C.x}-${k4(LB.ux)}*dY`, `${C.y}-${k4(LB.uy)}*dY`], gb: [`${C.x}-${k4(LR.ux)}*dY`, `${C.y}-${k4(LR.uy)}*dY`], rb: [`${C.x}-${k4(LG.ux)}*dY`, `${C.y}-${k4(LG.uy)}*dY`], w: [C.x, C.y] };
const NOTE = { rg: { x: 196, y: 438, from: [286, 470], text: 'red + green = yellow', bg: '#fff59d' }, rb: { x: 804, y: 438, from: [716, 470], text: 'red + blue = magenta', bg: '#ffc9ff' }, gb: { x: 804, y: 756, from: [716, 738], text: 'green + blue = cyan', bg: '#c4fbff' }, w: { x: 196, y: 756, from: [286, 738], text: 'all three = white', bg: '#ffffff' } };
const noteParts = (key) => [
  { id: `lead_${key}_a`, type: 'shape', shape: 'arrow', points: [NOTE[key].from, leadTo[key]], stroke: WALL, strokeW: 9, hidden: true, z: 20 },
  { id: `lead_${key}_b`, type: 'shape', shape: 'arrow', points: [NOTE[key].from, leadTo[key]], stroke: '#ffffff', strokeW: 4, hidden: true, z: 21 },
  { id: `note_${key}`, type: 'label', text: NOTE[key].text, x: NOTE[key].x, y: NOTE[key].y, size: 24, maxW: 190, bg: NOTE[key].bg, hidden: true, z: 22 },
];
const noteIds = (key) => [`lead_${key}_a`, `lead_${key}_b`, `note_${key}`];
const tagIds = ['nLamps'];

export const scene = {
  kind: 'simulation', title: 'Mixing coloured light', lang: 'en',
  vars: [
    { id: 'red', label: 'Red lamp', min: 0, max: 100, init: 100, step: 5, unit: '%' },
    { id: 'green', label: 'Green lamp', min: 0, max: 100, init: 100, step: 5, unit: '%' },
    { id: 'blue', label: 'Blue lamp', min: 0, max: 100, init: 100, step: 5, unit: '%' },
  ],
  derived: [
    { id: 's', expr: `${S0}-50*max(0,sin(t*0.8))+18*max(0,-sin(t*0.8))` }, // the circles slide together, then a little apart: their glow stays inside the dark wall
    { id: 'h', expr: `sqrt(${R * R}-0.75*s*s)` },
    { id: 'q', expr: 'max(0,h-s/2)' },
    { id: 'psi', expr: 'atan2(0.866025*q,s+q/2)' },
    { id: 'phi', expr: `acos(min(1,0.866025*s/${R}))` },
    { id: 'dY', expr: `(${R}-s/2+h)/2` },
    { id: 'r', expr: 'red/100' }, { id: 'g', expr: 'green/100' }, { id: 'b', expr: 'blue/100' },
    { id: 'pR', expr: hi('r', 'g', 'b') }, { id: 'pG', expr: hi('g', 'r', 'b') }, { id: 'pB', expr: hi('b', 'r', 'g') },
    { id: 'yT', expr: two('r', 'g', 'b') }, { id: 'cT', expr: two('g', 'b', 'r') }, { id: 'mT', expr: two('r', 'b', 'g') },
    { id: 'wT', expr: 'min(r,g,b)' },
  ],
  elements: [
    // the wall, as dark as the printed one
    part('wall', rect(PANEL), WALL, 1, { z: 0 }),
    // a soft halo round each circle of light
    ...LAMPS.map((l, i) => ({ id: `halo_${l.k}`, type: 'shape', shape: 'circle', x: `${ex.cx(l)}-${R + 10}`, y: `${ex.cy(l)}-${R + 10}`, w: 2 * R + 20, fill: l.col.replace('#', '#') + '80', glow: true, opacity: `${l.k}*(0.75+0.25*sin(t*2.6+${i * 2}))`, z: 1 })),
    // the three circles of light (each on a patch of wall, so a dim circle is not lit from below by its own halo)
    ...LAMPS.map((l) => part(`mask_${l.k}`, ex.circle(l), WALL, 1, { z: 1.5, visible: `${l.k}>0.01` })),
    ...LAMPS.map((l) => part(`light_${l.k}`, ex.circle(l), l.col, l.k, { z: 2 })),
    // where two circles overlap: black, then the stronger lamp's own colour, then the colour the two make together
    ...PAIRS.flatMap((p) => { const pts = ex.lens(p), a = p.a.k, b = p.b.k; return [
      part(`lens_${p.id}_0`, pts, WALL, 1, { z: 3 }),
      part(`lens_${p.id}_a`, pts, p.a.col, `max(0,(${a}-${b})/max(0.001,1-${b}))`, { z: 4 }),
      part(`lens_${p.id}_b`, pts, p.b.col, `max(0,(${b}-${a})/max(0.001,1-${a}))`, { z: 4 }),
      part(`lens_${p.id}_m`, pts, p.col, `min(${a},${b})`, { z: 5 }),
    ]; }),
    // where all three overlap
    part('mid_0', triplePts, WALL, 1, { z: 6, ...tripleOn }),
    part('mid_r', triplePts, LR.col, 'pR', { z: 7, ...tripleOn }), part('mid_g', triplePts, LG.col, 'pG', { z: 7, ...tripleOn }), part('mid_b', triplePts, LB.col, 'pB', { z: 7, ...tripleOn }),
    part('mid_y', triplePts, PAIRS[0].col, 'yT', { z: 8, ...tripleOn }), part('mid_c', triplePts, PAIRS[1].col, 'cT', { z: 8, ...tripleOn }), part('mid_m', triplePts, PAIRS[2].col, 'mT', { z: 8, ...tripleOn }),
    part('mid_w', triplePts, WHITE, 'wT', { z: 9, ...tripleOn }),
    { id: 'spark', type: 'particles', preset: 'sparkle', region: [C.x - 46, C.y - 46, C.x + 46, C.y + 46], rate: '9*wT*(q>20)', color: '#fff6c0', z: 10 },
    { id: 'nLamps', type: 'label', text: 'Three lamps: red, green, blue', x: 196, y: 438, size: 24, maxW: 190, bg: '#fff9c4', z: 22 },
    // the colours that two lamps make, and white
    ...noteParts('rg'), ...noteParts('gb'), ...noteParts('rb'), ...noteParts('w'),
    // the phone: its screen takes the mixed colour
    part('scr_0', scr, '#000000', 1, { z: 3 }),
    part('scr_r', scr, LR.col, 'pR', { z: 4 }), part('scr_g', scr, LG.col, 'pG', { z: 4 }), part('scr_b', scr, LB.col, 'pB', { z: 4 }),
    part('scr_y', scr, PAIRS[0].col, 'yT', { z: 5 }), part('scr_c', scr, PAIRS[1].col, 'cT', { z: 5 }), part('scr_m', scr, PAIRS[2].col, 'mT', { z: 5 }),
    part('scr_w', scr, WHITE, 'wT', { z: 6 }),
    { id: 'lens', type: 'shape', shape: 'circle', x: 149, y: 983, w: 44, stroke: '#1c1c1c', strokeW: 3.5, opacity: '0.9', z: 7 },
    // its dots, seen close: each colour's dots are as bright as that lamp
    part('pix_0', [[PIX.x0 + 4, PIX.y0 + 4], [PIX.x1 - 4, PIX.y0 + 4], [PIX.x1 - 4, PIX.y1 - 4], [PIX.x0 + 4, PIX.y1 - 4]], '#0c0d10', 1, { z: 3 }),
    ...[0, 1].flatMap((row) => LAMPS.map((l, ch) => part(`pix_${l.k}${row}`, comb(ch, row), l.col, `${l.k}*(0.9+0.1*sin(t*5+${ch + row * 2}))`, { z: 4 }))),
    { id: 'val_r', type: 'label', text: 'red {red:0}%', x: 500, y: 848, size: 24, bg: '#ffd9d9', hidden: true, z: 22 },
    { id: 'val_g', type: 'label', text: 'green {green:0}%', x: 672, y: 848, size: 24, bg: '#d6ffdc', hidden: true, z: 22 },
    { id: 'val_b', type: 'label', text: 'blue {blue:0}%', x: 838, y: 848, size: 24, bg: '#d9e2ff', hidden: true, z: 22 },
    { id: 'nTry', type: 'label', text: 'Drag the sliders. Mix your own colour.', x: 206, y: 420, size: 24, maxW: 230, bg: '#fff9c4', hidden: true, z: 22 },
  ],
  steps: [
    { id: 's1', title: 'Three lamps', narration: 'Three lamps shine on a white wall in a dark room. One is red, one is green and one is blue. Watch the circles of light slide over each other.', set: { red: 100, green: 100, blue: 100 }, show: tagIds, hide: [...noteIds('rg'), ...noteIds('gb'), ...noteIds('rb'), ...noteIds('w'), 'val_r', 'val_g', 'val_b', 'nTry'] },
    { id: 's2', title: 'Red and green make yellow', narration: 'Switch the blue lamp off. Where red light and green light fall on the same place, you see yellow.', set: { blue: 0 }, show: noteIds('rg'), hide: tagIds },
    { id: 's3', title: 'Green and blue make cyan', narration: 'Now the green lamp and the blue lamp. Together they make cyan, a bright blue green.', set: { red: 0, blue: 100 }, show: noteIds('gb'), hide: noteIds('rg') },
    { id: 's4', title: 'Red and blue make magenta', narration: 'Red light and blue light together make magenta, a bright pink.', set: { red: 100, green: 0 }, show: noteIds('rb'), hide: noteIds('gb') },
    { id: 's5', title: 'All three make white', narration: 'Switch all three lamps on. In the middle, red, green and blue light fall on the same place, and you see white.', set: { green: 100 }, show: [...noteIds('w'), ...noteIds('rg'), ...noteIds('gb')] },
    { id: 's6', title: 'Your turn', narration: 'A phone screen has only tiny red, green and blue dots. It makes every colour by changing how bright they are. This is orange. Drag the sliders and mix your own colour.', set: { red: 100, green: 60, blue: 0 }, show: ['val_r', 'val_g', 'val_b', 'nTry'], hide: [...noteIds('rg'), ...noteIds('gb'), ...noteIds('rb'), ...noteIds('w')] },
  ],
  interactions: [{ type: 'slider', var: 'red', label: 'Red lamp' }, { type: 'slider', var: 'green', label: 'Green lamp' }, { type: 'slider', var: 'blue', label: 'Blue lamp' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
