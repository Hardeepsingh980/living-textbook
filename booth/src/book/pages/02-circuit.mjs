// Page: a simple circuit and Ohm's law. Charge runs round the printed wires, the slider adds cells to the printed
// battery holder, and the current (I = V / R), the ammeter's needle, the glow of the bulb and the dot on the printed
// graph all follow. One step opens the switch and everything stops.
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'circuit';
const INK = SUBJECTS.physics.ink, WASH = SUBJECTS.physics.wash;
// the loop of wire
const X0 = 150, X1 = 830, Y0 = 510, Y1 = 850, W = X1 - X0, H = Y1 - Y0, PER = 2 * (W + H);
const SWA = 230, SWB = 350;                               // the two posts of the switch, on the top wire
const B = { x: 590, y: 428, r: 46, h0: 556, h1: 624 };    // the bulb's glass, and its holder on the top wire
const AM = { x: X1, y: 680, R: 92, face: 84, px: X1, py: 722, len: 54 }; // the ammeter and the pivot of its needle
const CELL = { x: 258, pitch: 120, w: 104, h: 56 };       // four places for cells on the bottom wire
const VOLT = 1.5, OHM = 3;                                // one cell, the bulb
const needle = (amps) => ((150 - 40 * amps) * Math.PI) / 180; // 0 A at 150 degrees, 3 A at 30 degrees
const T = { x: 70, y: 944, c0: 210, c: 60, row: 44 };     // the table
const G = { x: 625, y: 1100, sx: 45, sy: 70 };            // the graph: origin, page units per volt and per ampere
const f1 = (v) => Number(v.toFixed(1));
const polar = (cx, cy, r, a) => [f1(cx + r * Math.cos(a)), f1(cy - r * Math.sin(a))];

const cellSvg = (x) => `<rect x="${x - 9}" y="${Y1 - 11}" width="10" height="22" fill="#9a9a9a" stroke="#333" stroke-width="1.5"/>
<rect x="${x}" y="${Y1 - CELL.h / 2}" width="${CELL.w}" height="${CELL.h}" rx="5" fill="#2f6fb7" stroke="#333" stroke-width="2"/>
<path d="M${x + 5} ${Y1 - CELL.h / 2} H${x + 24} V${Y1 + CELL.h / 2} H${x + 5} a5 5 0 0 1 -5 -5 V${Y1 - CELL.h / 2 + 5} a5 5 0 0 1 5 -5 z" fill="#e0a526" stroke="#333" stroke-width="2"/>
${tag(x + 12, Y1 + 7, '+', 'text-anchor="middle" font-weight="700" font-size="21"')}${tag(x + 60, Y1 + 7, '1.5 V', 'text-anchor="middle" font-weight="700" font-size="19" fill="#fff"')}${tag(x + 94, Y1 + 6, '−', 'text-anchor="middle" font-weight="700" font-size="21" fill="#fff"')}`;

