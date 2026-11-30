// Page: a glass prism splits white light. The printed rays are worked out with the law of refraction, and the lesson
// uses the same formulas as expressions: turn the torch and the whole fan of colours follows. Below, a raindrop does
// the same thing and makes a rainbow. The spread of the colours is drawn larger than real (the page says so).
import { frame, tag, SUBJECTS } from '../frame.mjs';

export const id = 'prism';
const S = SUBJECTS.colour;
const f1 = (v) => Number(v).toFixed(1);
const RAD = Math.PI / 180;

// ---- the prism: an equilateral triangle, apex up. The beam meets the middle of the left face.
const SIDE = 300, AP = { x: 400, y: 420 }, BASE_Y = AP.y + (SIDE * Math.sqrt(3)) / 2;
const P1 = { x: AP.x - SIDE / 4, y: (AP.y + BASE_Y) / 2 };          // where the beam goes in
const D = (SIDE / 2) * Math.sin(60 * RAD);                         // distance from P1 to the right face, along its normal
const XS = 880;                                                    // the screen
const I0 = 50;                                                     // the printed angle between the beam and the normal
const L = 190, GAP = 12;                                           // torch front to P1; the printed beam starts GAP in front of the torch
const COLS = [['red', '#e5202a'], ['orange', '#f58220'], ['yellow', '#f2c500'], ['green', '#2faa4a'], ['blue', '#1f77d0'], ['indigo', '#3f3aa8'], ['violet', '#8f2be0']]
  .map(([name, col], k) => ({ name, col, k, n: 1.44 + (k * 0.16) / 6 }));   // the glass bends violet more than red (larger than real)
/** one colour through the prism, for a beam that meets the face at `i` degrees */
function trace(i, n) {
  const r = Math.asin(Math.sin(i * RAD) / n), th = 30 * RAD - r, s = D / Math.cos(60 * RAD - r);
  const p2 = { x: P1.x + s * Math.cos(th), y: P1.y + s * Math.sin(th) };
  const a = -30 * RAD + Math.asin(n * Math.sin(60 * RAD - r));
  return { p2, a, sy: p2.y + (XS - p2.x) * Math.tan(a) };
}
const PR = COLS.map((c) => trace(I0, c.n));
const U0 = { x: Math.cos((30 - I0) * RAD), y: Math.sin((30 - I0) * RAD) };   // the way the printed beam travels
const T0 = { x: P1.x - L * U0.x, y: P1.y - L * U0.y };                       // the front of the torch
// the torch is drawn along the beam: its body lies behind T0
const TORCH = { len: 66, half: 18 };
const torchCorners = [[-TORCH.len - 3, -TORCH.half - 3], [1, -TORCH.half - 3], [1, TORCH.half + 3], [-TORCH.len - 3, TORCH.half + 3]]
  .map(([x, y]) => [T0.x + x * U0.x - y * U0.y, T0.y + x * U0.y + y * U0.x]);
const TBOX = [Math.floor(Math.min(...torchCorners.map((c) => c[0]))) - 2, Math.floor(Math.min(...torchCorners.map((c) => c[1]))) - 2, Math.ceil(Math.max(...torchCorners.map((c) => c[0]))) + 2, Math.ceil(Math.max(...torchCorners.map((c) => c[1]))) + 2];
const TC = { x: (TBOX[0] + TBOX[2]) / 2, y: (TBOX[1] + TBOX[3]) / 2 };

