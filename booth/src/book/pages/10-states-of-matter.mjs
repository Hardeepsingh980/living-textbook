// Page: solid, liquid and gas. Three jars hold the same particles: in the solid they shake in their rows, in the liquid
// two layers slide past each other, in the gas they fly in straight lines and bounce off the walls (a triangle wave).
// In the large jar the temperature goes up and down by itself: at 0 °C the ice melts, at 100 °C the water boils, and
// every particle glides from its place in one state to its place in the next. In the last step the reader sets the
// temperature. The printed particles are where the lesson's particles are at time 0.
import { frame, tag, SUBJECTS } from '../frame.mjs';

export const id = 'states-of-matter';
const S = SUBJECTS.chemistry;
const f1 = (v) => Number(v).toFixed(1);
const GLASS = '#f2f8fc', PCOL = '#3b9ae1', ICE = '#cfe8f7', WATER = '#9fd3f2';
const PR = 15;                                                    // radius of a particle
const JY = { y0: 390, y1: 612 };
const JARS = [{ key: 'solid', x0: 86, x1: 314 }, { key: 'liquid', x0: 386, x1: 614 }, { key: 'gas', x0: 686, x1: 914 }].map((j) => ({ ...j, ...JY }));
const BIG = { x0: 334, x1: 706, y0: 764, y1: 1076 };
const inner = (j, d = 7) => ({ x0: j.x0 + d, y0: j.y0 + d, x1: j.x1 - d, y1: j.y1 - d });
const TH = { x: 800, yTop: 770, y0: 1040, k: 1.5, bulbY: 1068 };   // thermometer: y = y0 - (T + 40) * k
const ty = (T) => TH.y0 - (T + 40) * TH.k;
const T0 = -20;

// tiny evaluator: the lesson's own expressions, worked out at time 0, place the printed particles
const mod = (a, b) => ((a % b) + b) % b;
const at0 = (expr, scope = {}) => { const names = Object.keys(scope); return new Function('sin', 'cos', 'abs', 'mod', 't', ...names, `return ${expr};`)(Math.sin, Math.cos, Math.abs, mod, 0, ...names.map((n) => scope[n])); };
const rnd = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };

