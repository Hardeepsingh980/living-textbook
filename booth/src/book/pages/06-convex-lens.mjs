// Page: images made by a convex lens. The printed candle is cut out of the page and slides along the principal axis.
// Three rays leave the tip of its flame, bend at the lens and meet; the printed image (cut out too) stands where they
// meet, at the place and the size the lens formula 1/v - 1/u = 1/f gives (f = +10 cm). Inside F the rays spread out,
// and dotted lines traced back from them find a large upright virtual image on the candle's side.
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'convex-lens';
const INK = SUBJECTS.physics.ink, WASH = SUBJECTS.physics.wash;
const LX = 500, AY = 600;          // the centre O of the lens, on the principal axis
const S = 12;                      // page units for one centimetre
const F = 10;                      // focal length in cm
const HO = 80;                     // the height of the flame's tip above the axis (8 cm)
const K = HO / 60;                 // the candle is drawn 60 high, then scaled by this
const CW = Math.round(15 * K + 2); // half the width of the candle's cut-out
const LH = 210;                    // half the height of the lens
const D0 = 20;                     // the printed candle stands at 2F
const TY = AY - HO;                // the tip of the flame
const XR = 930;                    // the rays end at this x on the right ...
const YB = 834;                    // ... or at this y, above the bench
const RAIL = { y0: 846, y1: 866 }; // the optical bench
const TB = { x: 70, y: 920, c: [92, 92, 78, 318], row: 32 };
const FX = { x: 680, w: 250 };     // the formula box
const RED = '#e63946', BLUE = '#1d6fd6', GREEN = '#2a9d4b', PURPLE = '#7b2cbf';
const f1 = (v) => Number(v.toFixed(1));
const KB = { y: 694, w: 340 };      // the key box, low on the left
const XO0 = LX - S * D0, XI0 = LX + S * D0; // the printed candle and its printed image, both at 2F

// a candle standing on the axis (sgn 1) or hanging from it upside down (sgn -1), drawn by heights above the axis
const candle = (x, sgn) => {
  const y = (h) => f1(AY - sgn * h * K), X = (dx) => f1(x + dx * K);
  const flame = (k) => `M${x} ${y(60 - (1 - k) * 4)} C${X(4 * k)} ${y(52)} ${X(9 * k)} ${y(46)} ${X(6 * k)} ${y(41)} Q${x} ${y(37)} ${X(-6 * k)} ${y(41)} C${X(-9 * k)} ${y(46)} ${X(-4 * k)} ${y(52)} ${x} ${y(60 - (1 - k) * 4)} Z`;
  return `<rect x="${X(-15)}" y="${Math.min(y(0), y(5))}" width="${f1(30 * K)}" height="${f1(5 * K)}" fill="#8a6d3b" stroke="#333" stroke-width="1.2"/>
<rect x="${X(-10)}" y="${Math.min(y(5), y(38))}" width="${f1(20 * K)}" height="${f1(33 * K)}" fill="#f2dca6" stroke="#8a6d3b" stroke-width="1.6"/>
<path d="M${X(-5)} ${y(37)} v${sgn * 9}" stroke="#e3bf78" stroke-width="3" stroke-linecap="round"/>
<path d="M${x} ${y(38)} L${x} ${y(42)}" stroke="#333" stroke-width="2"/>
<path d="${flame(1)}" fill="#ff9f1c" stroke="#d9480f" stroke-width="1.4"/>
<path d="${flame(0.5)}" fill="#ffe066"/>`;
};
// a short arrowhead on a ray, pointing from (x0,y0) towards (x1,y1), at the middle
const arrowHead = (x0, y0, x1, y1, col) => { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, a = Math.atan2(y1 - y0, x1 - x0), L = 12;
  return `<path d="M${f1(mx + L * 0.5 * Math.cos(a))} ${f1(my + L * 0.5 * Math.sin(a))} L${f1(mx - L * 0.5 * Math.cos(a) - 6 * Math.sin(a))} ${f1(my - L * 0.5 * Math.sin(a) + 6 * Math.cos(a))} L${f1(mx - L * 0.5 * Math.cos(a) + 6 * Math.sin(a))} ${f1(my - L * 0.5 * Math.sin(a) - 6 * Math.cos(a))} Z" fill="${col}"/>`; };