// ---- the raindrop: sunlight goes in near the top, bounces off the back and leaves below, split into colours
const O = { x: 290, y: 992 }, RA = 76, ALPHA = 59.4 * RAD, LOUT = 90;
const E = { x: O.x - RA * Math.cos(ALPHA), y: O.y - RA * Math.sin(ALPHA) };
const DROP = COLS.map((c, k) => {
  const n = 1.29 + (k * 0.1) / 6, b = Math.asin(Math.sin(ALPHA) / n), ch = 2 * RA * Math.cos(b);
  const d1 = ALPHA - b, d2 = d1 + Math.PI - 2 * b, d3 = d2 + ALPHA - b;
  const B = { x: E.x + ch * Math.cos(d1), y: E.y + ch * Math.sin(d1) }, X = { x: B.x + ch * Math.cos(d2), y: B.y + ch * Math.sin(d2) };
  return { B, X, end: { x: X.x + LOUT * Math.cos(d3), y: X.y + LOUT * Math.sin(d3) } };
});
// ---- the rainbow: red outside, violet inside
const BOW = { x: 704, y: 1118, r0: 194, dr: 8 };
const arc = (r, n = 24) => Array.from({ length: n + 1 }, (_, j) => { const a = Math.PI + (Math.PI * j) / n; return [Number((BOW.x + r * Math.cos(a)).toFixed(1)), Number((BOW.y + r * Math.sin(a)).toFixed(1))]; });

