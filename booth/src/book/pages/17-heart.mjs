// Page: how the heart pumps blood. The printed heart beats: its two atria squeeze, then its two ventricles, the
// walls thicken as each chamber empties, and the white valves swing open and shut. Blood runs as beads along the
// printed vessels, blue to the lungs and red to the body, faster as the slider raises the heart rate. One step sends
// a yellow drop round both loops while each stage lights up, on the heart and on the small drawing of the two loops.
// Seen from the front, the heart's right side is on the reader's left.
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'heart';
const S = SUBJECTS.life;
const f1 = (v) => Number(v).toFixed(1);
const r1 = (v) => Math.round(v * 10) / 10;
const d = (P) => `M${P.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}`;
/** a smooth closed line through the points (Catmull-Rom) */
function smoothClosed(P, per = 5) {
  const out = [], n = P.length;
  for (let i = 0; i < n; i++) {
    const p0 = P[(i - 1 + n) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    for (let j = 0; j < per; j++) { const t = j / per, t2 = t * t, t3 = t2 * t; out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3))); }
  }
  return out;
}

// ---- colours
const BLUE = '#4f7fd0', RED = '#d8434a', BLUE_INK = '#22427a', RED_INK = '#7a1a1e';
const MUSCLE = '#eba59d', MUSCLE_INK = '#6b1f1f', MUSCLE_LIGHT = '#f4c3bb';

// ---- the four chambers: centre, half width, half height, how much narrower the bottom is
const CH = {
  ra: { cx: 252, cy: 712, rx: 60, ry: 56, k: 0.05, blood: BLUE, name: 'right atrium' },
  rv: { cx: 296, cy: 884, rx: 68, ry: 96, k: 0.2, rot: -8, blood: BLUE, name: 'right ventricle' },
  la: { cx: 505, cy: 690, rx: 56, ry: 44, k: 0.05, blood: RED, name: 'left atrium' },
  lv: { cx: 470, cy: 904, rx: 60, ry: 112, k: 0.3, rot: -18, blood: RED, name: 'left ventricle' },
};
const N = 22;
/** the outline of a chamber, `grow` units larger all round */
const chamber = (c, grow = 0) => Array.from({ length: N }, (_, i) => {
  const a = (i / N) * 2 * Math.PI, s = Math.sin(a), x = (c.rx + grow) * Math.cos(a) * (1 - c.k * Math.max(0, s)), y = (c.ry + grow) * s, r = ((c.rot || 0) * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
});

// ---- the vessels (centre lines) and their widths
const VW = 42;
const SVC = { x: 218, y0: 372, y1: 690 };                 // superior vena cava, into the top of the right atrium
const IVC = { x: 186, y0: 1062, y1: 740 };                // inferior vena cava, into the bottom of the right atrium
const PT = { x: 342, y0: 820, y1: 573 };                  // pulmonary trunk, up from the right ventricle
const PA_Y = 573, PA_L = 92, PA_R = 652;                  // its two branches, to the lungs on each side
const AO = { x: 400, y0: 830, top: 500, cx: 480, r: 80, end: 528 }; // aorta: up from the left ventricle, the arch, down to the body
const PV = [673, 711], PV_X = 652;                        // pulmonary veins, from the lungs into the left atrium
const archPts = (r = AO.r, n = 12) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI - (i / n) * Math.PI; return [AO.cx + r * Math.cos(a), AO.top - r * Math.sin(a)]; });

// ---- the valves: two hinges and which way the flaps hang when they are open
const VALVE = {
  tri: { xl: 240, xr: 300, y: 776, open: 'down', blood: BLUE },   // between the right atrium and the right ventricle
  mit: { xl: 470, xr: 530, y: 762, open: 'down', blood: RED },    // between the left atrium and the left ventricle
  pul: { xl: PT.x - 21, xr: PT.x + 21, y: 656, open: 'up', blood: BLUE },
  aor: { xl: AO.x - 21, xr: AO.x + 21, y: 672, open: 'up', blood: RED },
};
// a flap from hinge (x, y) of length h at angle a (radians, 0 = across the opening, positive = down the page)
const flap = (v, side, a) => { const h = (v.xr - v.xl) / 2, x = side ? v.xr : v.xl, dir = side ? -1 : 1; return [[x, v.y], [x + dir * h * Math.cos(a), v.y + h * Math.sin(a)]]; };
const OPEN_DOWN = 1.35, OPEN_UP = -1.35, SHUT_AV = 0.2, SHUT_SL = 0.3;

// ---- the heart's outline
const HEART = smoothClosed([[178, 672], [200, 638], [250, 626], [310, 632], [370, 630], [430, 630], [480, 622], [536, 618], [576, 634], [594, 676], [596, 740],
  [594, 820], [586, 900], [572, 970], [552, 1030], [528, 1068], [494, 1064], [430, 1044], [360, 1022], [292, 1002], [240, 984], [216, 946], [210, 880], [204, 812], [188, 774], [170, 740], [166, 702]], 4);