const ray = (pts, col) => `<path d="M${pts.map((p) => p.map(f1).join(' ')).join(' L')}" fill="none" stroke="${col}" stroke-width="2.2"/>${pts.slice(1).map((p, i) => arrowHead(...pts[i], ...p, col)).join('')}`;
// the three printed rays, for the candle at 2F; they stop a little short of the flame and of the image, so that both
// can be lifted off the page cleanly
const R0 = XO0 + 14, R1 = XI0 - 16, s1 = HO / (S * F), s2 = HO / (S * D0), s3 = HO / (S * (D0 - F));
const RAYS = [
  [[[R0, TY], [LX, TY], [R1, TY + s1 * (R1 - LX)]], RED],
  [[[R0, TY + s2 * (R0 - XO0)], [R1, TY + s2 * (R1 - XO0)]], BLUE],
  [[[R0, TY + s3 * (R0 - XO0)], [LX, AY + HO], [R1, AY + HO]], GREEN],
];
const TBW = TB.c.reduce((a, b) => a + b, 0), colX = (i) => TB.x + TB.c.slice(0, i).reduce((a, b) => a + b, 0);
const ROWS = [['−30', '+15', '−0.5', 'real, upside down, smaller'], ['−20', '+20', '−1', 'real, upside down, same size'], ['−15', '+30', '−2', 'real, upside down, larger'], ['−10', 'none', '', 'no image: rays come out parallel'], ['−5', '−10', '+2', 'virtual, upright, larger']];
const KEY = [[RED, 'parallel to the axis, then through F'], [BLUE, 'straight through the centre O'], [GREEN, 'through F, then parallel to the axis']];