const keyX = (k) => 112 + k * 76;
const figure = `
<!-- the screen -->
<rect x="${XS}" y="466" width="18" height="382" fill="#f1f1ee" stroke="#2b3a45" stroke-width="2"/>
<path d="M${XS - 14} 848 H${XS + 32}" stroke="#2b3a45" stroke-width="4" stroke-linecap="round"/>
${tag(XS + 9, 452, 'white screen', 'text-anchor="middle" font-size="18"')}
${COLS.map((c, k) => `<rect x="${XS - 7}" y="${f1(PR[k].sy - 10)}" width="7" height="20" fill="${c.col}"/>`).join('')}
<!-- the prism -->
<polygon points="${AP.x},${AP.y} ${AP.x - SIDE / 2},${f1(BASE_Y)} ${AP.x + SIDE / 2},${f1(BASE_Y)}" fill="#e3f1fa" stroke="#2b3a45" stroke-width="2.6" stroke-linejoin="round"/>
<path d="M${AP.x + 4} ${AP.y + 34} L${AP.x - SIDE / 2 + 42} ${f1(BASE_Y - 16)} H${AP.x - SIDE / 2 + 110}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.85"/>
${tag(AP.x, BASE_Y + 28, 'glass prism', 'text-anchor="middle" font-weight="700"')}
<!-- the rays -->
${COLS.map((c, k) => `<path d="M${P1.x} ${f1(P1.y)} L${f1(PR[k].p2.x)} ${f1(PR[k].p2.y)} L${XS} ${f1(PR[k].sy)}" fill="none" stroke="${c.col}" stroke-width="2.2" stroke-linejoin="round"/>`).join('')}
<path d="M${f1(T0.x + GAP * U0.x)} ${f1(T0.y + GAP * U0.y)} L${P1.x} ${f1(P1.y)}" stroke="#2b3a45" stroke-width="7" stroke-linecap="butt"/>
<path d="M${f1(T0.x + GAP * U0.x)} ${f1(T0.y + GAP * U0.y)} L${P1.x} ${f1(P1.y)}" stroke="#fff6c9" stroke-width="4"/>
${tag(196, 558, 'white light', 'text-anchor="middle" font-size="18"')}
<!-- the torch (cut out and turned by the lesson) -->
<g transform="translate(${f1(T0.x)} ${f1(T0.y)}) rotate(${30 - I0})">
  <rect x="${-TORCH.len}" y="${-TORCH.half + 4}" width="${TORCH.len - 16}" height="${TORCH.half * 2 - 8}" rx="5" fill="#4d5560" stroke="#20262c" stroke-width="2"/>
  <path d="M-18 ${-TORCH.half + 4} L-2 ${-TORCH.half} V${TORCH.half} L-18 ${TORCH.half - 4} Z" fill="#aab3bd" stroke="#20262c" stroke-width="2" stroke-linejoin="round"/>
  <rect x="${-TORCH.len + 12}" y="-5" width="18" height="10" rx="3" fill="#e5202a" stroke="#20262c" stroke-width="1.5"/>
  <path d="M-2 -7 V7" stroke="#ffd23f" stroke-width="4"/>
</g>
<!-- the key -->
<rect x="70" y="736" width="570" height="104" fill="#fbf4f9" stroke="${S.ink}" stroke-width="1.5"/>
${COLS.map((c, k) => `<rect x="${keyX(k) - 27}" y="750" width="54" height="22" fill="${c.col}" stroke="#333" stroke-width="1.2"/>${tag(keyX(k), 793, c.name, 'text-anchor="middle" font-size="17"')}`).join('')}
<path d="M210 818 H496 M486 811 L498 818 L486 825" fill="none" stroke="#333" stroke-width="2" stroke-linejoin="round"/>
${tag(86, 824, 'bends least', 'font-size="17" font-weight="700"')}${tag(624, 824, 'bends most', 'font-size="17" font-weight="700" text-anchor="end"')}
<!-- the raindrop and the rainbow -->
<rect x="70" y="862" width="860" height="282" fill="#f6fafd" stroke="${S.ink}" stroke-width="1.5"/>
${tag(90, 892, 'A raindrop is a tiny prism', 'font-weight="700" font-size="20"')}
<circle cx="${O.x}" cy="${O.y}" r="${RA}" fill="#d9eefb" stroke="#2b3a45" stroke-width="2.4"/>
<path d="M${O.x - 44} ${O.y + 38} q 8 22 34 30" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity="0.9"/>
${COLS.map((c, k) => { const d = DROP[k]; return `<path d="M${f1(E.x)} ${f1(E.y)} L${f1(d.B.x)} ${f1(d.B.y)} L${f1(d.X.x)} ${f1(d.X.y)} L${f1(d.end.x)} ${f1(d.end.y)}" fill="none" stroke="${c.col}" stroke-width="2" stroke-linejoin="round"/>`; }).join('')}
<path d="M92 ${f1(E.y)} H${f1(E.x)}" stroke="#2b3a45" stroke-width="7"/><path d="M92 ${f1(E.y)} H${f1(E.x)}" stroke="#fff6c9" stroke-width="4"/>
${tag(96, E.y + 26, 'sunlight', 'font-size="18"')}
${tag(O.x + RA + 12, O.y - 6, 'raindrop', 'font-size="18"')}
${tag(DROP[0].end.x + 12, DROP[0].end.y + 2, 'red', 'font-size="17"')}
${tag(DROP[6].end.x - 10, DROP[6].end.y + 2, 'violet', 'font-size="17" text-anchor="end"')}
<g stroke="#9cc4ea" stroke-width="2" stroke-linecap="round">${Array.from({ length: 34 }, (_, j) => [512 + ((j * 67) % 392), 946 + ((j * 41) % 150)]).map(([x, y]) => `<path d="M${x} ${y} l-4 12"/>`).join('')}</g>
<path d="M492 ${BOW.y} H916" stroke="#2b3a45" stroke-width="2"/>
<path d="M492 ${BOW.y} q 60 -18 130 -5 q 70 -20 150 -2 q 80 -16 144 7 Z" fill="#cfe8c3" stroke="#3d7a35" stroke-width="1.6"/>
${COLS.map((c, k) => `<path d="M${BOW.x - (BOW.r0 - k * BOW.dr)} ${BOW.y} A${BOW.r0 - k * BOW.dr} ${BOW.r0 - k * BOW.dr} 0 0 1 ${BOW.x + (BOW.r0 - k * BOW.dr)} ${BOW.y}" fill="none" stroke="${c.col}" stroke-width="3"/>`).join('')}
<g stroke="#e59a1c" stroke-width="2.5" stroke-linecap="round">${Array.from({ length: 10 }, (_, j) => { const a = (j * Math.PI) / 5; return `<path d="M${f1(524 + 23 * Math.cos(a))} ${f1(904 + 23 * Math.sin(a))} L${f1(524 + 31 * Math.cos(a))} ${f1(904 + 31 * Math.sin(a))}"/>`; }).join('')}</g>
<circle cx="524" cy="904" r="18" fill="#ffc933" stroke="#e59a1c" stroke-width="2"/>
<path d="M792 912 a17 17 0 0 1 28 -18 a22 22 0 0 1 42 4 a16 16 0 0 1 12 30 h-78 a14 14 0 0 1 -4 -16 z" fill="#eef1f5" stroke="#2b3a45" stroke-width="2" stroke-linejoin="round"/>
${tag(BOW.x - 40, 912, 'rainbow', 'text-anchor="middle" font-size="18" font-weight="700"')}
`;