// ---- the particles of the three small jars
const parts = [];
// solid: 4 columns, 3 rows, a block that stands on the bottom of the jar
for (let i = 0; i < 12; i++) { const c = i % 4, r = Math.floor(i / 4), x0 = 155 + 30 * c, y0 = 591 - 30 * r; parts.push({ id: `so${i}`, x: `${x0}+3.4*sin(t*${(13 + rnd(i, 1) * 6).toFixed(1)})`, y: `${y0}+3.4*sin(t*${(12 + rnd(i, 2) * 7).toFixed(1)})` }); }
// liquid: two layers that slide in opposite directions, and one particle on top
for (let i = 0; i < 12; i++) {
  const row = i < 6 ? 0 : i < 11 ? 1 : 2, c = i < 6 ? i : i < 11 ? i - 6 : 0;
  const x0 = (row === 0 ? 417 + 33 * c : row === 1 ? 433.5 + 33 * c : 492) + (rnd(i, 3) - 0.5) * 6, y0 = 591 - 27 * row + (rnd(i, 4) - 0.5) * 5;
  const dir = row === 1 ? '-' : '+', amp = row === 2 ? 40 : 10, w = row === 2 ? 0.7 : 1.15;
  parts.push({ id: `li${i}`, x: `${f1(x0)}${dir}${amp}*sin(t*${w})+2.5*sin(t*${(4 + rnd(i, 5) * 3).toFixed(1)})`, y: `${f1(y0)}+2.5*sin(t*${(3.5 + rnd(i, 6) * 3).toFixed(1)})` });
}
// gas: straight lines, bouncing off the walls
const GPX = [0.15, 0.55, 0.95, 1.35, 1.75, 0.35], GPY = [1.2, 0.3, 1.7, 0.75, 0.1, 1.45];        // where each starts, so that none is printed on another
for (let i = 0; i < 6; i++) parts.push({ id: `ga${i}`, x: `707+186*abs(mod(t*${(0.55 + rnd(i, 7) * 0.5).toFixed(2)}+${GPX[i]},2)-1)`, y: `413+178*abs(mod(t*${(0.5 + rnd(i, 9) * 0.55).toFixed(2)}+${GPY[i]},2)-1)` });
// ---- the 16 particles of the large jar: a place in the ice, a place in the water, a flight in the steam
const big = [];
for (let i = 0; i < 16; i++) {
  const c = i % 4, r = Math.floor(i / 4), xs = 475 + 30 * c, ys = 1055 - 30 * r;
  const lrow = r % 2, lcol = c * 2 + Math.floor(r / 2), xl = 380 + 40 * lcol + lrow * 8 + (rnd(i, 11) - 0.5) * 6, yl = 1055 - 27 * lrow + (rnd(i, 12) - 0.5) * 5, dir = lrow ? '-' : '+';
  big.push({ id: `b${i}`,
    x: `ws*(${xs}+as*sin(t*${(13 + rnd(i, 13) * 6).toFixed(1)}))+wl*(${f1(xl)}${dir}al*sin(t*1.1)+aj*sin(t*${(5 + rnd(i, 14) * 4).toFixed(1)}))+wg*(356+328*abs(mod(t*${(0.4 + rnd(i, 15) * 0.4).toFixed(2)}+${(rnd(i, 16) * 2).toFixed(2)},2)-1))`,
    y: `ws*(${ys}+as*sin(t*${(12 + rnd(i, 17) * 7).toFixed(1)}))+wl*(${f1(yl)}+aj*sin(t*${(4 + rnd(i, 18) * 4).toFixed(1)}))+wg*(786+268*abs(mod(t*${(0.4 + rnd(i, 19) * 0.45).toFixed(2)}+${(rnd(i, 20) * 2).toFixed(2)},2)-1))` });
}
const scope0 = { ws: 1, wl: 0, wg: 0, as: 1.8, al: 8, aj: 1 };
const dot = (x, y, r = PR) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${PCOL}" stroke="#1b4f80" stroke-width="1.6"/><ellipse cx="${f1(x - r * 0.32)}" cy="${f1(y - r * 0.36)}" rx="${f1(r * 0.34)}" ry="${f1(r * 0.22)}" fill="#fff" opacity="0.55"/>`;
const jar = (j) => `<rect x="${j.x0 + 26}" y="${j.y0 - 14}" width="${j.x1 - j.x0 - 52}" height="16" rx="4" fill="#8d99a6" stroke="#2b3a45" stroke-width="2"/><rect x="${j.x0}" y="${j.y0}" width="${j.x1 - j.x0}" height="${j.y1 - j.y0}" rx="14" fill="${GLASS}" stroke="#2b3a45" stroke-width="3.2"/>`;
const ICE_S = { x0: 138, y0: 514, x1: 262, y1: 608 }, WATER_L = { x0: 393, y0: 540, x1: 607, y1: 605 };
const ICE_B = { x0: 458, y0: 948, x1: 582, y1: 1072 }, WATER_B = { x0: 341, y0: 1006, x1: 699, y1: 1069 };
const blk = (b, fill, stroke) => `<rect x="${b.x0}" y="${b.y0}" width="${b.x1 - b.x0}" height="${b.y1 - b.y0}" rx="6" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`;
const NAMES = [['Solid (ice)', 'Packed in rows.', 'They only shake in place.'], ['Liquid (water)', 'Close together.', 'They slide past each other.'], ['Gas (steam)', 'Far apart.', 'They fly fast and bounce.']];