const figure = `
<!-- the key to the three rays -->
<rect x="70" y="${KB.y}" width="${KB.w}" height="112" fill="#fbfbf8" stroke="#9aa3ad" stroke-width="1.2"/>
${tag(86, KB.y + 24, 'THE THREE RAYS FROM THE FLAME', 'font-weight="700" font-size="14" letter-spacing="1" fill="' + INK + '"')}
${KEY.map(([c, s], i) => { const y = KB.y + 52 + i * 25; return `<path d="M86 ${y - 5} h28" stroke="${c}" stroke-width="3"/><path d="M106 ${y - 5} l-8 -4 v8 z" fill="${c}"/>${tag(124, y, s, 'font-size="15"')}`; }).join('')}
<!-- the optical bench and the lens stand -->
<rect x="70" y="${RAIL.y0}" width="860" height="${RAIL.y1 - RAIL.y0}" fill="#ecd7a8" stroke="#7a5a1e" stroke-width="1.6"/>
<path d="${Array.from({ length: 71 }, (_, i) => { const k = i - 35, x = LX + S * k; return `M${x} ${RAIL.y0} v${k % 10 === 0 ? 12 : k % 5 === 0 ? 8 : 4}`; }).join(' ')}" stroke="#3a2a08" stroke-width="1.1"/>
${[-30, -20, -10, 0, 10, 20, 30].map((k) => tag(LX + S * k, RAIL.y1 + 20, k > 0 ? `+${k}` : k < 0 ? `−${-k}` : '0', 'text-anchor="middle" font-size="15"')).join('')}
${tag(930, RAIL.y1 + 20, 'cm', 'text-anchor="end" font-size="15" font-style="italic"')}
<rect x="${LX - 6}" y="${AY + LH - 2}" width="12" height="${RAIL.y0 - AY - LH - 4}" fill="#9aa3ad" stroke="#444" stroke-width="1.4"/>
<rect x="${LX - 22}" y="${RAIL.y0 - 8}" width="44" height="8" rx="2" fill="#6c757d" stroke="#333" stroke-width="1.2"/>
<!-- the lens -->
<path d="M${LX} ${AY - LH} Q${LX + 34} ${AY} ${LX} ${AY + LH} Q${LX - 34} ${AY} ${LX} ${AY - LH} Z" fill="#cfe8fb" stroke="#2b6c9e" stroke-width="2.4"/>
<path d="M${LX - 7} ${AY - LH + 40} Q${LX - 13} ${AY - 60} ${LX - 9} ${AY - 10}" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round"/>
${tag(LX, AY - LH - 12, 'convex lens', 'text-anchor="middle" font-weight="700" font-size="18" fill="#2b6c9e"')}
<!-- the principal axis, with a gap under the candle and the image so that each lifts off the page alone -->
<path d="M70 ${AY} H${XO0 - CW - 2} M${XO0 + CW + 2} ${AY} H${XI0 - CW - 2} M${XI0 + CW + 2} ${AY} H930" stroke="#333" stroke-width="1.6" stroke-dasharray="14 4 3 4"/>
${tag(930, AY - 9, 'principal axis', 'text-anchor="end" font-size="15" fill="#555"')}
${[-2, -1, 1, 2].map((k) => `<circle cx="${LX + k * S * F}" cy="${AY}" r="4.5" fill="#222"/>`).join('')}<circle cx="${LX}" cy="${AY}" r="3.5" fill="#222"/>
${tag(LX - 2 * S * F, AY + 28, '2F', 'text-anchor="middle" font-weight="700" font-size="18"')}${tag(LX - S * F - 10, AY + 28, 'F', 'text-anchor="middle" font-weight="700" font-size="18"')}
${tag(LX - 14, AY + 26, 'O', 'text-anchor="middle" font-weight="700" font-size="18"')}
${tag(LX + S * F + 14, AY - 12, 'F', 'text-anchor="middle" font-weight="700" font-size="18"')}${tag(LX + 2 * S * F, AY - 12, '2F', 'text-anchor="middle" font-weight="700" font-size="18"')}
<!-- the focal length, above the red ray -->
<path d="M${LX + 14} ${TY - 48} v12 M${LX + S * F} ${TY - 48} v12" stroke="#555" stroke-width="1.4"/>
<path d="M${LX + 18} ${TY - 42} H${LX + S * F - 4}" stroke="#555" stroke-width="1.4"/><path d="M${LX + 16} ${TY - 42} l8 -4 v8 z M${LX + S * F - 2} ${TY - 42} l-8 -4 v8 z" fill="#555"/>
${tag(LX + S * F + 10, TY - 36, 'f = 10 cm', 'font-size="16" font-style="italic"')}
<!-- the three rays -->
${RAYS.map(([p, c]) => ray(p, c)).join('')}
<!-- the candle and its image: nothing touches them -->
${candle(XO0, 1)}
${candle(XI0, -1)}
<!-- the table -->
<rect x="${TB.x}" y="${TB.y}" width="${TBW}" height="${6 * TB.row}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
<rect x="${TB.x}" y="${TB.y}" width="${TBW}" height="${TB.row}" fill="${WASH}" stroke="${INK}" stroke-width="1.5"/>
<path d="${[1, 2, 3, 4, 5].map((r) => `M${TB.x} ${TB.y + r * TB.row} h${TBW}`).join(' ')} ${[1, 2, 3].map((i) => `M${colX(i)} ${TB.y} v${6 * TB.row}`).join(' ')}" stroke="${INK}" stroke-width="1.1"/>
${['u (cm)', 'v (cm)', 'm', 'The image is'].map((s, i) => tag(colX(i) + TB.c[i] / 2, TB.y + 22, s, `text-anchor="middle" font-weight="700" font-size="16" ${i < 3 ? 'font-style="italic"' : ''}`)).join('')}
${ROWS.map((r, k) => r.map((s, i) => tag(i === 3 ? colX(i) + 12 : colX(i) + TB.c[i] / 2, TB.y + 22 + (k + 1) * TB.row, s, `${i === 3 ? '' : 'text-anchor="middle"'} font-size="16" ${i === 0 ? 'font-weight="700"' : ''}`)).join('')).join('')}
<!-- the lens formula -->
<rect x="${FX.x}" y="${TB.y}" width="${FX.w}" height="${6 * TB.row}" fill="${WASH}" stroke="${INK}" stroke-width="1.5"/>
${tag(FX.x + 16, TB.y + 26, 'THE LENS FORMULA', 'font-weight="700" font-size="14" letter-spacing="1.2" fill="' + INK + '"')}
${text(FX.x + 16, TB.y + 68, '1/<tspan font-style="italic">v</tspan> − 1/<tspan font-style="italic">u</tspan> = 1/<tspan font-style="italic">f</tspan>', 27, 'font-weight="700"')}
${text(FX.x + 16, TB.y + 102, '<tspan font-style="italic">f</tspan> = +10 cm', 19)}${text(FX.x + 136, TB.y + 102, '<tspan font-style="italic">m</tspan> = <tspan font-style="italic">v</tspan>/<tspan font-style="italic">u</tspan>', 19)}
${tag(FX.x + 16, TB.y + 134, 'Distances are measured', 'font-size="14"')}${tag(FX.x + 16, TB.y + 154, 'from O. To the left of O,', 'font-size="14"')}${tag(FX.x + 16, TB.y + 174, 'they are negative.', 'font-size="14"')}
`;