export const head = {
  n: 7, subject: 'colour', chapter: 'Where colours come from', title: 'Colours from a glass prism',
  intro: 'White light is a mix of colours. A <b>glass prism</b> bends light, and it bends each colour by a different amount. So a narrow beam of white light leaves the prism as a band of seven colours. The band is called a <b>spectrum</b>. Red bends the least and violet bends the most.',
  caption: 'A prism and a raindrop split white light (the spread is drawn larger than real)', captionY: 1174,
  think: 'In a rainbow, red is on the outside of the bow and violet is on the inside. Which of the two colours does a raindrop bend more?', thinkY: 1202, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const px = P1.x, py = f1(P1.y);
const p2x = (k) => `(${px}+s${k}*cos(0.5236-r${k}))`, p2y = (k) => `(${py}+s${k}*sin(0.5236-r${k}))`;
const syE = (k) => `${p2y(k)}+(${XS}-${p2x(k)})*tan(a${k})`;
const mid = (k) => k > 0 && k < 6;
const fade = (k) => (mid(k) ? '1-0.86*dim' : '1');
const tw = TBOX[2] - TBOX[0], thh = TBOX[3] - TBOX[1];
const TURN = `rad(${I0}-ii)`;
const rainbowIds = COLS.map((c) => `bow_${c.name}`), dropIds = COLS.map((c) => `drop_${c.name}`);
const insideIds = COLS.map((c) => `in_${c.name}`), outIds = COLS.map((c) => `out_${c.name}`), dotIds = COLS.map((c) => `dot_${c.name}`), runIds = COLS.map((c) => `run_${c.name}`);

export const scene = {
  kind: 'simulation', title: 'Colours from a glass prism', lang: 'en',
  vars: [
    { id: 'i', label: 'Turn the torch', min: 48, max: 62, init: I0, step: 1, unit: '°' },
    { id: 'dim', min: 0, max: 1, init: 0 },
    { id: 'sway', min: 0, max: 1, init: 0 },
  ],
  derived: [
    { id: 'ii', expr: 'i + sway*3*sin(t*0.9)' },
    { id: 'ca', expr: 'cos(rad(30-ii))' }, { id: 'sa', expr: 'sin(rad(30-ii))' },
    ...COLS.map((c, k) => ({ id: `r${k}`, expr: `asin(sin(rad(ii))/${c.n.toFixed(4)})` })),
    ...COLS.map((c, k) => ({ id: `s${k}`, expr: `${D.toFixed(2)}/cos(1.0472-r${k})` })),
    ...COLS.map((c, k) => ({ id: `a${k}`, expr: `asin(${c.n.toFixed(4)}*sin(1.0472-r${k}))-0.5236` })),
  ],
  assets: [{ id: 'cut_torch', type: 'crop', box: TBOX, tight: true }],
  elements: [
    // the beam of white light: a soft glow, a bright core, and three pulses that travel along it
    { id: 'beamGlow', type: 'shape', shape: 'line', points: [[`${px}-${L}*ca`, `${py}-${L}*sa`], [px, P1.y]], stroke: 'rgba(255,196,40,0.55)', strokeW: 20, glow: true, opacity: '0.75+0.25*sin(t*5)', z: 1 },
    { id: 'beam', type: 'shape', shape: 'line', points: [[`${px}-${L}*ca`, `${py}-${L}*sa`], [px, P1.y]], stroke: '#fff3b0', strokeW: 7, opacity: '1', z: 2 },
    ...[0, 1, 2].map((j) => ({ id: `pulse${j}`, type: 'shape', shape: 'circle', x: `${px}-${L}*ca*(1-mod(t*0.9+${(j / 3).toFixed(3)},1))-9`, y: `${py}-${L}*sa*(1-mod(t*0.9+${(j / 3).toFixed(3)},1))-9`, w: 18, fill: '#ffffff', stroke: '#f2a900', strokeW: 4, opacity: '1', z: 4 })),
    { id: 'entry', type: 'shape', shape: 'circle', x: `${px}-(17+6*sin(t*6))`, y: `${py}-(17+6*sin(t*6))`, w: '34+12*sin(t*6)', fill: 'rgba(255,214,64,0.5)', glow: true, z: 3 },
    { id: 'torchGlow', type: 'shape', shape: 'circle', x: `${px}-${L - 4}*ca-(15+4*sin(t*4))`, y: `${py}-${L - 4}*sa-(15+4*sin(t*4))`, w: '30+8*sin(t*4)', fill: 'rgba(255,205,50,0.55)', glow: true, z: 3 },
    { id: 'torch', type: 'sprite', asset: 'cut_torch', x: `${px}+(${f1(TC.x - P1.x)})*cos(${TURN})-(${f1(TC.y - P1.y)})*sin(${TURN})-${tw / 2}`, y: `${py}+(${f1(TC.x - P1.x)})*sin(${TURN})+(${f1(TC.y - P1.y)})*cos(${TURN})-${thh / 2}`, w: tw, h: thh, rot: `${I0}-ii`, z: 6, anim: [{ prop: 'scale', from: 1, to: 1, dur: 1 }] },
    // inside the glass: each colour takes its own way from the point where the beam went in
    ...COLS.map((c, k) => ({ id: insideIds[k], type: 'shape', shape: 'rect', x: `${px}*cos(0.5236-r${k})+${py}*sin(0.5236-r${k})`, y: `${py}*cos(0.5236-r${k})-${px}*sin(0.5236-r${k})-3.5`, w: `s${k}+2`, h: 7, rot: `deg(0.5236-r${k})`, fill: c.col, opacity: fade(k), scale: 0, hidden: true, z: 5, anim: [{ prop: 'scale', from: 0, to: 1, dur: 0.5, delay: 0.12 * k, ease: 'out' }] })),
    // out of the glass: the fan of colours, one colour after another
    ...COLS.map((c, k) => ({ id: outIds[k], type: 'shape', shape: 'rect', x: `${p2x(k)}*cos(a${k})+${p2y(k)}*sin(a${k})`, y: `${p2y(k)}*cos(a${k})-${p2x(k)}*sin(a${k})-3.5`, w: `(${XS}-${p2x(k)})/cos(a${k})`, h: 7, rot: `deg(a${k})`, fill: c.col, opacity: fade(k), scale: 0, hidden: true, z: 5, anim: [{ prop: 'scale', from: 0, to: 1, dur: 0.7, delay: 0.3 * k, ease: 'out' }] })),
    // where each colour lands on the screen
    ...COLS.map((c, k) => ({ id: dotIds[k], type: 'shape', shape: 'circle', x: `${XS}-(15+3*sin(t*5+${k}))`, y: `${syE(k)}-(15+3*sin(t*5+${k}))`, w: `30+6*sin(t*5+${k})`, fill: c.col, glow: true, opacity: 0, hidden: true, z: 6, anim: [{ prop: 'opacity', from: 0, to: mid(k) ? 0.85 : 1, dur: 0.4, delay: 0.3 * k + 0.6 }] })),
    // a bead of each colour runs along its ray
    ...COLS.map((c, k) => { const u = `mod(t*0.6+${(k * 0.37 % 1).toFixed(2)},1)`; return { id: runIds[k], type: 'shape', shape: 'circle', x: `${p2x(k)}+(${XS}-${p2x(k)})*${u}-8`, y: `${p2y(k)}+(${XS}-${p2x(k)})*tan(a${k})*${u}-8`, w: 16, fill: c.col, stroke: '#ffffff', strokeW: 3.5, opacity: 0, hidden: true, z: 7, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.3, delay: 0.3 * k + 0.7 }] }; }),
    // notes
    { id: 'nWhite', type: 'label', text: 'all the colours, mixed', x: 186, y: 488, size: 24, bg: '#fff9c4', z: 9 },
    { id: 'nBend', type: 'label', text: 'It bends here', x: P1.x - 105, y: P1.y - 80, size: 24, bg: '#dbe7f7', hidden: true, z: 9 },
    { id: 'nSpec', type: 'label', text: 'the spectrum', x: XS - 122, y: 540, size: 24, bg: '#f7e6f1', hidden: true, z: 9 },
    { id: 'nRed', type: 'label', text: 'Red bends least', x: XS - 170, y: `${syE(0)}-96`, size: 24, bg: '#ffe1e1', hidden: true, z: 9 },
    { id: 'nViolet', type: 'label', text: 'Violet bends most', x: XS - 104, y: `${syE(6)}+52`, size: 24, bg: '#ece1ff', hidden: true, z: 9 },
    { id: 'nTry', type: 'label', text: 'Drag the slider. Turn the torch.', x: 666, y: 404, size: 24, bg: '#fff9c4', hidden: true, z: 9 },
    // the raindrop
    { id: 'sunGlow', type: 'shape', shape: 'line', points: [[92, E.y], [E.x, E.y]], stroke: 'rgba(255,196,40,0.55)', strokeW: 18, glow: true, opacity: '0.75+0.25*sin(t*5+1)', hidden: true, z: 1 },
    { id: 'sunRay', type: 'shape', shape: 'line', points: [[92, E.y], [E.x, E.y]], stroke: '#fff3b0', strokeW: 6, opacity: '1', hidden: true, z: 2 },
    ...[0, 1].map((j) => ({ id: `sunPulse${j}`, type: 'shape', shape: 'circle', x: `92+${f1(E.x - 92)}*mod(t*0.9+${j * 0.5},1)-8`, y: E.y - 8, w: 16, fill: '#ffffff', stroke: '#f2a900', strokeW: 4, opacity: '1', hidden: true, z: 4 })),
    ...COLS.map((c, k) => { const d = DROP[k]; return { id: dropIds[k], type: 'shape', shape: 'line', points: [[E.x, E.y], [d.B.x, d.B.y], [d.X.x, d.X.y], [d.end.x, d.end.y]].map((p) => p.map((v) => Number(v.toFixed(1)))), stroke: c.col, strokeW: 4.5, opacity: 0, hidden: true, z: 5, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.4, delay: 0.25 * k }] }; }),
    { id: 'dropRed', type: 'particles', preset: 'sparkle', path: [[E.x, E.y], [DROP[0].B.x, DROP[0].B.y], [DROP[0].X.x, DROP[0].X.y], [DROP[0].end.x, DROP[0].end.y]].map((p) => p.map((v) => Number(v.toFixed(1)))), color: '#ffc21a', rate: 12, speed: 0.8, hidden: true, z: 6 },
    // the rainbow
    ...COLS.map((c, k) => ({ id: rainbowIds[k], type: 'shape', shape: 'line', points: arc(BOW.r0 - k * BOW.dr), stroke: c.col, strokeW: 8, opacity: 0, hidden: true, z: 5, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.5, delay: 0.6 + 0.25 * k }] })),
    { id: 'rain', type: 'particles', preset: 'rain', region: [506, 934, 912, 1106], rate: 26, color: '#4a90d9', hidden: true, z: 4 },
    { id: 'sunHalo', type: 'shape', shape: 'circle', x: '524-(30+5*sin(t*3))', y: '904-(30+5*sin(t*3))', w: '60+10*sin(t*3)', fill: 'rgba(255,196,40,0.45)', glow: true, hidden: true, layer: 'under', z: 0 },
    { id: 'nDrop', type: 'label', text: 'Millions of drops make a rainbow', x: BOW.x, y: 1090, size: 20, maxW: 215, bg: '#e2f5e3', hidden: true, z: 9 },
    // what the beam would do with no glass in its way: straight on
    ...[0, 1, 2, 3].map((j) => ({ id: `straight${j}`, type: 'shape', shape: 'line', points: [[`${px}+${22 + j * 44}*ca`, `${py}+${22 + j * 44}*sa`], [`${px}+${48 + j * 44}*ca`, `${py}+${48 + j * 44}*sa`]], stroke: '#555b63', strokeW: 4, opacity: 0, hidden: true, z: 4, anim: [{ prop: 'opacity', from: 0, to: 0.9, dur: 0.25, delay: 0.5 + 0.22 * j }] })),
    { id: 'nStraight', type: 'label', text: 'with no glass', x: 596, y: 452, size: 24, bg: '#eeeeee', hidden: true, z: 9, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.4, delay: 1.3 }] },
    { id: 'twinkle', type: 'particles', preset: 'sparkle', region: [XS - 26, Math.round(PR[0].sy) - 16, XS + 6, Math.round(PR[6].sy) + 16], rate: 9, color: '#ffffff', hidden: true, z: 8 },
  ],
  steps: [
    { id: 's1', title: 'A beam of white light', narration: 'This torch sends a narrow beam of white light to a glass prism. Watch the light travel along the printed beam.', set: { i: I0, dim: 0, sway: 0 }, show: ['nWhite'], hide: [...insideIds, ...outIds, ...dotIds, ...runIds, ...dropIds, ...rainbowIds, 'nBend', 'nSpec', 'nRed', 'nViolet', 'nTry', 'nDrop', 'nStraight', 'straight0', 'straight1', 'straight2', 'straight3', 'twinkle', 'sunGlow', 'sunRay', 'sunPulse0', 'sunPulse1', 'dropRed', 'rain', 'sunHalo'] },
    { id: 's2', title: 'Glass bends light', narration: 'Light goes slower in glass, so the beam bends as it goes in. But each colour bends by a different amount. Inside the glass the colours begin to part.', show: [...insideIds, 'nBend', 'nStraight', 'straight0', 'straight1', 'straight2', 'straight3'], hide: ['nWhite'] },
    { id: 's3', title: 'A fan of seven colours', narration: 'The light bends again as it leaves, and the colours fan out. Red, orange, yellow, green, blue, indigo, violet. This band of colours is called a spectrum.', show: [...outIds, ...dotIds, ...runIds, 'nSpec', 'twinkle'], hide: ['nBend', 'nStraight', 'straight0', 'straight1', 'straight2', 'straight3'] },
    { id: 's4', title: 'Red least, violet most', narration: 'Look at the two ends of the band. Red bends the least. Violet bends the most. So the colours always come in the same order.', set: { dim: 1 }, show: ['nRed', 'nViolet'], hide: ['nSpec'] },
    { id: 's5', title: 'A raindrop does the same', narration: 'A raindrop is a tiny prism. Sunlight goes in, bounces off the back of the drop, and comes out split into colours. Millions of drops together make a rainbow.', set: { dim: 0 }, show: ['sunGlow', 'sunRay', 'sunPulse0', 'sunPulse1', ...dropIds, 'dropRed', ...rainbowIds, 'rain', 'sunHalo', 'nDrop'], hide: ['nRed', 'nViolet'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to turn the torch. Watch the fan of colours open and close, and see where each colour lands on the screen.', set: { sway: 1 }, show: ['nTry'], hide: ['nDrop'] },
  ],
  interactions: [{ type: 'slider', var: 'i', label: 'Turn the torch' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s3', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
