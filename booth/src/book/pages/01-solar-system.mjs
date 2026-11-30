// Page: the solar system. The printed planets are the ones that move: each is cut out of the page and carried round
// its printed orbit. Real times for the inner planets; a slider makes time run faster for the outer ones.
import { frame, para, text, tag } from '../frame.mjs';

export const id = 'solar-system';
const C = { x: 500, y: 668 }, FLAT = 0.7;
// name, orbit radius (page units), drawn radius, colour, start angle (degrees), years for one trip round the Sun
const P = [
  ['Mercury', 60, 8, '#9c9c9c', 200, 0.24], ['Venus', 92, 11, '#e0b060', 320, 0.62], ['Earth', 128, 12, '#3f7fd6', 30, 1],
  ['Mars', 166, 9, '#c8553a', 150, 1.9], ['Jupiter', 232, 25, '#d9a56c', 250, 12], ['Saturn', 296, 20, '#e3c98e', 340, 29],
  ['Uranus', 356, 16, '#8fd3d6', 120, 84], ['Neptune', 410, 15, '#4763c9', 205, 165],
].map(([name, a, r, col, deg, years]) => ({ name, key: name.toLowerCase(), a, r, col, th: (deg * Math.PI) / 180, years, x: C.x + a * Math.cos((deg * Math.PI) / 180), y: C.y + a * FLAT * Math.sin((deg * Math.PI) / 180) }));

const body = (p, xs, ys, r) => { const x = Number(xs), y = Number(ys); return `<circle cx="${x}" cy="${y}" r="${r}" fill="${p.col}" stroke="#333" stroke-width="1.5"/>`
  + (p.key === 'saturn' ? `<ellipse cx="${x}" cy="${y}" rx="${r * 1.75}" ry="${r * 0.42}" fill="none" stroke="#8a6d3b" stroke-width="3" transform="rotate(-18 ${x} ${y})"/>` : '')
  + (p.key === 'earth' ? `<path d="M${x - r * 0.5} ${y - r * 0.2} q ${r * 0.4} ${-r * 0.5} ${r * 0.8} ${-r * 0.1} q ${-r * 0.1} ${r * 0.5} ${-r * 0.5} ${r * 0.6} z" fill="#57a85a"/>` : '')
  + (p.key === 'jupiter' ? `<path d="M${x - r * 0.92} ${y - r * 0.3} H${x + r * 0.92} M${x - r * 0.97} ${y + r * 0.2} H${x + r * 0.97}" stroke="#a9713f" stroke-width="3"/>` : ''); };