export const head = {
  n: 6, subject: 'physics', chapter: 'Light: refraction', title: 'Images made by a convex lens',
  intro: 'A <b>convex lens</b> is thicker in the middle than at its edges. Rays parallel to its axis bend and meet at the <b>focus</b>, F. The distance from the centre O to F is the <b>focal length</b>, <i>f</i>. Rays from a candle flame bend in the lens and meet again. Where they meet, the lens makes an <b>image</b>.',
  caption: 'A candle at 2F, 20 cm from a convex lens of focal length 10 cm', captionY: 1140,
  think: 'A magnifying glass is a convex lens. To see a large upright image of a word, where must the page be: inside F, or beyond 2F?', thinkY: 1162, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const C1 = (S * F) / Math.hypot(S * F, HO), S1 = HO / Math.hypot(S * F, HO); // the direction of the red ray after the lens
const LO1 = Math.min((XR - LX) / C1, (YB - TY) / S1);                         // its length after the lens
const R1END = [f1(LX + LO1 * C1), f1(TY + LO1 * S1)];
const PH = (k) => `mod(t*0.42 + ${(k / 3).toFixed(3)}, 1)`;                    // where a bead of light is along its ray (0 to 1)
const q1 = (k) => `(${PH(k)}*(${S}*D + ${f1(LO1)}))`, q2 = (k) => `(${PH(k)}*(1 + k2))`, q3 = (k) => `(${PH(k)}*(r3 + ${XR - LX}))`;
const FR = [0.12, 0.3, 0.5, 0.7, 0.88];
const NOTE = { x: 205, y: [404, 456] };
const RIGHT = { x: 742, y: 412 };
const dotsOf = (id, x0, y0, col) => FR.map((fr, k) => ({ id: `${id}${k}`, type: 'shape', shape: 'circle', x: `${x0} + (xi - ${x0})*${fr} - 5`, y: `${y0} + (yi - ${y0})*${fr} - 5`, w: 10, fill: col, visible: 'virt', z: 3 }));
const CH = Math.round(60 * K + 2);  // the height of a candle's cut-out above (or below) the axis
const CROP_C = [XO0 - CW, AY - CH, XO0 + CW, AY + 2], CROP_I = [XI0 - CW, AY - 2, XI0 + CW, AY + CH];
const ray3On = `abs(Y3 - ${AY}) < ${LH - 4}`;

export const scene = {
  kind: 'simulation', title: 'Images made by a convex lens', lang: 'en',
  vars: [
    { id: 'd', label: 'Candle to lens', min: 3, max: 35, init: D0, step: 1, unit: 'cm' },
    { id: 'auto', label: 'Candle slides by itself', min: 0, max: 1, init: 0, step: 1 },
  ],
  derived: [
    { id: 'D', expr: 'if(auto > 0.5, 23 - 9*cos(t*0.8), d)', label: 'Candle to lens', unit: 'cm' },
    { id: 'v', expr: `1/(1/${F} - 1/D)`, label: 'Image distance v', unit: 'cm' },   // 1/v - 1/u = 1/f with u = -D
    { id: 'm', expr: '-v/D', label: 'Size of the image m' },                       // m = v/u
    { id: 'xo', expr: `${LX} - ${S}*D` },
    { id: 'xi', expr: `${LX} + ${S}*v` },
    { id: 'yi', expr: `${AY} - ${HO}*m` },
    { id: 'Y3', expr: `${AY} + ${HO * F}/(D - ${F})` },                         // where the green ray meets the lens
    { id: 'r3', expr: `sqrt((${S}*D)^2 + (Y3 - ${TY})^2)` },
    { id: 'k2', expr: `min(${(XR - LX) / S}/D, ${((YB - AY) / HO).toFixed(3)})` }, // how far the blue ray runs after O
    { id: 'real', expr: `D > 10.5 && xi < 926 && yi < ${YB}` },
    { id: 'virt', expr: 'D < 6.5' },
  ],
  assets: [{ id: 'cut_candle', type: 'crop', box: CROP_C, tight: true }, { id: 'cut_image', type: 'crop', box: CROP_I, tight: true }],
  elements: [
    { id: 'axis', type: 'shape', shape: 'line', points: [[70, AY], [930, AY]], stroke: '#555555', strokeW: 3.5, opacity: 0.45, layer: 'under', z: -1 },
    { id: 'lensGlow', type: 'shape', shape: 'ellipse', x: LX - 30, y: AY - LH - 6, w: 60, h: 2 * LH + 12, fill: 'rgba(90,170,255,0.32)', opacity: '0.6 + 0.4*sin(t*2.5)', glow: true, z: 0 },
    { id: 'ringF1', type: 'shape', shape: 'circle', x: `${LX - S * F} - (12 + 5*sin(t*5))`, y: `${AY} - (12 + 5*sin(t*5))`, w: '24 + 10*sin(t*5)', stroke: '#ff9f1c', strokeW: 5, glow: true, hidden: true, z: 2 },
    { id: 'ringF2', type: 'shape', shape: 'circle', x: `${LX + S * F} - (12 + 5*sin(t*5))`, y: `${AY} - (12 + 5*sin(t*5))`, w: '24 + 10*sin(t*5)', stroke: '#ff9f1c', strokeW: 5, glow: true, hidden: true, z: 2 },
    // the three rays from the tip of the flame: a soft glow under each, the ray itself on top
    { id: 'ray1Glow', type: 'shape', shape: 'line', points: [['xo', TY], [LX, TY], R1END], stroke: 'rgba(230,57,70,0.4)', strokeW: 10, glow: true, z: 1 },
    { id: 'ray2Glow', type: 'shape', shape: 'line', points: [['xo', TY], [LX, AY], [`${LX} + ${S}*D*k2`, `${AY} + ${HO}*k2`]], stroke: 'rgba(29,111,214,0.4)', strokeW: 10, glow: true, z: 1 },
    { id: 'ray3Glow', type: 'shape', shape: 'line', points: [['xo', TY], [LX, 'Y3'], [XR, 'Y3']], stroke: 'rgba(42,157,75,0.4)', strokeW: 10, glow: true, visible: ray3On, z: 1 },
    { id: 'ray1', type: 'shape', shape: 'line', points: [['xo', TY], [LX, TY], R1END], stroke: RED, strokeW: 4, z: 2 },
    { id: 'ray2', type: 'shape', shape: 'line', points: [['xo', TY], [LX, AY], [`${LX} + ${S}*D*k2`, `${AY} + ${HO}*k2`]], stroke: BLUE, strokeW: 4, z: 2 },
    { id: 'ray3', type: 'shape', shape: 'line', points: [['xo', TY], [LX, 'Y3'], [XR, 'Y3']], stroke: GREEN, strokeW: 4, visible: ray3On, z: 2 },
    // beads of light travel along the rays
    ...[0, 1, 2].map((k) => ({ id: `p1_${k}`, type: 'shape', shape: 'circle', x: `if(${q1(k)} < ${S}*D, xo + ${q1(k)}, ${LX} + (${q1(k)} - ${S}*D)*${C1.toFixed(4)}) - 9`, y: `if(${q1(k)} < ${S}*D, ${TY}, ${TY} + (${q1(k)} - ${S}*D)*${S1.toFixed(4)}) - 9`, w: 18, fill: '#fff3b0', stroke: RED, strokeW: 4, z: 4 })),
    ...[0, 1, 2].map((k) => ({ id: `p2_${k}`, type: 'shape', shape: 'circle', x: `xo + ${S}*D*${q2(k)} - 9`, y: `${TY} + ${HO}*${q2(k)} - 9`, w: 18, fill: '#fff3b0', stroke: BLUE, strokeW: 4, z: 4 })),
    ...[0, 1, 2].map((k) => ({ id: `p3_${k}`, type: 'shape', shape: 'circle', x: `if(${q3(k)} < r3, xo + ${S}*D*${q3(k)}/r3, ${LX} + ${q3(k)} - r3) - 9`, y: `if(${q3(k)} < r3, ${TY} + (Y3 - ${TY})*${q3(k)}/r3, Y3) - 9`, w: 18, fill: '#fff3b0', stroke: GREEN, strokeW: 4, visible: ray3On, z: 4 })),
    // inside F: the rays traced back, as dotted lines, to the virtual image
    ...dotsOf('b1_', LX, TY, 'rgba(230,57,70,0.55)'),
    ...dotsOf('b2_', 'xo', TY, 'rgba(29,111,214,0.55)'),
    ...dotsOf('b3_', LX, 'Y3', 'rgba(42,157,75,0.55)'),
    // where the rays meet: the image of the tip of the flame
    { id: 'meetGlow', type: 'shape', shape: 'circle', x: 'xi - (26 + 6*sin(t*6))', y: 'yi - (26 + 6*sin(t*6))', w: '52 + 12*sin(t*6)', fill: 'rgba(255,190,40,0.55)', glow: true, visible: 'real || virt', hidden: true, z: 3 },
    { id: 'meetRing', type: 'shape', shape: 'circle', x: 'xi - 20', y: 'yi - 20', w: 40, stroke: PURPLE, strokeW: 4, opacity: '0.5 + 0.5*sin(t*6)', visible: 'real || virt', hidden: true, z: 5 },
    // the candle's flame flickers
    { id: 'flame', type: 'shape', shape: 'circle', x: 'xo - (20 + 3*sin(t*13) + 2*sin(t*7))', y: `${TY + 12} - (20 + 3*sin(t*13) + 2*sin(t*7))`, w: '40 + 6*sin(t*13) + 4*sin(t*7)', fill: 'rgba(255,160,30,0.55)', glow: true, z: 6 },
    // the printed candle and the printed image, cut out of the page; the image is as tall as the formula says
    { id: 'candle', type: 'sprite', asset: 'cut_candle', x: `xo - ${CW}`, y: AY - CH, w: 2 * CW, h: CH + 2, z: 8, anim: [{ prop: 'scale', from: 0.85, to: 1, dur: 0.6, ease: 'back' }] },
    { id: 'image', type: 'sprite', asset: 'cut_image', x: `xi + ${CW}*m`, y: `${AY} + 2*m`, w: `-${2 * CW}*m`, h: `-${CH + 2}*m`, visible: 'real', z: 7, anim: [{ prop: 'scale', from: 0.85, to: 1, dur: 0.6, ease: 'back' }] },
    { id: 'ghost', type: 'sprite', asset: 'cut_candle', x: `xi - ${CW}*m`, y: `${AY} - ${CH}*m`, w: `${2 * CW}*m`, h: `${CH + 2}*m`, opacity: '0.55 + 0.12*sin(t*3)', visible: 'virt', z: 7, anim: [{ prop: 'scale', from: 0.7, to: 1, dur: 0.8, ease: 'back' }] },
    // u and v, measured on the bench from O
    { id: 'uBand', type: 'shape', shape: 'line', points: [['xo', RAIL.y0 + 6], [LX, RAIL.y0 + 6]], stroke: '#ff7a00', strokeW: 9, opacity: 0.8, hidden: true, z: 2 },
    { id: 'vBand', type: 'shape', shape: 'line', points: [[LX, RAIL.y1 - 5], ['xi', RAIL.y1 - 5]], stroke: PURPLE, strokeW: 9, opacity: 0.8, visible: 'real || virt', hidden: true, z: 2 },
    { id: 'uLab', type: 'label', text: 'u = −{D:0} cm', x: `(xo + ${LX})/2`, y: RAIL.y0 + 2, size: 22, bg: '#ffe3c2', hidden: true, z: 12 },
    { id: 'vLab', type: 'label', text: 'v = {v:0} cm', x: `if(real, (xi + ${LX})/2, ${LX - 2 * S * F - 20})`, y: `if(real, ${RAIL.y0 + 2}, ${AY + 66})`, size: 22, bg: '#eadcf8', visible: 'real || virt', hidden: true, z: 12 },
    { id: 'candleLab', type: 'label', text: 'candle', x: 'xo', y: TY - 34, size: 22, bg: '#fff9c4', hidden: true, z: 12 },
    { id: 'imageLab', type: 'label', text: 'image', x: `if(real, if(xi < 800, xi - ${CW}*m + 44, xi + ${CW}*m - 44), xi - ${CW}*m - 44)`, y: `if(real, (yi + ${AY})/2, ${AY} - 30*m)`, size: 22, bg: '#eadcf8', visible: 'real || virt', hidden: true, z: 12 },
    // notes
    { id: 'sizeNote', type: 'label', text: 'Size m = {m:0.1}', x: NOTE.x, y: NOTE.y[0], size: 25, bg: '#e2f5e3', visible: 'real || virt', hidden: true, z: 12 },
    { id: 'realNote', type: 'label', text: 'Real and upside down', x: NOTE.x, y: NOTE.y[1], size: 25, bg: '#eadcf8', visible: 'real', hidden: true, z: 12 },
    { id: 'virtNote', type: 'label', text: 'Virtual and upright', x: NOTE.x, y: NOTE.y[1], size: 25, bg: '#ffe1e1', visible: 'virt', hidden: true, z: 12 },
    { id: 'farNote', type: 'label', text: 'The image is too far away to draw', x: RIGHT.x, y: RIGHT.y, size: 23, bg: '#fff9c4', visible: `!real && !virt && abs(D - ${F}) > 0.5`, hidden: true, z: 12 },
    { id: 'atFNote', type: 'label', text: 'At F the rays come out parallel', x: RIGHT.x, y: RIGHT.y, size: 23, bg: '#fff9c4', visible: `abs(D - ${F}) <= 0.5`, hidden: true, z: 12 },
    { id: 'formulaRing', type: 'shape', shape: 'rect', x: FX.x - 5, y: TB.y - 5, w: FX.w + 10, h: 6 * TB.row + 10, stroke: '#ff9f1c', strokeW: 6, opacity: '0.55 + 0.4*sin(t*4)', glow: true, hidden: true, z: 5 },
    { id: 'rowRing', type: 'shape', shape: 'rect', x: TB.x - 5, y: `${TB.y + 2} + ${TB.row}*if(D == 30, 1, if(D == 20, 2, if(D == 15, 3, if(D == 10, 4, 5))))`, w: TBW + 10, h: TB.row - 4, stroke: RED, strokeW: 5, fill: 'rgba(230,57,70,0.10)', visible: 'auto < 0.5 && (D == 30 || D == 20 || D == 15 || D == 10 || D == 5)', hidden: true, z: 6 },
    { id: 'tryNote', type: 'label', text: 'Drag the slider to move the candle', x: RIGHT.x, y: RIGHT.y + 50, size: 23, bg: '#fff9c4', hidden: true, z: 12 },
  ],
  steps: [
    { id: 's1', title: 'Three rays', narration: 'Light leaves the tip of the candle flame. The red ray runs parallel to the axis, then bends through F. The blue ray goes straight through the centre. The green ray goes through F, then runs parallel.', set: { d: D0, auto: 0 },
      show: ['ringF1', 'ringF2', 'candleLab'], hide: ['meetGlow', 'meetRing', 'uBand', 'vBand', 'uLab', 'vLab', 'imageLab', 'sizeNote', 'realNote', 'virtNote', 'farNote', 'atFNote', 'formulaRing', 'rowRing', 'tryNote'] },
    { id: 's2', title: 'Where the rays meet', narration: 'The three rays meet again on the other side of the lens. There the lens makes an image of the flame. With the candle at 2F, the image is at 2F too. It is upside down, and just as tall.',
      show: ['meetGlow', 'meetRing', 'imageLab', 'uBand', 'vBand', 'uLab', 'vLab', 'sizeNote', 'realNote', 'rowRing'], hide: ['ringF1', 'ringF2', 'candleLab'] },
    { id: 's3', title: 'Slide the candle', narration: 'Now the candle slides along the axis. Far from the lens, its image is small and near F. As the candle comes closer, the image moves away and grows.', set: { auto: 1 }, show: ['farNote'] },
    { id: 's4', title: 'The lens formula', narration: 'Check it with the lens formula. The candle is 30 centimetres away, so u is minus 30. Then v is plus 15: the image is 15 centimetres from the lens on the other side, and half as tall.', set: { auto: 0, d: 30 }, show: ['formulaRing'], hide: ['farNote'] },
    { id: 's5', title: 'Inside the focus', narration: 'Now the candle is inside F, 5 centimetres from the lens. The rays spread out and never meet. Traced back, they seem to come from an upright image, twice as tall. It is a virtual image.', set: { d: 5 }, show: ['virtNote'], hide: ['formulaRing'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to move the candle. Find where the image is just as tall as the candle, and where there is no image at all.', set: { d: 15 }, show: ['tryNote', 'farNote', 'atFNote'] },
  ],
  interactions: [{ type: 'slider', var: 'd', label: 'Candle to lens' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