// ---- the small drawing of the two loops
const L = { x0: 690, y0: 372, x1: 930, y1: 830 };
const LB = { ra: [736, 566, 784, 610], la: [822, 566, 870, 610], rv: [736, 616, 784, 660], lv: [822, 616, 870, 660] };
const LX = { bodyUp: 714, toLung: 796, fromLung: 810, bodyDown: 916, lungTop: 432, bodyY: 742, ra: 588, rv: 638 };
const LUNG = { cx: 803, y0: 404, y1: 490 };

const tube = (P, w, fill, ink) => `<path d="${d(P)}" fill="none" stroke="${ink}" stroke-width="${w + 4}" stroke-linejoin="round"/><path d="${d(P)}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linejoin="round"/>`;
/** vessels that join: all the outlines first, then all the insides, so a joint shows no seam */
const tubes = (list, fill, ink) => list.map(([P, w]) => `<path d="${d(P)}" fill="none" stroke="${ink}" stroke-width="${w + 4}" stroke-linejoin="round"/>`).join('') + list.map(([P, w]) => `<path d="${d(P)}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linejoin="round"/>`).join('');
const arrowHead = (x, y, dir, fill, ink, s = 1) => { const P = { up: [[x - 30 * s, y + 4], [x, y - 26 * s], [x + 30 * s, y + 4]], down: [[x - 30 * s, y - 4], [x, y + 26 * s], [x + 30 * s, y - 4]], left: [[x + 4, y - 30 * s], [x - 26 * s, y], [x + 4, y + 30 * s]], right: [[x - 4, y - 30 * s], [x + 26 * s, y], [x - 4, y + 30 * s]] }[dir]; return `<path d="${d(P)}Z" fill="${fill}" stroke="${ink}" stroke-width="2" stroke-linejoin="round"/>`; };
const valveSvg = (v, a0, a1) => [flap(v, 0, a0), flap(v, 1, a1)].map((P) => `<path d="${d(P)}" stroke="#3a2a2a" stroke-width="8" stroke-linecap="round"/><path d="${d(P)}" stroke="#fffaf0" stroke-width="4.5" stroke-linecap="round"/>`).join('');
const cav = (c, grow = 0) => chamber(c, grow).map(([x, y]) => [c.cx + x, c.cy + y]);
const lungLobe = (side) => { const s = side ? 1 : -1, cx = LUNG.cx + s * 34; return smoothClosed([[cx - s * 22, LUNG.y0 + 10], [cx + s * 6, LUNG.y0], [cx + s * 26, LUNG.y0 + 30], [cx + s * 30, LUNG.y1 - 10], [cx + s * 10, LUNG.y1], [cx - s * 22, LUNG.y1 - 8], [cx - s * 26, LUNG.y0 + 40]], 4); };

