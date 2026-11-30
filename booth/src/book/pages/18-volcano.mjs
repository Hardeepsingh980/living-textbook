// Page: inside a volcano. A cut-away cone of lava and ash layers over a magma chamber. The lesson makes the printed
// chamber glow, sends magma up the printed vents as fire, bursts it out of the crater with ash and gas, runs lava down
// the printed lava channels, throws the printed rocks out on curved paths, and lights the layers of the cone one by
// one. A slider sets the gas pressure in the chamber (the printed gauge, 1 to 5), and that sets how strong it all is.
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'volcano';
const INK = SUBJECTS.life.ink, WASH = SUBJECTS.life.wash;
const CX = 500;                     // the axis of the volcano
const GY = 880;                     // the ground
const RIM = 55, CF = 548, VW = 13;  // half the width of the crater at its rim (y 520); the crater floor; half the vent
const TOP = 520;                    // the rim of the crater
const BASE = 170;                   // the left foot of the cone (the right foot is 1000 - BASE)
const K = (GY - TOP) / (CX - RIM - BASE); // the steepness of the slopes
const BW = 36;                      // each layer, measured along the ground
const NB = 6;                       // layers of lava and ash
const CH = { x: CX, y: 1050, rx: 190, ry: 55 }; // the magma chamber
const SKY = '#e8f3fb';
const G = { x: 764, w: 18, y1: 604, y5: 414 };  // the pressure gauge: level 1 at y1, level 5 at y5
const gY = (p) => G.y1 - ((p - 1) * (G.y1 - G.y5)) / 4;
const f1 = (v) => Number(v.toFixed(1));
const LAVA = '#6e3326', ASH = '#a59f94', CORE = '#57463a';

// surface of the cone at x (above the ground)
const surf = (x) => TOP + Math.max(0, Math.abs(x - CX) - RIM) * K;
// a layer boundary on the left: the line parallel to the left slope through (BASE + i*BW, GY). Where it meets the inner
// edge of the cone (the crater wall, then the wall of the vent)
const EDGE = [[CX - RIM, TOP], [CX - VW, CF], [CX - VW, GY]];
function hit(i) {
  const bx = BASE + i * BW; // y = GY - (x - bx)*K
  for (let s = 0; s < 2; s++) {
    const [ax, ay] = EDGE[s], [cx, cy] = EDGE[s + 1];
    // point on segment: (ax + u*(cx-ax), ay + u*(cy-ay))
    const dx = cx - ax, dy = cy - ay;
    const u = (GY - ay - (ax - bx) * K) / (dy + dx * K);
    if (u >= -1e-6 && u <= 1 + 1e-6) return { x: ax + u * dx, y: ay + u * dy, s };
  }
  return null;
}
function band(i) { // left band between boundaries i and i+1, as a polygon
  const a = hit(i), b = hit(i + 1);
  const pts = [[BASE + i * BW, GY], [a.x, a.y]];
  if (a.s === 0 && b.s === 1) pts.push(EDGE[1]);
  pts.push([b.x, b.y], [BASE + (i + 1) * BW, GY]);
  return pts;
}
const mirror = (pts) => pts.map(([x, y]) => [1000 - x, y]);
const poly = (pts, fill, more = '') => `<polygon points="${pts.map((p) => p.map(f1).join(',')).join(' ')}" fill="${fill}" ${more}/>`;
const coreL = (() => { const a = hit(NB); return [[BASE + NB * BW, GY], [a.x, a.y], [CX - VW, GY]]; })();

// the vents and the lava channels, shared by the print and the lesson
const VENT = [[CX, CH.y - CH.ry + 8], [CX, 900], [CX, 760], [CX, 640], [CX, CF + 4]];
const SIDE = [[CX + VW, 800], [560, 792], [610, 772], [652, 748], [684, 728], [700, surf(700) - 4]];
const LAVA_L = Array.from({ length: 9 }, (_, i) => { const x = CX - RIM - 4 - i * 28; return [f1(x), f1(surf(x) - 3)]; });
const LAVA_R = Array.from({ length: 5 }, (_, i) => { const x = 714 + i * 19; return [f1(x), f1(surf(x) - 3)]; });
// the printed rocks (volcanic bombs) in the sky; the lesson throws them
const BOMBS = [[420, 452, 0], [604, 438, 1], [660, 500, 2]];
const bomb = (x, y, k) => { const r = [18, 15, 13][k]; const pts = Array.from({ length: 7 }, (_, j) => { const a = (j * 2 * Math.PI) / 7 + k, rr = r * (0.8 + 0.25 * ((j * 7 + k * 3) % 4) / 3); return `${f1(x + rr * Math.cos(a))},${f1(y + rr * 0.8 * Math.sin(a))}`; }).join(' ');
  return `<polygon points="${pts}" fill="#3b3330" stroke="#1d1715" stroke-width="1.4"/><path d="M${x - r * 0.5} ${y - 2} l${r * 0.4} ${r * 0.3} l${r * 0.4} ${-r * 0.4}" stroke="#ff8c1a" stroke-width="2" fill="none"/>`; };