const figure = `
${JARS.map(jar).join('')}
${blk(ICE_S, ICE, '#7fb2d6')}${blk(WATER_L, WATER, '#5fa5d3')}
${parts.map((p) => dot(at0(p.x), at0(p.y))).join('')}
${JARS.map((j, i) => `${tag((j.x0 + j.x1) / 2, 646, NAMES[i][0], `text-anchor="middle" font-weight="700" font-size="20" fill="${S.ink}"`)}${tag((j.x0 + j.x1) / 2, 670, NAMES[i][1], 'text-anchor="middle" font-size="17"')}${tag((j.x0 + j.x1) / 2, 692, NAMES[i][2], 'text-anchor="middle" font-size="17"')}`).join('')}
<!-- heat it up -->
<rect x="70" y="708" width="860" height="438" fill="#fdf8f3" stroke="${S.ink}" stroke-width="1.5"/>
${tag(90, 742, 'Heat it up', `font-weight="700" font-size="21" fill="${S.ink}"`)}
${[['Below 0 °C:', 'ice'], ['At 0 °C:', 'ice melts'], ['0 °C to 100 °C:', 'water'], ['At 100 °C:', 'water boils'], ['Above 100 °C:', 'steam']].map(([a, b], i) => tag(90, 786 + i * 36, `<tspan font-weight="700">${a}</tspan> ${b}`, 'font-size="17.5"')).join('')}
${jar(BIG)}
${blk(ICE_B, ICE, '#7fb2d6')}
${big.map((p) => dot(at0(p.x, scope0), at0(p.y, scope0))).join('')}
<path d="M${BIG.x0 - 16} 1090 H${BIG.x1 + 16} M${BIG.x0 + 6} 1090 L${BIG.x0 - 14} 1140 M${BIG.x1 - 6} 1090 L${BIG.x1 + 14} 1140" fill="none" stroke="#2b3a45" stroke-width="4" stroke-linecap="round"/>
<rect x="490" y="1118" width="60" height="24" rx="4" fill="#6b7480" stroke="#2b3a45" stroke-width="2"/><rect x="508" y="1104" width="24" height="16" fill="#9aa3ad" stroke="#2b3a45" stroke-width="2"/>
<path d="M520 1092 q -9 8 0 13 q 9 -5 0 -13 z" fill="#4aa3f0" stroke="#1b4f80" stroke-width="1.2"/>
<!-- the thermometer -->
<rect x="${TH.x - 9}" y="${TH.yTop - 14}" width="18" height="${TH.bulbY - TH.yTop + 14}" rx="9" fill="#fff" stroke="#2b3a45" stroke-width="2.4"/>
<circle cx="${TH.x}" cy="${TH.bulbY}" r="20" fill="#e63946" stroke="#2b3a45" stroke-width="2.4"/>
<rect x="${TH.x - 5}" y="${ty(T0)}" width="10" height="${TH.bulbY - ty(T0) - 10}" fill="#e63946"/>
${Array.from({ length: 10 }, (_, i) => { const T = -40 + i * 20, y = ty(T), key = T === 0 || T === 100; return `<path d="M${TH.x + 11} ${y} h${key ? 16 : 10}" stroke="#2b3a45" stroke-width="${key ? 3 : 1.6}"/>${tag(TH.x + 32, y + 6, T, `font-size="${key ? 19 : 15}"${key ? ` font-weight="700" fill="${S.ink}"` : ''}`)}`; }).join('')}
${tag(TH.x + 32, TH.yTop - 22, '°C', 'font-size="17" font-weight="700"')}
${tag(TH.x + 70, ty(0) + 6, 'melts', `font-size="15.5" fill="${S.ink}"`)}${tag(TH.x + 78, ty(100) + 6, 'boils', `font-size="15.5" fill="${S.ink}"`)}
`;

export const head = {
  n: 10, subject: 'chemistry', chapter: 'Inside matter', title: 'Three states of matter',
  intro: 'Ice, water and steam are the same substance in three <b>states of matter</b>: solid, liquid and gas. All three are made of the same tiny particles. What changes is how the particles are arranged and how fast they move. Heat makes them move faster.',
  caption: 'The same particles in a solid, a liquid and a gas, and what heat does to them', captionY: 1176,
  think: 'Steam at 100 °C touches a cold window and turns into drops of water. What has happened to the speed of its particles?', thinkY: 1204, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const rect = (b) => [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]];
const polyPart = (pid, b, fill, opacity = 1, z = 0) => ({ id: pid, type: 'shape', shape: 'polygon', points: rect(b), fill, opacity, z });
const ball = (p, more = {}) => ({ id: p.id, type: 'shape', shape: 'circle', x: `${p.x}-${PR}`, y: `${p.y}-${PR}`, w: 2 * PR, fill: PCOL, z: 3, ...more });
const frameOf = (j, i) => ({ id: `fr_${j.key}`, type: 'shape', shape: 'rect', x: j.x0 - 10, y: j.y0 - 22, w: j.x1 - j.x0 + 20, h: j.y1 - j.y0 + 34, stroke: '#ff8c1a', strokeW: 7, opacity: '0.65+0.35*sin(t*5)', visible: `sel==${i + 1} || (link && state==${i + 1})`, z: 7 });