const figure = `
<!-- vessels behind the heart -->
${tubes([[[[PT.x, PA_Y], [PA_L + 2, PA_Y]], VW - 6], [[[PT.x, PA_Y], [PA_R - 2, PA_Y]], VW - 6], [[[PT.x, PT.y0], [PT.x, PA_Y - 10]], VW]], BLUE, BLUE_INK)}${arrowHead(PA_L, PA_Y, 'left', BLUE, BLUE_INK, 0.8)}${arrowHead(PA_R, PA_Y, 'right', BLUE, BLUE_INK, 0.8)}
${tube([[SVC.x, SVC.y0], [SVC.x, SVC.y1]], VW, BLUE, BLUE_INK)}
${tube([[IVC.x, IVC.y0], [IVC.x, IVC.y1]], VW, BLUE, BLUE_INK)}
${tubes([...[0.66, 0.5, 0.34].map((f) => { const a = Math.PI * f, x = AO.cx + (AO.r + 8) * Math.cos(a), y = AO.top - (AO.r + 8) * Math.sin(a); return [[[x, y + 14], [x + (f - 0.5) * 50, 368]], 14]; }), [[[AO.x, AO.y0], [AO.x, AO.top], ...archPts().slice(1), [AO.cx + AO.r, AO.end - 2]], VW]], RED, RED_INK)}${arrowHead(AO.cx + AO.r, AO.end, 'down', RED, RED_INK, 0.8)}
${PV.map((y) => tube([[PV_X, y], [CH.la.cx, y]], 24, RED, RED_INK)).join('')}
<!-- the heart, cut open -->
<path d="${d(HEART)}Z" fill="${MUSCLE}" stroke="${MUSCLE_INK}" stroke-width="2.4" stroke-linejoin="round"/>
<path d="M190 720 Q196 670 240 652 M530 640 Q568 650 574 700 M222 960 Q260 990 320 1000 M480 1040 Q520 1010 540 950" fill="none" stroke="${MUSCLE_LIGHT}" stroke-width="5" stroke-linecap="round"/>
<!-- the channels inside: through the valves and out to the arteries -->
<rect x="${VALVE.tri.xl}" y="${CH.ra.cy + 20}" width="${VALVE.tri.xr - VALVE.tri.xl}" height="${CH.rv.cy - CH.rv.ry - CH.ra.cy + 10}" fill="${BLUE}"/>
<rect x="${VALVE.mit.xl}" y="${CH.la.cy + 20}" width="${VALVE.mit.xr - VALVE.mit.xl}" height="${CH.lv.cy - CH.lv.ry - CH.la.cy + 26}" fill="${RED}"/>
<path d="M${PT.x - 21} 640 L${PT.x - 21} 818 L${CH.rv.cx + 20} 870 L${CH.rv.cx + 50} 850 L${PT.x + 21} 818 L${PT.x + 21} 640 Z" fill="${BLUE}"/>
<path d="M${AO.x - 21} 640 L${AO.x - 21} 830 L${CH.lv.cx - 20} 880 L${CH.lv.cx + 10} 850 L${AO.x + 21} 812 L${AO.x + 21} 640 Z" fill="${RED}"/>
${Object.values(CH).map((c) => `<path d="${d(cav(c))}Z" fill="${c.blood}" stroke="${MUSCLE_INK}" stroke-width="1.6" stroke-linejoin="round"/>`).join('')}
<path d="M366 800 Q372 900 380 1010" fill="none" stroke="#c97b73" stroke-width="2" stroke-dasharray="5 5"/>
${valveSvg(VALVE.tri, OPEN_DOWN, OPEN_DOWN)}${valveSvg(VALVE.mit, OPEN_DOWN, OPEN_DOWN)}${valveSvg(VALVE.pul, SHUT_SL, SHUT_SL)}${valveSvg(VALVE.aor, SHUT_SL, SHUT_SL)}
<!-- labels -->
${tag(80, 700, 'right', 'font-weight="700"')}${tag(80, 722, 'atrium', 'font-weight="700"')}<path d="M144 712 H186" stroke="#1c1c1c" stroke-width="1.2"/>
${tag(232, 1046, 'right ventricle', 'font-weight="700"')}<path d="M280 1030 L282 990" stroke="#1c1c1c" stroke-width="1.2"/>
${tag(455, 612, 'left atrium', 'font-weight="700"')}
${tag(556, 1000, 'left ventricle', 'font-weight="700"')}<path d="M552 994 L506 976" stroke="#1c1c1c" stroke-width="1.2"/>
${tag(252, 404, 'superior')}${tag(252, 426, 'vena cava')}
${tag(IVC.x, 1084, 'inferior vena cava', 'text-anchor="middle"')}
${tag(80, 622, 'to the lungs', 'font-size="17"')}
${tag(574, 622, 'to the lungs', 'font-size="17"')}
${tag(432, 522, 'pulmonary', 'font-size="17"')}${tag(432, 542, 'artery', 'font-size="17"')}
${tag(594, 478, 'aorta', 'font-weight="700"')}${tag(594, 500, 'to the', 'font-size="17"')}${tag(594, 520, 'body', 'font-size="17"')}
${tag(604, 748, 'pulmonary', 'font-size="17"')}${tag(604, 768, 'veins, from', 'font-size="17"')}${tag(604, 788, 'the lungs', 'font-size="17"')}
${tag(390, 1120, 'Seen from the front: the heart’s right side is on your left.', 'text-anchor="middle" font-style="italic" font-size="17"')}

<!-- the two loops -->
<rect x="${L.x0}" y="${L.y0}" width="${L.x1 - L.x0}" height="${L.y1 - L.y0}" fill="${S.wash}" stroke="${S.ink}" stroke-width="1.5"/>
${tag(L.x0 + 12, L.y0 + 24, 'TWO LOOPS', `font-weight="700" font-size="16" letter-spacing="1.5" fill="${S.ink}"`)}
${[0, 1].map((s) => `<path d="${d(lungLobe(s))}Z" fill="#f6c9cf" stroke="#8a3d4a" stroke-width="1.8"/>`).join('')}
<path d="M${LX.toLung} ${LUNG.y1 + 4} V${LX.lungTop}" stroke="${BLUE_INK}" stroke-width="6"/><path d="M${LX.toLung} ${LUNG.y1 + 4} V${LX.lungTop}" stroke="${BLUE}" stroke-width="3.5"/>
<path d="M${LX.toLung} ${LX.lungTop} H${LX.fromLung}" stroke="#8a4fa0" stroke-width="4"/>
${tube([[LX.ra === 0 ? 0 : LB.rv[2], LX.rv], [LX.toLung, LX.rv], [LX.toLung, LUNG.y1 + 4]], 6, BLUE, BLUE_INK)}
${tube([[LX.fromLung, LX.lungTop], [LX.fromLung, LX.ra], [LB.la[0], LX.ra]], 6, RED, RED_INK)}
${tube([[LB.lv[2], LX.rv], [LX.bodyDown, LX.rv], [LX.bodyDown, LX.bodyY]], 6, RED, RED_INK)}
${tube([[LX.bodyUp, LX.bodyY], [LX.bodyUp, LX.ra], [LB.ra[0], LX.ra]], 6, BLUE, BLUE_INK)}
<rect x="724" y="716" width="182" height="54" rx="12" fill="#fde7d3" stroke="#8a5a3a" stroke-width="1.6"/>
<path d="M${LX.bodyDown} ${LX.bodyY} H860 q-8 -12 -16 0 q-8 12 -16 0 H770 q-8 -12 -16 0 q-8 12 -16 0 H${LX.bodyUp}" fill="none" stroke="#8a4fa0" stroke-width="4"/>
${Object.entries(LB).map(([k, [x0, y0, x1, y1]]) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" rx="6" fill="${k[0] === 'r' ? BLUE : RED}" stroke="${MUSCLE_INK}" stroke-width="1.6"/>${tag((x0 + x1) / 2, y0 + 29, k.toUpperCase(), 'text-anchor="middle" font-weight="700" font-size="17" fill="#fff"')}`).join('')}
${tag(803, 764, 'body', 'text-anchor="middle" font-weight="700" font-size="17"')}
${tag(868, 452, 'lungs', 'font-weight="700" font-size="16"')}
${tag(803, 694, 'heart', 'text-anchor="middle" font-weight="700" font-size="16"')}
${tag(810, 800, 'In one round, blood goes', 'text-anchor="middle" font-size="15"')}${tag(810, 818, 'through the heart twice.', 'text-anchor="middle" font-size="15"')}