const house = (x, w, h, roof) => `<rect x="${x}" y="${GY - h}" width="${w}" height="${h}" fill="#f4ead2" stroke="#5a4636" stroke-width="1.4"/><polygon points="${x - 4},${GY - h} ${x + w / 2},${GY - h - w * 0.55} ${x + w + 4},${GY - h}" fill="${roof}" stroke="#5a4636" stroke-width="1.4"/><rect x="${x + w / 2 - 4}" y="${GY - 12}" width="8" height="12" fill="#7a5a3a"/>`;
const tree = (x, h) => `<rect x="${x - 2.5}" y="${GY - 12}" width="5" height="12" fill="#6b4a2b"/><polygon points="${x - h * 0.32},${GY - 10} ${x},${GY - h} ${x + h * 0.32},${GY - 10}" fill="#3f8f3a" stroke="#24602a" stroke-width="1.2"/>`;
const leader = (x0, y0, x1, y1) => `<path d="M${x0} ${y0} L${x1} ${y1}" stroke="#333" stroke-width="1.2"/><circle cx="${x1}" cy="${y1}" r="3" fill="#333"/>`;

const figure = `
<!-- the sky and the ground beneath, cut open -->
<rect x="70" y="338" width="860" height="${GY - 338}" fill="${SKY}"/>
<rect x="70" y="${GY}" width="860" height="${1112 - GY}" fill="#dcc196"/>
<path d="M70 952 C250 940 380 962 500 950 S780 938 930 954 V1112 H70 Z" fill="#cfae7e"/>
<path d="M70 1030 C220 1018 360 1040 500 1026 S800 1016 930 1032 V1112 H70 Z" fill="#c09a68"/>
<path d="${[[120, 915], [260, 990], [780, 905], [860, 1000], [210, 1080], [820, 1078], [380, 925], [640, 1088]].map(([x, y]) => `M${x} ${y} q8 -5 16 0 q-4 5 -16 0`).join(' ')}" fill="#a88a5e"/>
<rect x="70" y="${GY - 3}" width="860" height="6" fill="#7fb35a"/>
<!-- the magma chamber -->
<ellipse cx="${CH.x}" cy="${CH.y}" rx="${CH.rx}" ry="${CH.ry}" fill="#d9480f" stroke="#7a2306" stroke-width="2"/>
<ellipse cx="${CH.x}" cy="${CH.y + 6}" rx="${CH.rx * 0.72}" ry="${CH.ry * 0.58}" fill="#f76707"/>
<ellipse cx="${CH.x - 20}" cy="${CH.y + 4}" rx="${CH.rx * 0.38}" ry="${CH.ry * 0.3}" fill="#ffa94d"/>
<!-- the cone: layers of lava and ash, the oldest rock inside -->
<g stroke="#3a2a20" stroke-width="1" stroke-linejoin="round">
${Array.from({ length: NB }, (_, i) => poly(band(i), i % 2 ? ASH : LAVA)).join('')}
${Array.from({ length: NB }, (_, i) => poly(mirror(band(i)), i % 2 ? ASH : LAVA)).join('')}
${poly(coreL, CORE)}${poly(mirror(coreL), CORE)}
</g>
<path d="M${BASE} ${GY} L${CX - RIM} ${TOP} L${CX - VW} ${CF} M${CX + VW} ${CF} L${CX + RIM} ${TOP} L${1000 - BASE} ${GY}" fill="none" stroke="#2a1d16" stroke-width="2.4"/>
<!-- the main vent, from the chamber to the crater -->
<rect x="${CX - VW}" y="${CF}" width="${2 * VW}" height="${CH.y - CH.ry + 10 - CF}" fill="#e8590c" stroke="#7a2306" stroke-width="2"/>
<rect x="${CX - 4}" y="${CF + 6}" width="8" height="${CH.y - CH.ry - CF}" fill="#ffa94d"/>
<!-- the side vent and its small cone -->
<path d="M${SIDE.map((p) => p.map(f1).join(' ')).join(' L')}" fill="none" stroke="#7a2306" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M${SIDE.map((p) => p.map(f1).join(' ')).join(' L')}" fill="none" stroke="#e8590c" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M684 ${f1(surf(684))} Q700 ${f1(surf(700) - 16)} 716 ${f1(surf(716))}" fill="${LAVA}" stroke="#2a1d16" stroke-width="2"/>
<!-- lava channels on the slopes -->
<path d="M${LAVA_L.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="#c2410c" stroke-width="9" stroke-linecap="round"/>
<path d="M${LAVA_L.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="#fd7e14" stroke-width="4" stroke-linecap="round"/>
<path d="M${LAVA_R.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="#c2410c" stroke-width="9" stroke-linecap="round"/>
<path d="M${LAVA_R.map((p) => p.join(' ')).join(' L')}" fill="none" stroke="#fd7e14" stroke-width="4" stroke-linecap="round"/>
<!-- a glow in the crater -->
<path d="M${CX - RIM + 8} ${TOP + 4} Q${CX} ${CF + 10} ${CX + RIM - 8} ${TOP + 4}" fill="none" stroke="#fd7e14" stroke-width="3"/>
<!-- rocks thrown out (volcanic bombs); nothing touches them -->
${BOMBS.map(([x, y, k]) => bomb(x, y, k)).join('')}
<!-- the village and the trees -->
${house(78, 26, 20, '#b5483a')}${house(112, 30, 24, '#8a5a2b')}${house(150, 22, 18, '#b5483a')}
${tree(190, 34)}${tree(206, 26)}${[846, 868, 892, 914].map((x, i) => tree(x, [34, 42, 30, 38][i])).join('')}
<!-- the pressure gauge -->
${tag(G.x - 6, 372, 'GAS PRESSURE', 'font-weight="700" font-size="14" letter-spacing="1" fill="' + INK + '"')}
<rect x="${G.x}" y="${G.y5 - 10}" width="${G.w}" height="${G.y1 - G.y5 + 20}" rx="9" fill="#fff" stroke="#333" stroke-width="1.6"/>
${[1, 2, 3, 4, 5].map((p) => `<path d="M${G.x + G.w} ${f1(gY(p))} h8" stroke="#333" stroke-width="1.6"/>${tag(G.x + G.w + 14, f1(gY(p)) + 6, String(p), 'font-size="16" font-weight="700"')}`).join('')}
${[[5, 'explosive: ash'], [5, 'high in the sky', 17], [3, 'lava fountains,'], [3, 'rocks fly out', 17], [1, 'gentle: lava', -4], [1, 'flows out', 13]].map(([p, s, dy = 0]) => tag(G.x + G.w + 32, f1(gY(p)) + 6 + dy, s, 'font-size="14"')).join('')}
<!-- the key -->
<rect x="70" y="352" width="236" height="96" fill="#fff" stroke="#9aa3ad" stroke-width="1.2"/>
${[[LAVA, 'layer of lava'], [ASH, 'layer of ash'], ['#e8590c', 'magma: molten rock,'], [null, '700 to 1200 °C']].map(([c, s], i) => `${c ? `<rect x="82" y="${362 + i * 21}" width="22" height="14" fill="${c}" stroke="#333" stroke-width="1"/>` : ''}${tag(114, 374 + i * 21, s, 'font-size="15"')}`).join('')}
<!-- labels -->
${tag(300, 500, 'crater', 'text-anchor="middle" font-weight="700" font-size="17"')}${leader(326, 506, CX - 36, TOP + 12)}
${tag(160, 590, 'main vent', 'text-anchor="middle" font-weight="700" font-size="17"')}${leader(206, 594, CX - VW - 2, 660)}
${tag(150, 672, 'layers of', 'text-anchor="middle" font-weight="700" font-size="17"')}${tag(150, 692, 'lava and ash', 'text-anchor="middle" font-weight="700" font-size="17"')}${leader(206, 688, 300, 730)}
${tag(120, 820, 'village', 'text-anchor="middle" font-weight="700" font-size="16"')}
${tag(866, 690, 'side vent', 'text-anchor="middle" font-weight="700" font-size="17"')}${leader(830, 696, 706, 712)}
${tag(870, 784, 'lava', 'text-anchor="middle" font-weight="700" font-size="17"')}${leader(852, 790, 776, 806)}
${tag(170, 1000, 'magma chamber', 'text-anchor="middle" font-weight="700" font-size="17"')}${leader(206, 1008, CH.x - CH.rx + 30, CH.y - 24)}
${tag(860, 990, 'solid rock', 'text-anchor="middle" font-weight="700" font-size="17"')}
${tag(860, 905, 'ground', 'text-anchor="middle" font-weight="700" font-size="17"')}
`;