export const scene = {
  kind: 'simulation', title: 'Three states of matter', lang: 'en',
  vars: [
    { id: 'T', label: 'Temperature', min: -20, max: 130, init: T0, step: 2, unit: '°C' },
    { id: 'auto', min: 0, max: 1, init: 1 }, { id: 'mid', min: -20, max: 110, init: 45 }, { id: 'swing', min: 0, max: 70, init: 65 }, { id: 'spd', min: 0, max: 1, init: 0.25 }, { id: 'sel', min: 0, max: 4, init: 1 }, { id: 'link', min: 0, max: 1, init: 0 },
  ],
  derived: [
    { id: 'Te', expr: 'auto*(mid-swing*cos(t*spd))+(1-auto)*T', label: 'Temperature', unit: '°C' },   // by itself: from -20 up to 110 and back; in steps 4 and 5 slowly to and fro through the melting or the boiling point
    { id: 'ws', expr: '1-smoothstep(0,6,Te)' },                    // how much of it is still ice
    { id: 'wg', expr: 'smoothstep(100,106,Te)' },                  // how much of it is steam
    { id: 'wl', expr: '1-ws-wg' },
    { id: 'as', expr: '1.2+3*clamp((Te+25)/25,0,1)' },             // hotter ice shakes harder
    { id: 'al', expr: '8+8*clamp(Te/100,0,1)' },                   // hotter water slides further
    { id: 'aj', expr: '1+4.5*clamp(Te/100,0,1)' },
    { id: 'state', expr: '1+(Te>=3)+(Te>=103)' },
  ],
  elements: [
    // each jar's inside is painted again, so only the lesson's particles are seen
    ...JARS.map((j) => polyPart(`in_${j.key}`, inner(j), GLASS)),
    polyPart('in_big', inner(BIG), GLASS),
    polyPart('iceS', ICE_S, ICE, 1, 1), polyPart('waterL', WATER_L, WATER, 1, 1),
    polyPart('iceB', ICE_B, ICE, 'ws', 1), polyPart('waterB', WATER_B, WATER, 'wl', 1),
    { id: 'boil', type: 'particles', preset: 'bubbles', region: [352, 1000, 688, 1066], rate: '34*smoothstep(78,99,Te)*wl', color: '#ffffff', z: 2 },
    { id: 'flame', type: 'particles', preset: 'fire', region: [496, 1084, 544, 1104], rate: '26*(auto*(sin(t*spd)>0)+(1-auto)*clamp((T-10)/60,0,1))', z: 2 },
    ...parts.map((p) => ball(p)),
    ...big.map((p) => ball(p)),
    // the thermometer's red line
    { id: 'mercury', type: 'shape', shape: 'polygon', points: [[TH.x - 5, `${TH.y0}-(Te+40)*${TH.k}`], [TH.x + 5, `${TH.y0}-(Te+40)*${TH.k}`], [TH.x + 5, TH.bulbY - 8], [TH.x - 5, TH.bulbY - 8]], fill: '#e63946', z: 4 },
    { id: 'tubeBack', type: 'shape', shape: 'polygon', points: [[TH.x - 5, TH.yTop - 6], [TH.x + 5, TH.yTop - 6], [TH.x + 5, TH.bulbY - 8], [TH.x - 5, TH.bulbY - 8]], fill: '#ffffff', z: 3.5 },
    { id: 'level', type: 'shape', shape: 'circle', x: `${TH.x}-(11+2*sin(t*6))`, y: `${TH.y0}-(Te+40)*${TH.k}-(11+2*sin(t*6))`, w: '22+4*sin(t*6)', fill: 'rgba(230,57,70,0.45)', glow: true, z: 5 },
    { id: 'readout', type: 'label', text: '{Te:0} °C', x: 812, y: 1116, size: 26, bg: '#ffe1dc', z: 9 },
    { id: 'isIce', type: 'label', text: 'ice', x: 520, y: 742, size: 26, bg: '#dff1fb', visible: 'state==1', z: 9 },
    { id: 'isWater', type: 'label', text: 'water', x: 520, y: 742, size: 26, bg: '#bfe3f8', visible: 'state==2', z: 9 },
    { id: 'isSteam', type: 'label', text: 'steam', x: 520, y: 742, size: 26, bg: '#eeeeee', visible: 'state==3', z: 9 },
    // which jar the lesson is talking about
    ...JARS.map(frameOf),
    { id: 'fr_big', type: 'shape', shape: 'rect', x: BIG.x0 - 12, y: BIG.y0 - 24, w: BIG.x1 - BIG.x0 + 24, h: BIG.y1 - BIG.y0 + 38, stroke: '#ff8c1a', strokeW: 7, opacity: '0.65+0.35*sin(t*5)', visible: 'sel==4', z: 7 },
    { id: 'nSolid', type: 'label', text: 'They shake in place', x: 200, y: 440, size: 24, maxW: 200, bg: '#fff9c4', z: 9 },
    { id: 'nLiquid', type: 'label', text: 'They slide past each other', x: 500, y: 440, size: 24, maxW: 200, bg: '#fff9c4', hidden: true, z: 9 },
    { id: 'nGas', type: 'label', text: 'They fly and bounce', x: 800, y: 440, size: 24, maxW: 200, bg: '#fff9c4', hidden: true, z: 9 },
    { id: 'nMelt', type: 'label', text: 'At 0 °C the ice melts', x: 196, y: 1030, size: 24, maxW: 210, bg: '#dff1fb', hidden: true, z: 9 },
    { id: 'nBoil', type: 'label', text: 'At 100 °C the water boils', x: 196, y: 1030, size: 24, maxW: 210, bg: '#ffe1dc', hidden: true, z: 9 },
    { id: 'nTry', type: 'label', text: 'Drag the slider. Melt it. Boil it.', x: 196, y: 1030, size: 24, maxW: 210, bg: '#fff9c4', hidden: true, z: 9 },
  ],
  steps: [
    { id: 's1', title: 'Solid', narration: 'Everything is made of tiny particles. In a solid, like ice, they are packed in neat rows. They cannot leave their places. They only shake.', set: { auto: 1, mid: 45, swing: 65, spd: 0.25, sel: 1, link: 0, T: T0 }, show: ['nSolid'], hide: ['nLiquid', 'nGas', 'nMelt', 'nBoil', 'nTry'] },
    { id: 's2', title: 'Liquid', narration: 'In a liquid, like water, the particles are still close together, but they slide past each other. So a liquid flows, and it takes the shape of its jar.', set: { sel: 2 }, show: ['nLiquid'], hide: ['nSolid'] },
    { id: 's3', title: 'Gas', narration: 'In a gas, like steam, the particles are far apart. They fly fast in straight lines and bounce off the walls. So a gas fills the whole jar.', set: { sel: 3 }, show: ['nGas'], hide: ['nLiquid'] },
    { id: 's4', title: 'Heat makes them move', narration: 'Now watch the large jar and the thermometer. Heat makes the particles move more and more. At 0 degrees Celsius they break out of their rows. The ice melts.', set: { sel: 4, mid: 3, swing: 10, spd: 0.9 }, show: ['nMelt'], hide: ['nGas'] },
    { id: 's5', title: 'Boiling', narration: 'At 100 degrees Celsius the particles fly apart. The water boils and becomes steam. Take the heat away, and steam turns back into water, and water into ice.', set: { sel: 0, link: 1, mid: 103, swing: 10, spd: 0.9 }, show: ['nBoil'], hide: ['nMelt'] },
    { id: 's6', title: 'Your turn', narration: 'Now you set the temperature. Drag the slider. Find the ice, the water and the steam.', set: { auto: 0, T: 20 }, show: ['nTry'], hide: ['nBoil'] },
  ],
  interactions: [{ type: 'slider', var: 'T', label: 'Temperature' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s4', name: 'chime' }, { on: 'step:s6', name: 'ding' }] },
};