<!-- numbers -->
<rect x="${L.x0}" y="842" width="240" height="206" fill="#fff" stroke="${S.ink}" stroke-width="1.5"/>
${[['BEATS A MINUTE', 1], ['at rest: about 70', 0], ['running: 150 to 180', 0], ['BLOOD PUMPED', 1], ['one beat: about 70 mL', 0], ['a minute: 70 × 70 mL', 0], ['= 4.9 L, about 5 litres', 0], ['ONE BEAT TAKES', 1], ['60 s ÷ beats a minute', 0], ['at rest: 60 ÷ 70 = 0.86 s', 0]].map(([s, b], i) => tag(L.x0 + 12, 864 + i * 19.4 + (b && i ? 3 : 0), s, b ? `font-weight="700" font-size="13.5" letter-spacing="1.2" fill="${S.ink}"` : 'font-size="15"')).join('')}
<!-- key -->
<rect x="${L.x0}" y="1058" width="240" height="90" fill="#fff" stroke="${S.ink}" stroke-width="1.5"/>
<rect x="${L.x0 + 12}" y="1068" width="26" height="15" fill="${BLUE}" stroke="${BLUE_INK}"/>${tag(L.x0 + 48, 1081, 'blood, little oxygen', 'font-size="15"')}
<rect x="${L.x0 + 12}" y="1093" width="26" height="15" fill="${RED}" stroke="${RED_INK}"/>${tag(L.x0 + 48, 1106, 'blood, much oxygen', 'font-size="15"')}
<path d="M${L.x0 + 15} 1118 l9 18 M${L.x0 + 35} 1118 l-9 18" stroke="#3a2a2a" stroke-width="6" stroke-linecap="round"/><path d="M${L.x0 + 15} 1118 l9 18 M${L.x0 + 35} 1118 l-9 18" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"/>
${tag(L.x0 + 48, 1133, 'valve: one way only', 'font-size="15"')}
`;

export const head = {
  n: 17, subject: 'life', chapter: 'Life processes', title: 'How the heart pumps blood',
  intro: 'The <b>human heart</b> is a pump made of muscle. It has four rooms, called <b>chambers</b>. Blood with little oxygen (blue) comes from the body. The heart sends it to the lungs, where it takes in oxygen (red). Then the heart pumps it out to the whole body.',
  caption: 'The human heart, cut open and seen from the front, and the two loops of the blood', captionY: 1176,
  think: 'Your heart beats about 70 times a minute. About how many times does it beat in one hour?', thinkY: 1204, thinkH: 100,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const pts = (P) => P.map(([x, y]) => [r1(x), r1(y)]);
// a chamber that squeezes: every point moves towards the middle by the factor q
const squeeze = (c, q) => chamber(c).map(([x, y]) => [`${c.cx}+${r1(x)}*${q}`, `${c.cy}+${r1(y)}*${q}`]);
const Q = { ra: 'qa', la: 'qa', rv: 'qv', lv: 'qv' };
// a valve flap that swings between shut and open as `open` goes from 0 to 1
const flapEl = (key, side) => {
  const v = VALVE[key], h = (v.xr - v.xl) / 2, x = side ? v.xr : v.xl, dir = side ? -1 : 1;
  const a = v.open === 'down' ? `(${SHUT_AV}+${r1(OPEN_DOWN - SHUT_AV)}*av)` : `(${SHUT_SL}-${r1(SHUT_SL - OPEN_UP)}*sl)`;
  return { id: `flap_${key}${side}`, type: 'shape', shape: 'line', points: [[x, v.y], [`${x}+${dir * h}*cos(${a})`, `${v.y}+${h}*sin(${a})`]], stroke: '#fffaf0', strokeW: 6, z: 14 };
};
// covers the printed flaps, so only the moving ones are seen
const valveCover = (key) => { const v = VALVE[key], h = (v.xr - v.xl) / 2 + 3, up = v.open === 'up'; return { id: `vcov_${key}`, type: 'shape', shape: 'polygon', points: [[v.xl + 4, up ? v.y - h : v.y - 3], [v.xr - 4, up ? v.y - h : v.y - 3], [v.xr - 4, up ? v.y + 14 : v.y + h + 3], [v.xl + 4, up ? v.y + 14 : v.y + h + 3]], fill: v.blood, z: 12 }; };

const ARCH = pts(archPts());
const FLOW = {
  svc: [[SVC.x, SVC.y0 + 4], [SVC.x, 668], [CH.ra.cx - 6, CH.ra.cy - 6]],
  ivc: [[IVC.x, IVC.y0 - 4], [IVC.x, 760], [CH.ra.cx - 20, CH.ra.cy + 14]],
  right: [[CH.ra.cx + 2, CH.ra.cy], [270, VALVE.tri.y + 4], [CH.rv.cx - 4, CH.rv.cy + 10], [PT.x, 810], [PT.x, PA_Y], [PA_R - 6, PA_Y]],
  paR: [[CH.rv.cx + 6, CH.rv.cy - 20], [PT.x, 810], [PT.x, PA_Y], [PA_L + 6, PA_Y]],
  left: [[PV_X, PV[0]], [560, PV[0]], [CH.la.cx, CH.la.cy], [500, VALVE.mit.y + 4], [CH.lv.cx - 6, CH.lv.cy + 10], [AO.x, 820], ...ARCH, [AO.cx + AO.r, AO.end]],
  pv2: [[PV_X, PV[1]], [560, PV[1]], [CH.la.cx + 10, CH.la.cy + 10]],
  sBodyIn: [[796, LX.bodyY], [LX.bodyUp, LX.bodyY], [LX.bodyUp, LX.ra], [LB.ra[0] + 10, LX.ra]],
  sToLung: [[LB.rv[2] - 10, LX.rv], [LX.toLung, LX.rv], [LX.toLung, LX.lungTop]],
  sFromLung: [[LX.fromLung, LX.lungTop], [LX.fromLung, LX.ra], [LB.la[0] + 10, LX.ra]],
  sBodyOut: [[LB.lv[2] - 10, LX.rv], [LX.bodyDown, LX.rv], [LX.bodyDown, LX.bodyY], [812, LX.bodyY]],
};
const SPEED = { svc: 'k*0.8', ivc: 'k*0.8', pv2: 'k*0.6', right: 'k*(0.35+1.3*sa+2*sv)', left: 'k*(0.35+1.3*sa+2.2*sv)', paR: 'k*(0.2+2.4*sv)', sBodyIn: 'k*0.7', sToLung: 'k*(0.3+1.6*sv)', sFromLung: 'k*0.7', sBodyOut: 'k*(0.3+1.6*sv)' };
const flows = Object.entries(FLOW).map(([fid, P]) => ({ id: `flow_${fid}`, type: 'particles', preset: 'bubbles', path: pts(P), rate: 30, speed: SPEED[fid], color: /^(svc|ivc|right|paR|sBodyIn|sToLung)$/.test(fid) ? '#2c5fc4' : '#e0262b', z: 16 }));
flows.forEach((f) => { f.preset = 'electrons'; });

// the journey of one drop, in fractions of one round of DROP seconds
const DROP = 10;
const MAIN = [[0, IVC.x, IVC.y0 - 10], [0.07, IVC.x, 772], [0.11, CH.ra.cx, CH.ra.cy], [0.16, 270, VALVE.tri.y + 4], [0.21, CH.rv.cx, CH.rv.cy], [0.25, PT.x, 800], [0.29, PT.x, PA_Y], [0.34, PA_R - 14, PA_Y], [0.5, PV_X - 8, 692], [0.56, CH.la.cx, 692], [0.61, 500, VALVE.mit.y + 4], [0.66, CH.lv.cx, CH.lv.cy], [0.7, AO.x, 800], [0.74, AO.x, AO.top], ...ARCH.slice(1).map((p, i, a) => [r1(0.74 + (0.12 * (i + 1)) / a.length), ...p]), [0.88, AO.cx + AO.r, AO.end + 6], [0.999, AO.cx + AO.r, AO.end + 6], [1, IVC.x, IVC.y0 - 10]];
const SIDE = [[0, 760, LX.bodyY], [0.04, LX.bodyUp, LX.bodyY], [0.08, LX.bodyUp, LX.ra], [0.11, 760, LX.ra], [0.21, 760, LX.rv], [0.25, LX.toLung, LX.rv], [0.35, LX.toLung, LX.lungTop], [0.42, (LX.toLung + LX.fromLung) / 2, LX.lungTop - 6], [0.5, LX.fromLung, LX.lungTop], [0.53, LX.fromLung, LX.ra], [0.56, 846, LX.ra], [0.66, 846, LX.rv], [0.72, LX.bodyDown, LX.rv], [0.8, LX.bodyDown, LX.bodyY], [0.88, 880, LX.bodyY], [1, 760, LX.bodyY]];
const keysOf = (P, k, off) => P.map((p) => ({ t: p[0], v: r1(p[k] - off) }));
const pulse = (on, off) => [{ t: 0, v: 0 }, { t: Math.max(0.001, on - 0.02), v: 0 }, { t: on, v: 1 }, { t: off, v: 1 }, { t: Math.min(0.999, off + 0.03), v: 0 }, { t: 1, v: 0 }];
const ring = (rid, c, on, off) => ({ id: rid, type: 'shape', shape: 'ellipse', x: c.cx - c.rx - 10, y: c.cy - c.ry - 10, w: 2 * c.rx + 20, h: 2 * c.ry + 20, stroke: '#ffd23f', strokeW: 8, glow: true, hidden: true, z: 15, anim: [{ prop: 'opacity', keys: pulse(on, off), dur: DROP, loop: true, ease: 'linear' }] });
const boxRing = (rid, [x0, y0, x1, y1], on, off) => ({ id: rid, type: 'shape', shape: 'rect', x: x0 - 8, y: y0 - 8, w: x1 - x0 + 16, h: y1 - y0 + 16, stroke: '#ffd23f', strokeW: 7, glow: true, hidden: true, z: 15, anim: [{ prop: 'opacity', keys: pulse(on, off), dur: DROP, loop: true, ease: 'linear' }] });

const TRACE_R = pts([[IVC.x, IVC.y0], [IVC.x, 770], [CH.ra.cx, CH.ra.cy], [270, VALVE.tri.y], [CH.rv.cx, CH.rv.cy], [PT.x, 810], [PT.x, PA_Y], [PA_L, PA_Y]]);
const TRACE_L = pts([[PV_X, 692], [CH.la.cx, 692], [500, VALVE.mit.y], [CH.lv.cx, CH.lv.cy], [AO.x, 810], ...archPts(), [AO.cx + AO.r, AO.end]]);
const LATER = ['phaseA', 'phaseV', 'phaseR', 'slowNote', 'traceR', 'traceL', 'sTraceR', 'sTraceL', 'nmRA', 'nmRV', 'nmLA', 'nmLV', 'lungGlow', 'drop', 'dropHalo', 'sDrop', 'rgRA', 'rgRV', 'rgLA', 'rgLV', 'rgLung', 'rgBody', 'runNote', 'tryNote', 'beatNote', 'litNote'];
const except = (...keep) => LATER.filter((x) => !keep.includes(x));
// the notes keep off the printed line under the heart and the caption: the stages of a beat sit above the drawing
// (the slow-motion note in the clear corner left of the superior vena cava), the beat numbers in the clear strip left of the inferior vena cava
const NOTE_Y = 352, LEFT_X = 114, TOP = { x: 660, y: 352 }, SLOW = { x: 128, y: 470 };

export const scene = {
  kind: 'simulation', title: 'How the heart pumps blood', lang: 'en',
  vars: [
    { id: 'bpm', label: 'Heart rate', min: 60, max: 180, init: 70, step: 1, unit: 'beats a minute' },
    { id: 'slow', label: 'Slow motion', min: 1, max: 4, init: 1, step: 1 },
  ],
  derived: [
    { id: 'k', expr: 'bpm/70/slow' },
    { id: 'ph', expr: 'mod(t*bpm/60/slow, 1)' },
    { id: 'sa', expr: '(ph<0.14)*sin(pi*ph/0.14)' },
    { id: 'sv', expr: '(ph>0.16)*(ph<0.52)*sin(pi*(ph-0.16)/0.36)' },
    { id: 'qa', expr: '1-0.24*sa' },
    { id: 'qv', expr: '1-0.3*sv' },
    { id: 'av', expr: '1-smoothstep(0.15,0.18,ph)*(1-smoothstep(0.5,0.55,ph))' },
    { id: 'sl', expr: 'smoothstep(0.17,0.21,ph)*(1-smoothstep(0.49,0.53,ph))' },
    { id: 'L', expr: 'bpm*0.07', label: 'Blood pumped in a minute', unit: 'L' },
    { id: 'secs', expr: '60/bpm', label: 'Time for one beat', unit: 's' },
  ],
  assets: [],
  elements: [
    // the whole heart glows a little each time the ventricles squeeze
    { id: 'beatGlow', type: 'shape', shape: 'polygon', points: pts(HEART.filter((_, i) => i % 2 === 0)), fill: 'rgba(255,90,90,0.55)', glow: true, opacity: '0.15+0.85*sv', layer: 'under', z: -5 },
    // the chambers: the muscle round each, then its blood, which shrinks as the chamber squeezes
    ...Object.entries(CH).map(([key, c]) => ({ id: `wall_${key}`, type: 'shape', shape: 'polygon', points: pts(cav(c, 3)), fill: '#d9857c', z: 10 })),
    ...Object.entries(CH).map(([key, c]) => ({ id: `blood_${key}`, type: 'shape', shape: 'polygon', points: squeeze(c, Q[key]), fill: c.blood, z: 11 })),
    ...Object.entries(CH).map(([key, c]) => ({ id: `flash_${key}`, type: 'shape', shape: 'polygon', points: squeeze(c, Q[key]), fill: 'rgba(255,236,170,0.7)', glow: true, opacity: key[1] === 'a' ? 'sa' : 'sv', z: 13 })),
    // the valves
    ...Object.keys(VALVE).map(valveCover),
    ...Object.keys(VALVE).flatMap((key) => [flapEl(key, 0), flapEl(key, 1)]),
    // the blood itself
    ...flows,
    // the stages of one beat
    { id: 'phaseA', type: 'label', text: '1. The two atria squeeze', x: TOP.x, y: NOTE_Y, size: 20, bg: '#fff9c4', visible: 'ph<0.16', hidden: true, z: 30 },
    { id: 'phaseV', type: 'label', text: '2. The two ventricles squeeze', x: TOP.x, y: NOTE_Y, size: 20, bg: '#ffe1e1', visible: 'ph>=0.16 && ph<0.53', hidden: true, z: 30 },
    { id: 'phaseR', type: 'label', text: '3. The heart relaxes and fills', x: TOP.x, y: NOTE_Y, size: 20, bg: '#e2f5e3', visible: 'ph>=0.53', hidden: true, z: 30 },
    { id: 'slowNote', type: 'label', text: 'Slowed down {slow:0} times', x: SLOW.x, y: SLOW.y, size: 18, maxW: 110, bg: '#dbe7f7', hidden: true, z: 30 },
    // the right side and the left side
    { id: 'traceR', type: 'path', points: TRACE_R, stroke: '#7fb2ff', strokeW: 14, opacity: '0.55+0.2*sin(t*4)', hidden: true, z: 9 },
    { id: 'traceL', type: 'path', points: TRACE_L, stroke: '#ff8a8a', strokeW: 14, opacity: '0.55+0.2*sin(t*4)', hidden: true, z: 9 },
    { id: 'sTraceR', type: 'path', points: pts([[LX.bodyUp, LX.bodyY], [LX.bodyUp, LX.ra], [760, LX.ra], [760, LX.rv], [LX.toLung, LX.rv], [LX.toLung, LX.lungTop]]), stroke: '#ffd23f', strokeW: 9, opacity: 0.7, hidden: true, z: 17 },
    { id: 'sTraceL', type: 'path', points: pts([[LX.fromLung, LX.lungTop], [LX.fromLung, LX.ra], [846, LX.ra], [846, LX.rv], [LX.bodyDown, LX.rv], [LX.bodyDown, LX.bodyY]]), stroke: '#ffd23f', strokeW: 9, opacity: 0.7, hidden: true, z: 17 },
    { id: 'lungGlow', type: 'shape', shape: 'ellipse', x: LUNG.cx - 74, y: LUNG.y0 - 10, w: 148, h: LUNG.y1 - LUNG.y0 + 20, fill: 'rgba(255,120,140,0.55)', glow: true, opacity: '0.5+0.4*sin(t*2)', hidden: true, z: 8 },
    { id: 'nmRA', type: 'label', text: 'right atrium', x: 118, y: 770, size: 22, bg: '#dbe7f7', hidden: true, z: 30, anim: [{ prop: 'scale', from: 0.4, to: 1, dur: 0.5, ease: 'back' }] },
    { id: 'nmRV', type: 'label', text: 'right ventricle', x: 140, y: 960, size: 22, bg: '#dbe7f7', hidden: true, z: 30, anim: [{ prop: 'scale', from: 0.4, to: 1, dur: 0.5, delay: 0.6, ease: 'back' }] },
    { id: 'nmLA', type: 'label', text: 'left atrium', x: 618, y: 652, size: 22, bg: '#ffe1e1', hidden: true, z: 30, anim: [{ prop: 'scale', from: 0.4, to: 1, dur: 0.5, ease: 'back' }] },
    { id: 'nmLV', type: 'label', text: 'left ventricle', x: 612, y: 900, size: 22, bg: '#ffe1e1', hidden: true, z: 30, anim: [{ prop: 'scale', from: 0.4, to: 1, dur: 0.5, delay: 0.6, ease: 'back' }] },
    // one drop round both loops; each stage lights up as the drop reaches it
    ring('rgRA', CH.ra, 0.08, 0.17), ring('rgRV', CH.rv, 0.17, 0.27), ring('rgLA', CH.la, 0.52, 0.62), ring('rgLV', CH.lv, 0.62, 0.72),
    { id: 'rgLung', type: 'shape', shape: 'ellipse', x: LUNG.cx - 78, y: LUNG.y0 - 14, w: 156, h: LUNG.y1 - LUNG.y0 + 28, stroke: '#ffd23f', strokeW: 7, glow: true, hidden: true, z: 15, anim: [{ prop: 'opacity', keys: pulse(0.33, 0.5), dur: DROP, loop: true, ease: 'linear' }] },
    boxRing('rgBody', [724, 716, 906, 770], 0.86, 0.97),
    { id: 'dropHalo', type: 'shape', shape: 'circle', x: 0, y: 0, w: 52, fill: 'rgba(255,214,60,0.6)', glow: true, hidden: true, z: 18, anim: [{ prop: 'x', keys: keysOf(MAIN, 1, 26), dur: DROP, loop: true, ease: 'linear' }, { prop: 'y', keys: keysOf(MAIN, 2, 26), dur: DROP, loop: true, ease: 'linear' }, { prop: 'opacity', keys: [{ t: 0, v: 0 }, { t: 0.02, v: 1 }, { t: 0.33, v: 1 }, { t: 0.35, v: 0 }, { t: 0.5, v: 0 }, { t: 0.52, v: 1 }, { t: 0.87, v: 1 }, { t: 0.89, v: 0 }, { t: 1, v: 0 }], dur: DROP, loop: true, ease: 'linear' }] },
    { id: 'drop', type: 'shape', shape: 'circle', x: 0, y: 0, w: 26, fill: '#ffd23f', stroke: '#ffffff', strokeW: 4, hidden: true, z: 19, anim: [{ prop: 'x', keys: keysOf(MAIN, 1, 13), dur: DROP, loop: true, ease: 'linear' }, { prop: 'y', keys: keysOf(MAIN, 2, 13), dur: DROP, loop: true, ease: 'linear' }, { prop: 'opacity', keys: [{ t: 0, v: 0 }, { t: 0.02, v: 1 }, { t: 0.33, v: 1 }, { t: 0.35, v: 0 }, { t: 0.5, v: 0 }, { t: 0.52, v: 1 }, { t: 0.87, v: 1 }, { t: 0.89, v: 0 }, { t: 1, v: 0 }], dur: DROP, loop: true, ease: 'linear' }] },
    { id: 'sDrop', type: 'shape', shape: 'circle', x: 0, y: 0, w: 20, fill: '#ffd23f', stroke: '#ffffff', strokeW: 3.5, hidden: true, z: 19, anim: [{ prop: 'x', keys: keysOf(SIDE, 1, 10), dur: DROP, loop: true, ease: 'linear' }, { prop: 'y', keys: keysOf(SIDE, 2, 10), dur: DROP, loop: true, ease: 'linear' }] },
    // notes
    { id: 'bpmNote', type: 'label', text: '{bpm:0} beats a minute', x: LEFT_X, y: 850, size: 20, maxW: 100, bg: '#ffe1e1', z: 30 },
    { id: 'litNote', type: 'label', text: '{bpm:0} × 70 mL = {L:0.1} litres a minute', x: TOP.x, y: TOP.y, size: 22, bg: '#fff9c4', hidden: true, z: 30 },
    { id: 'beatNote', type: 'label', text: 'one beat: {secs:0.01} s', x: LEFT_X, y: 982, size: 20, maxW: 100, bg: '#dbe7f7', hidden: true, z: 30 },
    { id: 'runNote', type: 'label', text: 'Running: the muscles need more oxygen', x: TOP.x, y: TOP.y, size: 24, bg: '#fff9c4', hidden: true, z: 30, anim: [{ prop: 'scale', from: 0.5, to: 1, dur: 0.5, ease: 'back' }, { prop: 'opacity', keys: [{ t: 0, v: 1 }, { t: 0.88, v: 1 }, { t: 1, v: 0 }], dur: 4.5, ease: 'linear' }] },
    { id: 'tryNote', type: 'label', text: 'Drag the slider: rest to running', x: TOP.x, y: TOP.y, size: 24, bg: '#e2f5e3', hidden: true, z: 31, anim: [{ prop: 'opacity', keys: [{ t: 0, v: 0 }, { t: 0.88, v: 0 }, { t: 1, v: 1 }], dur: 4.5, ease: 'linear' }] },
  ],
  steps: [
    { id: 's1', title: 'A pump made of muscle', narration: 'This is the human heart. It is a pump made of muscle. At rest it beats about seventy times a minute, and it pumps about five litres of blood every minute.', set: { bpm: 70, slow: 1 }, show: ['litNote'], hide: except('litNote') },
    { id: 's2', title: 'One beat, slowly', narration: 'Here is one beat, slowed down. First the two upper chambers, the atria, squeeze. Then the two lower chambers, the ventricles, squeeze hard. The valves shut, so blood cannot flow back.', set: { slow: 4 }, show: ['phaseA', 'phaseV', 'phaseR', 'slowNote'], hide: ['litNote', 'bpmNote'] },
    { id: 's3', title: 'The right side', narration: 'Blue blood, with little oxygen, comes back from the body into the right atrium. The right ventricle pumps it to the lungs. There it takes in oxygen and turns red.', set: { slow: 2 }, show: ['traceR', 'sTraceR', 'nmRA', 'nmRV', 'lungGlow', 'bpmNote'], hide: ['phaseA', 'phaseV', 'phaseR'] },
    { id: 's4', title: 'The left side', narration: 'Red blood comes back from the lungs into the left atrium. The left ventricle has the thickest wall. It pumps the blood out through the aorta to the whole body.', show: ['traceL', 'sTraceL', 'nmLA', 'nmLV'], hide: ['traceR', 'sTraceR', 'nmRA', 'nmRV', 'lungGlow'] },
    { id: 's5', title: 'Two loops', narration: 'Follow the yellow drop: body, right side, lungs, left side, and back to the body. In one round it goes through the heart twice. This is called double circulation.', show: ['drop', 'dropHalo', 'sDrop', 'rgRA', 'rgRV', 'rgLA', 'rgLV', 'rgLung', 'rgBody'], hide: ['traceL', 'sTraceL', 'nmLA', 'nmLV', 'slowNote'] },
    { id: 's6', title: 'When you run', narration: 'When you run, your muscles need more oxygen, so the heart beats faster. Now you try. Drag the slider from rest to running, and watch the beat and the blood speed up.', set: { bpm: 150, slow: 1 }, show: ['runNote', 'beatNote', 'tryNote'], hide: ['drop', 'dropHalo', 'sDrop', 'rgRA', 'rgRV', 'rgLA', 'rgLV', 'rgLung', 'rgBody'] },
  ],
  interactions: [{ type: 'slider', var: 'bpm', label: 'Heart rate (beats a minute)' }],
  audio: { narrator: { style: 'warm, clear teacher' }, ambience: 'heartbeat', sfx: [{ on: 'step:s2', name: 'chime' }, { on: 'step:s5', name: 'sparkle' }, { on: 'step:s6', name: 'ding' }] },
};