const figure = `
<g fill="none" stroke="#9aa3ad" stroke-width="1.6">${P.map((p) => `<ellipse cx="${C.x}" cy="${C.y}" rx="${p.a}" ry="${p.a * FLAT}"/>`).join('')}</g>
<g stroke="#e59a1c" stroke-width="3" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6; return `<path d="M${(C.x + 36 * Math.cos(a)).toFixed(1)} ${(C.y + 36 * Math.sin(a)).toFixed(1)} L${(C.x + 46 * Math.cos(a)).toFixed(1)} ${(C.y + 46 * Math.sin(a)).toFixed(1)}"/>`; }).join('')}</g>
<circle cx="${C.x}" cy="${C.y}" r="30" fill="#ffc933" stroke="#e59a1c" stroke-width="2.5"/>
${tag(C.x, C.y + 6, 'Sun', 'text-anchor="middle" font-weight="700" font-size="17"')}
${P.map((p) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.key === 'saturn' ? p.r * 2 : p.r + 7}" fill="#fff"/>`).join('')}
${P.map((p) => body(p, p.x.toFixed(1), p.y.toFixed(1), p.r)).join('')}
<rect x="70" y="1012" width="860" height="132" fill="#f4f8f7" stroke="#17695e" stroke-width="1.5"/>
${P.map((p, i) => { const x = 124 + i * 107.5; return `${body(p, x, 1052, Math.min(20, p.r * 1.05))}${tag(x, 1098, p.name, 'text-anchor="middle" font-weight="700" font-size="18"')}${tag(x, 1124, `${p.years} y`, 'text-anchor="middle" font-size="18"')}`; }).join('')}
`;

export const head = {
  n: 1, subject: 'physics', chapter: 'Our place in space', title: 'The solar system',
  intro: 'The Sun is a star. Eight planets go round it. The path of a planet is called its <b>orbit</b>. A planet that is close to the Sun moves fast, and its orbit is short. A planet that is far away moves slowly.',
  caption: 'The eight planets, and the time each one takes to go once round the Sun (y = Earth years)', captionY: 1176,
  think: 'Mercury goes round the Sun in 0.24 Earth years. How many times does it go round while the Earth goes round once?', thinkY: 1206, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const w = (p) => (2 * Math.PI / (8 * p.years)).toFixed(5);            // the Earth goes round once in 8 seconds at speed 1
const ang = (p, lag = 0) => `${p.th.toFixed(4)} + ${w(p)}*(t - ${lag})*fast`;
const cx = (p, lag) => `${C.x} + ${p.a}*cos(${ang(p, lag)})`, cy = (p, lag) => `${C.y} + ${(p.a * FLAT).toFixed(1)}*sin(${ang(p, lag)})`;
const box = (p) => { const m = p.key === 'saturn' ? p.r * 1.9 : p.r + 4; return [p.x - m, p.y - (p.r + 4), p.x + m, p.y + (p.r + 4)].map((v) => Math.round(v)); };
const inner = P.slice(0, 4), outer = P.slice(4);
// a name placed outward from the Sun: past the planet along the line from the Sun through it
const nx = (p) => `${cx(p, 0)} + ${p.r + 60}*cos(${ang(p, 0)})`, ny = (p) => `${cy(p, 0)} + ${p.r + 30}*sin(${ang(p, 0)})`;
// in step 4 Mercury's name turns aside, away from the Earth, while Mercury passes the Earth (it swaps sides as Mercury overtakes)
const MDIFF = `(${ang(P[0], 0)}) - (${ang(P[2], 0)})`;
const MPHI = `${ang(P[0], 0)} + (sin(${MDIFF}) >= 0 ? 1 : -1)*1.1*(1 - smoothstep(0.2, 0.4, abs(sin((${MDIFF})/2))))`;
// in step 2 the inner names take turns: Mercury and Mars, then Venus, then Earth (a 6 second cycle)
const SLOT = { mercury: 'smoothstep(0, 0.3, mod(t, 6)) - smoothstep(2.7, 3, mod(t, 6))', mars: 'smoothstep(0, 0.3, mod(t, 6)) - smoothstep(2.7, 3, mod(t, 6))', venus: 'smoothstep(3, 3.3, mod(t, 6)) - smoothstep(4.2, 4.5, mod(t, 6))', earth: 'smoothstep(4.5, 4.8, mod(t, 6)) - smoothstep(5.7, 6, mod(t, 6))' };

export const scene = {
  kind: 'simulation', title: 'The solar system', lang: 'en',
  vars: [{ id: 'fast', label: 'Speed of time', min: 1, max: 30, init: 1, step: 1, unit: 'x' }],
  derived: [{ id: 'years', expr: 't*fast/8', label: 'Earth years', unit: 'y' }, { id: 'laps', expr: 't*fast/8/0.24', label: 'Mercury trips' }],
  assets: P.map((p) => ({ id: `cut_${p.key}`, type: 'crop', box: box(p), tight: true })),
  elements: [
    { id: 'sunGlow', type: 'shape', shape: 'circle', x: `${C.x} - (64 + 8*sin(t*2.2))`, y: `${C.y} - (64 + 8*sin(t*2.2))`, w: '128 + 16*sin(t*2.2)', fill: 'rgba(255,196,40,0.42)', glow: true, layer: 'under', z: -2 },
    { id: 'sunHalo', type: 'shape', shape: 'circle', x: `${C.x} - (46 + 5*sin(t*3.1 + 1))`, y: `${C.y} - (46 + 5*sin(t*3.1 + 1))`, w: '92 + 10*sin(t*3.1 + 1)', fill: 'rgba(255,150,30,0.35)', glow: true, layer: 'under', z: -1 },
    { id: 'sunSpark', type: 'particles', preset: 'sparkle', region: [C.x - 70, C.y - 70, C.x + 70, C.y + 70], rate: 14, color: '#ffb703' },
    // the orbits light up group by group
    ...P.map((p, i) => ({ id: `orb_${p.key}`, type: 'shape', shape: 'ellipse', x: C.x - p.a, y: C.y - p.a * FLAT, w: p.a * 2, h: p.a * 2 * FLAT, stroke: i < 4 ? '#ff9f1c' : '#4a7bd0', strokeW: 4, opacity: '0.55 + 0.3*sin(t*2 + ' + i + ')', glow: true, hidden: true, z: 1 })),
    // a short tail behind each inner planet shows how fast it goes
    ...inner.flatMap((p) => [0.12, 0.24, 0.36].map((lag, k) => ({ id: `tail_${p.key}_${k}`, type: 'shape', shape: 'circle', x: `${cx(p, lag)} - ${p.r * (0.8 - k * 0.18)}`, y: `${cy(p, lag)} - ${p.r * (0.8 - k * 0.18)}`, w: p.r * (1.6 - k * 0.36), fill: p.col, opacity: 0.5 - k * 0.14, hidden: true, z: 2 }))),
    // the printed planets themselves, cut out of the page and carried round
    ...P.map((p) => { const b = box(p); return { id: `pl_${p.key}`, type: 'sprite', asset: `cut_${p.key}`, x: `${cx(p, 0)} - ${(b[2] - b[0]) / 2}`, y: `${cy(p, 0)} - ${(b[3] - b[1]) / 2}`, w: b[2] - b[0], h: b[3] - b[1], z: 5, anim: [{ prop: 'scale', from: 1, to: 1.25, dur: 0.9, ease: 'back' }] }; }),
    // names that travel with the planets
    // outer names sit below their planet (Neptune's inside its orbit, clear of the notes at the top and of Saturn's name);
    // inner names sit outward from the Sun along the line through the planet, a few at a time so they never pile up
    ...outer.map((p) => ({ id: `nm_${p.key}`, type: 'label', text: p.name, x: cx(p, 0), y: p.key === 'neptune' ? `${cy(p, 0)} - ${p.r + 28}*sin(${ang(p, 0)})` : `${cy(p, 0)} + ${p.r + 28}`, size: 20, bg: '#fff9c4', hidden: true, z: 8, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.5 }] })),
    ...inner.map((p) => ({ id: `nm_${p.key}`, type: 'label', text: p.name, x: nx(p), y: ny(p), size: 18, bg: '#fff9c4', opacity: SLOT[p.key], hidden: true, z: 8, anim: [{ prop: 'scale', from: 0.6, to: 1, dur: 0.4, ease: 'back' }] })),
    { id: 'nm4_earth', type: 'label', text: 'Earth', x: nx(P[2]), y: ny(P[2]), size: 18, bg: '#fff9c4', hidden: true, z: 8, anim: [{ prop: 'opacity', from: 0, to: 1, dur: 0.5 }] },
    { id: 'nm4_mercury', type: 'label', text: 'Mercury', x: `${cx(P[0], 0)} + 66*cos(${MPHI})`, y: `${cy(P[0], 0)} + 46*sin(${MPHI})`, size: 18, bg: '#fff9c4', hidden: true, z: 8, anim: [{ prop: 'scale', from: 0.6, to: 1, dur: 0.4, ease: 'back' }] },
    { id: 'speedNote', type: 'label', text: 'Time runs {fast:0} times faster', x: 500, y: 372, size: 26, bg: '#dbe7f7', hidden: true, z: 9 },
    { id: 'yearNote', type: 'label', text: 'Earth years gone by: {years:0.1}', x: 300, y: 372, size: 26, bg: '#e2f5e3', hidden: true, z: 9 },
    { id: 'lapNote', type: 'label', text: 'Trips of Mercury: {laps:0.1}', x: 700, y: 372, size: 26, bg: '#ffe1e1', hidden: true, z: 9 },
    { id: 'earthRing', type: 'shape', shape: 'circle', x: `${cx(P[2], 0)} - 24`, y: `${cy(P[2], 0)} - 24`, w: 48, stroke: '#2a9d4b', strokeW: 5, opacity: '0.6 + 0.4*sin(t*5)', hidden: true, z: 6 },
    { id: 'mercRing', type: 'shape', shape: 'circle', x: `${cx(P[0], 0)} - 19`, y: `${cy(P[0], 0)} - 19`, w: 38, stroke: '#e63946', strokeW: 5, opacity: '0.6 + 0.4*sin(t*5 + 2)', hidden: true, z: 6 },
    { id: 'nepRing', type: 'shape', shape: 'circle', x: `${cx(P[7], 0)} - 28`, y: `${cy(P[7], 0)} - 28`, w: 56, stroke: '#4763c9', strokeW: 5, opacity: '0.6 + 0.4*sin(t*5)', hidden: true, z: 6 },
    { id: 'tryNote', type: 'label', text: 'Drag the slider. Watch Neptune.', x: 500, y: 372, size: 26, bg: '#fff9c4', hidden: true, z: 9 },
  ],
  steps: [
    { id: 's1', title: 'The Sun and its planets', narration: 'This is our solar system. The Sun is at the centre, and eight planets go round it. Watch the printed planets. They are moving now.', set: { fast: 1 }, hide: ['speedNote', 'yearNote', 'lapNote', 'tryNote', 'earthRing', 'mercRing', 'nepRing', 'nm4_earth', 'nm4_mercury', 'nm_neptune', 'orb_neptune'] },
    { id: 's2', title: 'The inner planets', narration: 'Mercury, Venus, Earth and Mars are close to the Sun. They are small and rocky, and they go round fast.', show: [...inner.map((p) => `orb_${p.key}`), ...inner.map((p) => `nm_${p.key}`), ...inner.flatMap((p) => [0, 1, 2].map((k) => `tail_${p.key}_${k}`))] },
    { id: 's3', title: 'The outer planets', narration: 'Jupiter, Saturn, Uranus and Neptune are giants, and they are far away. They move slowly. So time now runs twelve times faster.', set: { fast: 12 }, show: [...outer.map((p) => `orb_${p.key}`), ...outer.map((p) => `nm_${p.key}`), 'speedNote'], hide: [...inner.map((p) => `orb_${p.key}`), ...inner.map((p) => `nm_${p.key}`)] },
    { id: 's4', title: 'What is a year?', narration: 'One trip round the Sun is one year. While the Earth goes round once, Mercury goes round about four times.', set: { fast: 1 }, show: ['yearNote', 'lapNote', 'earthRing', 'mercRing', 'nm4_earth', 'nm4_mercury', 'orb_earth', 'orb_mercury'], hide: ['speedNote', ...outer.map((p) => `orb_${p.key}`), ...outer.map((p) => `nm_${p.key}`)] },
    { id: 's5', title: 'Your turn', narration: 'Now you try. Drag the slider to make time run faster, and watch Neptune. One trip takes it 165 Earth years.', set: { fast: 20 }, show: ['tryNote', 'nepRing', 'nm_neptune', 'orb_neptune'], hide: ['yearNote', 'lapNote', 'earthRing', 'mercRing', 'nm4_mercury', 'orb_mercury', 'orb_earth'] },
  ],
  interactions: [{ type: 'slider', var: 'fast', label: 'Speed of time' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s4', name: 'ding' }] },
};