const ticks = Array.from({ length: 7 }, (_, i) => { const a = needle(i * 0.5), big = i % 2 === 0; const [x1, y1] = polar(AM.px, AM.py, big ? 58 : 62, a), [x2, y2] = polar(AM.px, AM.py, 68, a); const [tx, ty] = polar(AM.px, AM.py, 79, a);
  return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#222" stroke-width="${big ? 2.6 : 1.5}"/>${big ? tag(tx, ty + 6, String(i / 2), 'text-anchor="middle" font-size="16" font-weight="700"') : ''}`; }).join('');
const arcA = polar(AM.px, AM.py, 68, needle(0)), arcB = polar(AM.px, AM.py, 68, needle(3)), tip = polar(AM.px, AM.py, AM.len, needle(VOLT / OHM));

const figure = `
<g fill="none" stroke="#333" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">
<path d="M${SWA} ${Y0} H${X0} V${Y1} H${CELL.x - 9}"/><path d="M${SWB} ${Y0} H${B.h0}"/><path d="M${B.h1} ${Y0} H${X1} V${AM.y - AM.R}"/><path d="M${X1} ${AM.y + AM.R} V${Y1} H${CELL.x + CELL.w}"/></g>
<g fill="${INK}"><path d="M${X0} 672 l-11 20 h22 z"/><path d="M724 ${Y0} l-20 -11 v22 z"/><path d="M768 ${Y1} l20 -11 v22 z"/></g>
${tag(96, 690, 'I', 'font-style="italic" font-weight="700" font-size="24" fill="' + INK + '" font-family="Noto Serif"')}
<!-- the switch, closed -->
<rect x="${SWA - 18}" y="${Y0 + 9}" width="${SWB - SWA + 36}" height="12" rx="3" fill="#d9c7a3" stroke="#333" stroke-width="1.8"/>
<path d="M${SWA} ${Y0} H${SWB}" stroke="#b5651d" stroke-width="9" stroke-linecap="round"/>
<rect x="296" y="${Y0 - 16}" width="30" height="12" rx="4" fill="#222"/>
<circle cx="${SWA}" cy="${Y0}" r="9" fill="#d4a23a" stroke="#333" stroke-width="2"/><circle cx="${SWB}" cy="${Y0}" r="9" fill="#d4a23a" stroke="#333" stroke-width="2"/>
${tag((SWA + SWB) / 2, Y0 + 46, 'switch', 'text-anchor="middle"')}
<!-- the bulb -->
<circle cx="${B.x}" cy="${B.y}" r="${B.r}" fill="#fffbe2" stroke="#333" stroke-width="2.2"/>
<path d="M${B.x - 21} ${B.y + 40} L${B.x - 16} ${Y0 - 24} H${B.x + 16} L${B.x + 21} ${B.y + 40}" fill="#fffbe2" stroke="#333" stroke-width="2.2"/>
<path d="M${B.x - 8} ${Y0 - 24} L${B.x - 15} ${B.y + 2} l5 -8 l5 8 l5 -8 l5 8 l5 -8 l5 8 L${B.x + 8} ${Y0 - 24}" fill="none" stroke="#7a4b12" stroke-width="2"/>
<rect x="${B.x - 17}" y="${Y0 - 24}" width="34" height="20" fill="#b9bcc2" stroke="#333" stroke-width="2"/>
<path d="M${B.x - 17} ${Y0 - 17} h34 M${B.x - 17} ${Y0 - 11} h34" stroke="#333" stroke-width="1.4"/>
<rect x="${B.h0}" y="${Y0 - 5}" width="${B.h1 - B.h0}" height="18" rx="3" fill="#4a4f57" stroke="#222" stroke-width="2"/>
${tag(B.x, Y0 + 40, 'bulb: R = 3 Ω', 'text-anchor="middle"')}
<!-- the ammeter -->
<circle cx="${AM.x}" cy="${AM.y}" r="${AM.R}" fill="#3a3f47" stroke="#222" stroke-width="2"/>
<circle cx="${AM.x}" cy="${AM.y}" r="${AM.face}" fill="#fffef6" stroke="#222" stroke-width="1.5"/>
<path d="M${arcA[0]} ${arcA[1]} A68 68 0 0 1 ${arcB[0]} ${arcB[1]}" fill="none" stroke="#222" stroke-width="1.6"/>${ticks}
<path d="M${AM.px} ${AM.py} L${tip[0]} ${tip[1]}" stroke="#c1121f" stroke-width="3" stroke-linecap="round"/>
<circle cx="${AM.px}" cy="${AM.py}" r="7" fill="#222"/>
${tag(AM.x, AM.py + 36, 'A', 'text-anchor="middle" font-weight="700" font-size="24"')}
${tag(AM.x + 12, 800, 'ammeter', '')}
<!-- the battery: one cell, and places for three more -->
${[1, 2, 3].map((i) => `<rect x="${CELL.x + i * CELL.pitch}" y="${Y1 - CELL.h / 2}" width="${CELL.w}" height="${CELL.h}" rx="5" fill="none" stroke="#7d8793" stroke-width="2" stroke-dasharray="7 6"/>`).join('')}
${cellSvg(CELL.x)}
${tag(490, 914, 'battery: 1 to 4 cells in a row, 1.5 V each', 'text-anchor="middle"')}
<!-- the law -->
<rect x="232" y="712" width="456" height="88" fill="${WASH}" stroke="${INK}" stroke-width="1.5"/>
${tag(252, 748, 'OHM’S LAW', 'font-weight="700" font-size="17" letter-spacing="1.5" fill="' + INK + '"')}
${tag(252, 778, 'current = voltage ÷ resistance', 'font-size="18"')}
${text(598, 772, '<tspan font-style="italic">I</tspan> = <tspan font-style="italic">V</tspan> ÷ <tspan font-style="italic">R</tspan>', 34, 'text-anchor="middle" font-weight="700"')}
<!-- the table -->
<rect x="${T.x}" y="${T.y}" width="${T.c0 + 4 * T.c}" height="${3 * T.row}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>
<rect x="${T.x}" y="${T.y}" width="${T.c0}" height="${3 * T.row}" fill="${WASH}" stroke="${INK}" stroke-width="1.5"/>
<path d="M${T.x} ${T.y + T.row} h${T.c0 + 4 * T.c} M${T.x} ${T.y + 2 * T.row} h${T.c0 + 4 * T.c} ${[1, 2, 3].map((i) => `M${T.x + T.c0 + i * T.c} ${T.y} v${3 * T.row}`).join(' ')}" stroke="${INK}" stroke-width="1.2"/>
${['Number of cells', 'Voltage V (volts)', 'Current I (amperes)'].map((s, r) => tag(T.x + 12, T.y + 29 + r * T.row, s, 'font-weight="700" font-size="18"')).join('')}
${[1, 2, 3, 4].map((n, i) => [String(n), (n * VOLT).toFixed(1), ((n * VOLT) / OHM).toFixed(1)].map((s, r) => tag(T.x + T.c0 + (i + 0.5) * T.c, T.y + 29 + r * T.row, s, 'text-anchor="middle" font-size="19"')).join('')).join('')}
${tag(T.x, T.y + 3 * T.row + 32, 'In every column R = 3 Ω, so I = V ÷ 3.', 'font-size="18"')}
<!-- the graph -->
<g stroke="#c9d3d0" stroke-width="1">${[1, 2, 3, 4].map((i) => `<path d="M${G.x + i * VOLT * G.sx} ${G.y} V${G.y - 2 * G.sy - 8} M${G.x} ${G.y - i * 0.5 * G.sy} H${G.x + 6 * G.sx + 14}"/>`).join('')}</g>
<path d="M${G.x} ${G.y - 2 * G.sy - 22} V${G.y} H${G.x + 6 * G.sx + 28}" fill="none" stroke="#222" stroke-width="2"/>
<path d="M${G.x} ${G.y} L${G.x + 6 * G.sx} ${G.y - 2 * G.sy}" stroke="${INK}" stroke-width="2.5"/>
${[1, 2, 3, 4].map((i) => `<circle cx="${G.x + i * VOLT * G.sx}" cy="${G.y - i * 0.5 * G.sy}" r="5" fill="${INK}"/>${tag(G.x + i * VOLT * G.sx, G.y + 20, (i * VOLT).toFixed(1), 'text-anchor="middle" font-size="15"')}${tag(G.x - 8, G.y - i * 0.5 * G.sy + 5, (i * 0.5).toFixed(1), 'text-anchor="end" font-size="15"')}`).join('')}
${tag(G.x - 8, G.y + 20, '0', 'text-anchor="end" font-size="15"')}
${tag(G.x + 3 * G.sx, G.y + 42, 'voltage V (volts)', 'text-anchor="middle" font-size="16"')}
${tag(0, 0, 'current I (amperes)', `text-anchor="middle" font-size="16" transform="translate(${G.x - 46} ${G.y - G.sy}) rotate(-90)"`)}
`;

export const head = {
  n: 2, subject: 'physics', chapter: 'Electricity', title: 'A circuit and Ohm’s law',
  intro: 'A <b>cell</b> pushes electric charge round a closed loop of wire. The flow of charge is the <b>current</b>, <i>I</i>. An <b>ammeter</b> measures it in amperes (A). Each cell here gives 1.5 volts (V). The bulb resists the flow: its <b>resistance</b>, <i>R</i>, is 3 ohms (Ω). More cells push harder, so the current is larger.',
  caption: 'A cell, a switch, a bulb and an ammeter in one loop. Arrows show the current.', captionY: 1174,
  think: 'With 4 cells the voltage is 6 V. What does the ammeter read? What would it read if the bulb had a resistance of 6 Ω?', thinkY: 1196, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const N = 16, GAP = PER / N;
const D = (i) => `mod(ph + ${f1(76 + i * GAP)}, ${PER})`;   // how far round the loop charge i is, clockwise from the top left corner
const dotX = (i) => `${X0} + clamp(${D(i)}, 0, ${W}) - clamp(${D(i)} - ${W + H}, 0, ${W})`;
const dotY = (i) => `${Y0} + clamp(${D(i)} - ${W}, 0, ${H}) - clamp(${D(i)} - ${2 * W + H}, 0, ${H})`;
// a charge is not drawn while it is inside the bulb's holder, the ammeter or the cells, or in the gap of the open switch
const dotSeen = (i) => `!(abs(${D(i)} - ${(B.h0 + B.h1) / 2 - X0}) < 40 || abs(${D(i)} - ${W + AM.y - Y0}) < ${AM.R + 5} || (${D(i)} > ${W + H + X1 - (CELL.x - 16 + CELL.w)} - ${CELL.pitch}*cells && ${D(i)} < ${W + H + X1 - CELL.x + 16}) || (open && abs(${D(i)} - ${(SWA + SWB) / 2 - X0}) < 50))`;
const ray = (i) => `${f1((i * Math.PI) / 4)} + 0.3*t`;
const gx = `${G.x} + ${G.sx}*V*(1 - open)`, gy = `${G.y} - ${G.sy}*I`;
const openTip = [SWA + 120 * Math.cos(0.56), Y0 - 120 * Math.sin(0.56)].map(f1);
const fan = [[AM.px, AM.py], ...Array.from({ length: 15 }, (_, k) => polar(AM.px, AM.py, 56.5, ((157 - k * (134 / 14)) * Math.PI) / 180))];
const cellX = (i) => CELL.x + i * CELL.pitch;
const RED = '#e63946';

export const scene = {
  kind: 'simulation', title: 'A circuit and Ohm’s law', lang: 'en',
  vars: [
    { id: 'cells', label: 'Number of cells', min: 1, max: 4, init: 1, step: 1 },
    { id: 'open', label: 'Switch open', min: 0, max: 1, init: 0, step: 1 },
  ],
  derived: [
    { id: 'V', expr: `${VOLT}*cells`, label: 'Voltage of the battery', unit: 'V' },
    { id: 'I', expr: `(1 - open)*V/${OHM}`, label: 'Current', unit: 'A' },
    { id: 'ph', expr: '110*t*I' },
    { id: 'na', expr: 'rad(150 - 40*I + (I > 0)*0.9*sin(t*8))' },
  ],
  assets: [],
  elements: [
    // the bulb: more current, more light
    { id: 'glow', type: 'shape', shape: 'circle', x: `${B.x} - (44 + 30*I + 5*sin(t*2.4))`, y: `${B.y} - (44 + 30*I + 5*sin(t*2.4))`, w: '2*(44 + 30*I + 5*sin(t*2.4))', fill: 'rgba(255,196,40,0.42)', glow: true, visible: 'I > 0', z: -3 },
    { id: 'glowHot', type: 'shape', shape: 'circle', x: `${B.x} - (30 + 13*I + 3*sin(t*3.3 + 1))`, y: `${B.y} - (30 + 13*I + 3*sin(t*3.3 + 1))`, w: '2*(30 + 13*I + 3*sin(t*3.3 + 1))', fill: 'rgba(255,236,130,0.55)', glow: true, visible: 'I > 0', z: -2 },
    { id: 'filament', type: 'shape', shape: 'ellipse', x: B.x - 18, y: B.y - 10, w: 36, h: 16, fill: 'rgba(255,255,255,0.9)', glow: true, opacity: 'min(1, 0.35 + 0.35*I)', visible: 'I > 0', z: -1 },
    ...Array.from({ length: 8 }, (_, i) => ({ id: `ray${i}`, type: 'shape', shape: 'line', points: [[`${B.x} + 60*cos(${ray(i)})`, `${B.y} + 60*sin(${ray(i)})`], [`${B.x} + (68 + 26*I + 5*sin(5*t + ${i}))*cos(${ray(i)})`, `${B.y} + (68 + 26*I + 5*sin(5*t + ${i}))*sin(${ray(i)})`]], stroke: '#ffb703', strokeW: 5, visible: `I > 0 && sin(${ray(i)}) < 0.45`, z: -1 })),
    // the loop lights up, and arrows show which way the current goes
    { id: 'trace', type: 'path', points: [[X0, Y0], [X1, Y0], [X1, Y1], [X0, Y1]], closed: true, stroke: '#ff9f1c', strokeW: 10, opacity: '0.34 + 0.14*sin(t*3)', hidden: true, z: 0 },
    { id: 'arrL', type: 'shape', shape: 'arrow', points: [[122, '790 - 30*mod(t, 1)'], [122, '640 - 30*mod(t, 1)']], stroke: RED, strokeW: 6, opacity: '0.95 - 0.5*mod(t, 1)', hidden: true, z: 6 },
    { id: 'arrT', type: 'shape', shape: 'arrow', points: [['680 + 30*mod(t, 1)', 478], ['780 + 30*mod(t, 1)', 478]], stroke: RED, strokeW: 6, opacity: '0.95 - 0.5*mod(t, 1)', hidden: true, z: 6 },
    { id: 'arrB', type: 'shape', shape: 'arrow', points: [['826 - 30*mod(t, 1)', 890], ['756 - 30*mod(t, 1)', 890]], stroke: RED, strokeW: 6, opacity: '0.95 - 0.5*mod(t, 1)', hidden: true, z: 6 },
    // the cells that the slider adds to the printed holder
    // (polygons, not rects: the renderer shades a filled rect, and then its outline lands on the shading)
    ...[1, 2, 3].flatMap((i) => { const x = cellX(i), y0 = Y1 - CELL.h / 2, y1 = Y1 + CELL.h / 2, on = `cells >= ${i + 1}`; return [
      { id: `nub${i}`, type: 'shape', shape: 'polygon', points: [[x - 10, Y1 - 11], [x, Y1 - 11], [x, Y1 + 11], [x - 10, Y1 + 11]], fill: '#9a9a9a', stroke: '#333333', strokeW: 3, visible: on, z: 2 },
      { id: `cell${i}`, type: 'shape', shape: 'polygon', points: [[x, y0], [x + CELL.w, y0], [x + CELL.w, y1], [x, y1]], fill: '#2f6fb7', stroke: '#333333', strokeW: 3, visible: on, z: 3 },
      { id: `cap${i}`, type: 'shape', shape: 'polygon', points: [[x, y0], [x + 24, y0], [x + 24, y1], [x, y1]], fill: '#e0a526', stroke: '#333333', strokeW: 3, visible: on, z: 4 },
      { id: `shine${i}`, type: 'shape', shape: 'polygon', points: [[x + 30, y0 + 8], [x + CELL.w - 8, y0 + 8], [x + CELL.w - 8, y0 + 16], [x + 30, y0 + 16]], fill: 'rgba(255,255,255,0.32)', opacity: `0.7 + 0.3*sin(t*3 + ${i})`, visible: on, z: 4 },
    ]; }),
    // the charge: sixteen beads on the printed wire, as fast as the current is large
    ...Array.from({ length: N }, (_, i) => ({ id: `q${i}`, type: 'shape', shape: 'circle', x: `${dotX(i)} - 12`, y: `${dotY(i)} - 12`, w: 24, fill: '#ff7a00', stroke: '#ffffff', strokeW: 3, visible: dotSeen(i), z: 5 })),
    // the ammeter: a clean dial over the printed needle, and a needle that follows I
    { id: 'dial', type: 'shape', shape: 'polygon', points: fan, fill: '#fffef6', visible: 'cells != 1 || open', z: 6 },
    { id: 'needle', type: 'shape', shape: 'line', points: [[AM.px, AM.py], [`${AM.px} + ${AM.len}*cos(na)`, `${AM.py} - ${AM.len}*sin(na)`]], stroke: '#d00000', strokeW: 5, z: 7 },
    { id: 'hub', type: 'shape', shape: 'circle', x: AM.px - 8, y: AM.py - 8, w: 16, fill: '#222222', z: 8 },
    { id: 'meterGlow', type: 'shape', shape: 'circle', x: AM.x - AM.R - 8, y: AM.y - AM.R - 8, w: 2 * AM.R + 16, stroke: '#ffb703', strokeW: 6, opacity: '0.5 + 0.4*sin(t*4)', glow: true, hidden: true, z: 5 },
    // the switch, open
    { id: 'armCover', type: 'shape', shape: 'polygon', points: [[SWA + 11, Y0 - 20], [SWB - 10, Y0 - 20], [SWB - 10, Y0 + 8], [SWA + 11, Y0 + 8]], fill: '#ffffff', visible: 'open', z: 6 },
    { id: 'arm', type: 'shape', shape: 'line', points: [[SWA, Y0], openTip], stroke: '#b5651d', strokeW: 9, visible: 'open', z: 7 },
    { id: 'armKnob', type: 'shape', shape: 'circle', x: openTip[0] - 30, y: openTip[1] - 2, w: 22, fill: '#222222', visible: 'open', z: 8 },
    { id: 'gapRing', type: 'shape', shape: 'circle', x: `${SWB} - (26 + 6*sin(t*6))`, y: `${Y0 - 22} - (26 + 6*sin(t*6))`, w: '2*(26 + 6*sin(t*6))', stroke: RED, strokeW: 5, opacity: '0.6 + 0.4*sin(t*6)', visible: 'open', z: 8 },
    { id: 'spark', type: 'particles', preset: 'sparkle', region: [SWB - 34, Y0 - 50, SWB + 30, Y0 + 6], rate: 'open*9', color: '#ffb703', z: 9 },
    // the printed law lights up; the table and the graph follow the slider
    { id: 'lawRing', type: 'shape', shape: 'rect', x: 228, y: 708, w: 464, h: 96, stroke: '#ff9f1c', strokeW: 6, opacity: '0.55 + 0.4*sin(t*4)', glow: true, hidden: true, z: 5 },
    { id: 'ring', type: 'shape', shape: 'rect', x: `${T.x + T.c0} + ${T.c}*(cells - 1) + 2`, y: T.y - 5, w: T.c - 4, h: 3 * T.row + 10, stroke: RED, strokeW: 5, fill: 'rgba(230,57,70,0.10)', hidden: true, z: 6 },
    { id: 'gline', type: 'path', points: [[G.x, G.y], [G.x + 6 * G.sx, G.y - 2 * G.sy]], stroke: '#ff9f1c', strokeW: 7, opacity: '0.45 + 0.15*sin(t*3)', hidden: true, z: 5 },
    { id: 'gdown', type: 'shape', shape: 'line', points: [[gx, gy], [gx, G.y]], stroke: RED, strokeW: 3, opacity: 0.6, hidden: true, z: 6 },
    { id: 'gleft', type: 'shape', shape: 'line', points: [[G.x, gy], [gx, gy]], stroke: RED, strokeW: 3, opacity: 0.6, hidden: true, z: 6 },
    { id: 'ghalo', type: 'shape', shape: 'circle', x: `${gx} - (20 + 5*sin(t*5))`, y: `${gy} - (20 + 5*sin(t*5))`, w: '2*(20 + 5*sin(t*5))', fill: 'rgba(230,57,70,0.35)', glow: true, hidden: true, z: 6 },
    { id: 'gdot', type: 'shape', shape: 'circle', x: `${gx} - 11`, y: `${gy} - 11`, w: 22, fill: RED, hidden: true, z: 7 },
    // notes
    { id: 'reads', type: 'label', text: '{I:0.1} A', x: 666, y: 664, size: 28, bg: '#fff9c4', z: 12 },
    { id: 'dirNote', type: 'label', text: 'Current: from + round to −', x: 396, y: 622, size: 27, bg: '#ffe1e1', hidden: true, z: 12, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.5 }] },
    { id: 'vCard', type: 'label', text: 'Cells: {cells:0}    V = {V:0.1} V', x: 420, y: 606, size: 27, bg: '#dbe7f7', hidden: true, z: 12 },
    { id: 'iCard', type: 'label', text: 'I = V ÷ R = {I:0.1} A', x: 420, y: 668, size: 27, bg: '#e2f5e3', hidden: true, z: 12 },
    { id: 'openNote', type: 'label', text: 'Switch open: no current', x: 400, y: 622, size: 28, bg: '#ffe1e1', hidden: true, z: 12, anim: [{ prop: 'scale', from: 0.6, to: 1, dur: 0.5, ease: 'back' }] },
    { id: 'tryNote', type: 'label', text: 'Drag the slider: 1 to 4 cells', x: 420, y: 606, size: 27, bg: '#fff9c4', hidden: true, z: 12 },
  ],
  steps: [
    { id: 's1', title: 'A closed circuit', narration: 'This is a simple electric circuit. One cell pushes charge round the closed loop of wire. The charge goes through the switch, the bulb and the ammeter. Watch it move.', set: { cells: 1, open: 0 }, hide: ['trace', 'arrL', 'arrT', 'arrB', 'dirNote', 'vCard', 'iCard', 'openNote', 'tryNote', 'ring', 'gline', 'gdown', 'gleft', 'ghalo', 'gdot', 'meterGlow', 'lawRing'] },
    { id: 's2', title: 'Which way the current goes', narration: 'The flow of charge is called the current. We draw it from the plus end of the battery, round the loop, and back to the minus end.', show: ['trace', 'arrL', 'arrT', 'arrB', 'dirNote'] },
    { id: 's3', title: 'Ohm\'s law', narration: 'Ohm\'s law tells us how large the current is. Divide the voltage by the resistance. One cell gives 1.5 volts and the bulb has 3 ohms, so the ammeter reads 0.5 amperes.', show: ['vCard', 'iCard', 'ring', 'gline', 'gdown', 'gleft', 'ghalo', 'gdot', 'meterGlow', 'lawRing'], hide: ['dirNote', 'trace'] },
    { id: 's4', title: 'Four cells', narration: 'Now the battery has four cells. The voltage is 6 volts, so the current is 2 amperes. The charge moves faster, the needle swings over, and the bulb is much brighter.', set: { cells: 4 }, hide: ['arrL', 'arrT', 'arrB', 'lawRing'] },
    { id: 's5', title: 'Open the switch', narration: 'Now the switch is open. The loop has a gap, and charge cannot cross it. The current stops, the needle falls to zero, and the bulb goes dark.', set: { open: 1 }, show: ['openNote'], hide: ['vCard', 'iCard', 'meterGlow', 'ring'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to change the number of cells. Watch the needle, the bulb, and the dot on the graph.', set: { open: 0, cells: 2 }, show: ['tryNote', 'iCard', 'ring'], hide: ['openNote'] },
  ],
  interactions: [{ type: 'slider', var: 'cells', label: 'Number of cells' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s3', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