export const head = {
  n: 18, subject: 'life', chapter: 'The restless Earth', title: 'Inside a volcano',
  intro: 'A <b>volcano</b> is an opening in the crust of the Earth. Deep below it, rock is so hot that it melts. This molten rock is <b>magma</b>. Gas in the magma pushes it up and out. Once it is out, it is called <b>lava</b>.',
  caption: 'A volcano cut open, from its magma chamber to its crater', captionY: 1140,
  think: 'The village is close to the volcano. Which dangers can reach it: lava, ash or rocks? Where would you build a new village?', thinkY: 1162, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
// rocks thrown from the crater: sideways and upward speed (page units a second at pressure 4), and a start in the loop
const ROCKS = [[-120, 290, 0], [95, 300, 0.7], [-60, 270, 1.4], [140, 262, 0.35], [-150, 250, 1.05], [40, 300, 1.8], [-30, 285, 1.25]];
const tau = (ph) => `mod(t + ${ph}, 2.3)`;
const RX = ([vx, , ph]) => `(${CX} + ${vx}*sp*${tau(ph)})`;
const RY = ([, vy, ph]) => `(${TOP + 10} - ${vy}*sp*${tau(ph)} + 200*${tau(ph)}^2)`;
const above = (r) => `p >= 2.5 && ${RY(r)} < ${TOP} + max(0, abs(${RX(r)} - ${CX}) - ${RIM})*${K.toFixed(4)}`;
const BOMB_BOX = BOMBS.map(([x, y, k]) => { const r = [18, 15, 13][k] * 1.05 + 4; return [x - r, y - r, x + r, y + r]; });
const midLine = (i, side) => { const a = hit(i + 0.5), pts = [[BASE + (i + 0.5) * BW, GY - 6], [a.x, a.y + 3]].map(([x, y]) => [f1(side ? 1000 - x : x), f1(y)]); return pts; };
const LAYER_ON = (i) => { const a = ((NB - 1 - i) * 0.9).toFixed(1); return `smoothstep(${a}, ${a} + 0.4, mod(t, 7.5))*(1 - smoothstep(6.9, 7.4, mod(t, 7.5)))`; };
const NOTE = { x: 744, y: 936 };

export const scene = {
  kind: 'simulation', title: 'Inside a volcano', lang: 'en',
  vars: [{ id: 'p', label: 'Gas pressure in the chamber', min: 1, max: 5, init: 2, step: 1 }],
  derived: [
    { id: 'sp', expr: 'sqrt(p/4)' },                                // rocks leave faster when the pressure is higher
    { id: 'gy', expr: `${G.y1} - (p - 1)*${(G.y1 - G.y5) / 4}` },   // the level on the printed gauge
  ],
  assets: BOMB_BOX.map((box, k) => ({ id: `cut_bomb${k}`, type: 'crop', box, tight: true })),
  elements: [
    // the chamber glows and pulses, faster when the pressure is higher
    { id: 'chamberGlow', type: 'shape', shape: 'ellipse', x: CH.x - CH.rx - 14, y: CH.y - CH.ry - 12, w: 2 * CH.rx + 28, h: 2 * CH.ry + 24, fill: 'rgba(255,120,20,0.55)', opacity: '0.3 + 0.1*p + 0.2*sin(t*(1.4 + 0.5*p))', glow: true, z: 0 },
    { id: 'chamberCore', type: 'shape', shape: 'ellipse', x: `${CH.x} - ${CH.rx * 0.6}*(1 + 0.05*sin(t*(1.4 + 0.5*p)))`, y: `${CH.y - CH.ry * 0.45} - 3*sin(t*(1.4 + 0.5*p))`, w: `${CH.rx * 1.2}*(1 + 0.05*sin(t*(1.4 + 0.5*p)))`, h: CH.ry * 0.9 + 6, fill: 'rgba(255,214,80,0.6)', opacity: '0.5 + 0.4*sin(t*(1.4 + 0.5*p))', glow: true, z: 1 },
    { id: 'bubbles', type: 'particles', preset: 'bubbles', region: [CH.x - CH.rx * 0.7, CH.y - CH.ry * 0.6, CH.x + CH.rx * 0.7, CH.y + CH.ry * 0.6], rate: '2 + 2*p', color: '#ffd43b', z: 2 },
    { id: 'magmaLab', type: 'label', text: 'Magma: 700 to 1200 °C', x: CH.x + 30, y: CH.y + 4, size: 24, bg: '#ffe3c2', hidden: true, z: 12, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.5 }] },
    // magma rises up the vents
    { id: 'ventGlow', type: 'shape', shape: 'line', points: [[CX, CH.y - CH.ry], [CX, CF]], stroke: 'rgba(255,140,26,0.8)', strokeW: 22, opacity: '0.45 + 0.35*sin(t*4)', glow: true, hidden: true, z: 2 },
    { id: 'ventFire', type: 'particles', preset: 'fire', path: VENT, rate: 30, speed: '0.4 + 0.25*p', hidden: true, z: 3 },
    { id: 'sideGlow', type: 'shape', shape: 'line', points: SIDE.map((pt) => pt.map(f1)), stroke: 'rgba(255,140,26,0.8)', strokeW: 18, opacity: '0.45 + 0.35*sin(t*4 + 1)', glow: true, hidden: true, z: 2 },
    { id: 'sideFire', type: 'particles', preset: 'fire', path: SIDE.map((pt) => pt.map(f1)), rate: 20, speed: '0.3 + 0.15*p', hidden: true, z: 3 },
    // the eruption at the crater
    { id: 'craterGlow', type: 'shape', shape: 'ellipse', x: `${CX} - (40 + 6*p)`, y: `${TOP - 22} - 3*p`, w: '80 + 12*p', h: '50 + 6*p', fill: 'rgba(255,150,30,0.7)', opacity: '0.6 + 0.3*sin(t*7)', glow: true, hidden: true, z: 4 },
    { id: 'fountain', type: 'particles', preset: 'fire', region: [CX - 26, TOP - 10, CX + 26, CF], rate: '8*p', speed: '0.5 + 0.3*p', hidden: true, z: 6 },
    { id: 'ashLow', type: 'particles', preset: 'smoke', region: [CX - 40, 450, CX + 40, TOP], rate: '4 + 3*p', speed: '0.6 + 0.2*p', color: '#5f5a55', hidden: true, z: 5 },
    { id: 'ashHigh', type: 'particles', preset: 'smoke', region: [CX - 120, 398, CX + 120, 470], rate: 'max(0, p - 2.5)*16', speed: '0.4 + 0.15*p', color: '#4a4541', hidden: true, z: 5 },
    { id: 'ashBits', type: 'particles', preset: 'dust', region: [CX - 110, 400, CX + 110, 500], rate: 'max(0, p - 2)*14', color: '#2f2b28', hidden: true, z: 6 },
    { id: 'lightning', type: 'shape', shape: 'line', points: [[CX - 40, 410], [CX - 18, 440], [CX - 34, 452], [CX - 6, 486]], stroke: '#fff3b0', strokeW: 5, opacity: 'if(p >= 4.5 && noise(floor(t*7)) > 0.72, 1, 0)', glow: true, hidden: true, z: 7 },
    { id: 'ashFall', type: 'particles', preset: 'snow', region: [70, 600, 300, GY - 4], rate: 'if(p >= 4, 10*(p - 3), 0)', color: '#6b6560', hidden: true, z: 6 },
    // lava runs down the printed channels
    { id: 'lavaGlowL', type: 'shape', shape: 'line', points: LAVA_L, stroke: 'rgba(255,120,20,0.8)', strokeW: 16, opacity: '0.5 + 0.3*sin(t*5)', glow: true, hidden: true, z: 3 },
    { id: 'lavaL', type: 'path', points: LAVA_L, stroke: '#ff8c1a', strokeW: 8, hidden: true, z: 4 },
    { id: 'lavaFlowL', type: 'particles', preset: 'fire', path: LAVA_L, rate: 20, speed: '0.2 + 0.1*p', hidden: true, z: 5 },
    { id: 'lavaGlowR', type: 'shape', shape: 'line', points: LAVA_R, stroke: 'rgba(255,120,20,0.8)', strokeW: 16, opacity: '0.5 + 0.3*sin(t*5 + 1)', glow: true, hidden: true, z: 3 },
    { id: 'lavaR', type: 'path', points: LAVA_R, stroke: '#ff8c1a', strokeW: 8, hidden: true, z: 4 },
    { id: 'lavaFlowR', type: 'particles', preset: 'fire', path: LAVA_R, rate: 20, speed: '0.2 + 0.1*p', hidden: true, z: 5 },
    // rocks fly out on curved paths: the printed ones, cut out of the page, and a few more
    ...ROCKS.slice(0, 3).map((r, k) => { const [x0, y0, x1, y1] = BOMB_BOX[k]; return { id: `bomb${k}`, type: 'sprite', asset: `cut_bomb${k}`, x: `${RX(r)} - ${(x1 - x0) / 2}`, y: `${RY(r)} - ${(y1 - y0) / 2}`, w: x1 - x0, h: y1 - y0, rot: `${tau(r[2])}*${[300, -260, 340][k]}`, visible: above(r), hidden: true, z: 8, anim: [{ prop: 'scale', from: 0.8, to: 1, dur: 0.4, ease: 'back' }] }; }),
    ...ROCKS.slice(3).map((r, k) => ({ id: `rock${k}`, type: 'shape', shape: 'circle', x: `${RX(r)} - 7`, y: `${RY(r)} - 7`, w: 14, fill: '#3b3330', stroke: '#ff8c1a', strokeW: 3.5, visible: above(r), hidden: true, z: 8 })),
    // the layers of the cone light up one by one, oldest first
    ...Array.from({ length: NB }, (_, i) => [0, 1].map((side) => ({ id: `layer${i}${side ? 'R' : 'L'}`, type: 'shape', shape: 'line', points: midLine(i, side), stroke: i % 2 ? 'rgba(255,255,255,0.95)' : 'rgba(255,190,60,0.95)', strokeW: 14, opacity: LAYER_ON(i), glow: true, hidden: true, z: 3 }))).flat(),
    { id: 'oldLab', type: 'label', text: 'oldest layer', x: 404, y: 790, size: 22, bg: '#fff9c4', hidden: true, z: 12, opacity: `smoothstep(0, 0.4, mod(t, 7.5))*(1 - smoothstep(6.9, 7.4, mod(t, 7.5)))` },
    { id: 'newLab', type: 'label', text: 'newest layer', x: 186, y: 742, size: 22, bg: '#fff9c4', hidden: true, z: 12, opacity: `smoothstep(${((NB - 1) * 0.9).toFixed(1)}, ${((NB - 1) * 0.9 + 0.4).toFixed(1)}, mod(t, 7.5))*(1 - smoothstep(6.9, 7.4, mod(t, 7.5)))` },
    // the printed gauge shows the pressure
    { id: 'gaugeFill', type: 'shape', shape: 'polygon', points: [[G.x + 3, G.y1 + 6], [G.x + G.w - 3, G.y1 + 6], [G.x + G.w - 3, 'gy'], [G.x + 3, 'gy']], fill: '#e03131', z: 4 },
    { id: 'gaugePin', type: 'shape', shape: 'polygon', points: [[G.x - 2, 'gy'], [G.x - 20, 'gy - 10'], [G.x - 20, 'gy + 10']], fill: '#e03131', stroke: '#333333', strokeW: 3, z: 5 },
    { id: 'gaugeRing', type: 'shape', shape: 'circle', x: `${G.x + G.w / 2} - 18`, y: 'gy - 18', w: 36, stroke: '#ff9f1c', strokeW: 5, opacity: '0.5 + 0.5*sin(t*6)', glow: true, z: 5 },
    { id: 'pCard', type: 'label', text: 'Pressure {p:0}', x: 668, y: 562, size: 23, bg: '#ffe1e1', hidden: true, z: 12 },
    // what this pressure does
    { id: 'gentleNote', type: 'label', text: 'Gentle: lava flows out', x: NOTE.x, y: NOTE.y, size: 24, bg: '#fff9c4', visible: 'p < 2.5', hidden: true, z: 12 },
    { id: 'rockNote', type: 'label', text: 'Lava fountains, rocks fly out', x: NOTE.x - 20, y: NOTE.y, size: 24, bg: '#ffe3c2', visible: 'p >= 2.5 && p < 4', hidden: true, z: 12 },
    { id: 'boomNote', type: 'label', text: 'Explosive: ash high in the sky', x: NOTE.x - 20, y: NOTE.y, size: 24, bg: '#ffd6d6', visible: 'p >= 4', hidden: true, z: 12 },
    { id: 'lavaLab', type: 'label', text: 'lava', x: 300, y: 610, size: 23, bg: '#ffe3c2', hidden: true, z: 12 },
    { id: 'ashLab', type: 'label', text: 'ash and gas', x: 388, y: 418, size: 23, bg: '#e9ecef', hidden: true, z: 12 },
    { id: 'tryNote', type: 'label', text: 'Drag the slider: more pressure', x: 270, y: 990, size: 24, bg: '#fff9c4', hidden: true, z: 12 },
  ],
  steps: [
    { id: 's1', title: 'Inside a volcano', narration: 'This volcano is cut open. Deep under the ground is the magma chamber. Magma is rock so hot that it has melted. Watch it glow.', set: { p: 2 },
      show: ['magmaLab'], hide: ['ventGlow', 'ventFire', 'sideGlow', 'sideFire', 'craterGlow', 'fountain', 'ashLow', 'ashHigh', 'ashBits', 'lightning', 'ashFall', 'lavaGlowL', 'lavaL', 'lavaFlowL', 'lavaGlowR', 'lavaR', 'lavaFlowR', 'bomb0', 'bomb1', 'bomb2', 'rock0', 'rock1', 'rock2', 'rock3', ...Array.from({ length: NB }, (_, i) => [`layer${i}L`, `layer${i}R`]).flat(), 'oldLab', 'newLab', 'pCard', 'gentleNote', 'rockNote', 'boomNote', 'lavaLab', 'ashLab', 'tryNote'] },
    { id: 's2', title: 'Magma rises', narration: 'Magma is lighter than the solid rock round it, and the gas in it pushes hard. So it rises up the main vent. Some of it finds a side vent.', show: ['ventGlow', 'ventFire', 'sideGlow', 'sideFire', 'craterGlow'], hide: ['magmaLab'] },
    { id: 's3', title: 'Eruption', narration: 'The magma bursts out of the crater. Now it is called lava. Ash and gas shoot into the sky, rocks fly out, and lava runs down the slopes.', set: { p: 4 },
      show: ['fountain', 'ashLow', 'ashHigh', 'ashBits', 'lavaGlowL', 'lavaL', 'lavaFlowL', 'lavaGlowR', 'lavaR', 'lavaFlowR', 'bomb0', 'bomb1', 'bomb2', 'rock0', 'rock1', 'rock2', 'rock3', 'lavaLab', 'ashLab', 'pCard'] },
    { id: 's4', title: 'Layer on layer', narration: 'Each eruption leaves a layer of lava or ash, which cools and turns hard. Layer on layer, the cone grows. The oldest layers are deepest inside.', set: { p: 2 },
      show: [...Array.from({ length: NB }, (_, i) => [`layer${i}L`, `layer${i}R`]).flat(), 'oldLab', 'newLab'], hide: ['lavaLab', 'ashLab'] },
    { id: 's5', title: 'Gas pressure', narration: 'The gas pressure in the chamber sets how strong the eruption is. At high pressure the volcano explodes. Ash rises high into the sky and falls on the village.', set: { p: 5 },
      show: ['lightning', 'ashFall', 'gentleNote', 'rockNote', 'boomNote'], hide: [...Array.from({ length: NB }, (_, i) => [`layer${i}L`, `layer${i}R`]).flat(), 'oldLab', 'newLab'] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to change the gas pressure in the magma chamber, and watch how strong the eruption becomes.', set: { p: 3 }, show: ['tryNote'] },
  ],
  interactions: [{ type: 'slider', var: 'p', label: 'Gas pressure in the chamber' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s3', name: 'chime' }, { on: 'step:s5', name: 'ding' }] },
};
