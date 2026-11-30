// Class 10 Science, page 92: Figure 5.10, the sectional view of the human heart, and Figure 5.11, the transport of
// oxygen and carbon dioxide. Blood runs as beads along the printed vessels and through the chambers of both figures:
// blue where it has little oxygen, red where it is rich in oxygen. The chambers flash as they contract, the atria
// first and then the ventricles, and each stage of the page's own account lights its printed labels as the voice
// names it. A slider sets how fast the heart beats (the page gives no numbers, so none are shown).
export const id = 'jesc1-05-014';
export const image = 'data/library/books/jesc1/ch05/p014.jpg';
export const where = { book: 'Science, class 10', printedPage: 92, figure: 'Figure 5.10 and Figure 5.11', what: 'the sectional view of the human heart, and the transport of oxygen and carbon dioxide' };

const f1 = (v) => Math.round(v * 10) / 10;
const BLUE = '#2f62d8', RED = '#e0262b';          // beads on the pale chambers of Figure 5.10
const BLUE11 = '#bcd6ff', RED11 = '#ffc9c9';      // beads on the strongly coloured vessels of Figure 5.11: pale, so they show

// ---- Figure 5.10, read off the enlarged grid (page units). The heart's right side is on the reader's left.
const H10 = {
  ra: { x: 219, y: 287, rx: 22, ry: 26 }, rv: { x: 268, y: 392, rx: 30, ry: 44 },
  la: { x: 343, y: 283, rx: 24, ry: 19 }, lv: { x: 360, y: 372, rx: 19, ry: 50 },
};
const P10 = {
  svc: [[222.9, 199], [222.9, 249.6], [224, 278]],                                    // vena cava from upper body, into the right atrium
  ivc: [[198, 313], [230, 313], [241, 320]],                                          // vena cava from lower body
  right: [[224, 280], [243.4, 322], [263.9, 346], [266, 392], [284.5, 376.4], [279, 328], [276.4, 287], [283, 262], [292, 241], [312, 237], [340.7, 226.4], [357, 222.9]], // right atrium, right ventricle, out to the pulmonary arteries
  left: [[378, 258.6], [367.5, 268.4], [347, 273.8], [339, 307.7], [352, 352], [358, 390], [321, 367.5], [308.6, 317.5], [292, 280], [268, 250], [262, 219], [270, 194]], // pulmonary veins, left atrium, left ventricle, out by the aorta
};
// ---- Figure 5.11
const H11 = {
  ra: { x: 234, y: 874, rx: 13, ry: 12 }, rv: { x: 247, y: 912, rx: 13, ry: 25 },
  la: { x: 296, y: 872, rx: 13, ry: 12 }, lv: { x: 287, y: 914, rx: 13, ry: 25 },
};
const P11 = {
  lungRed: [[250.4, 747.5], [273.6, 749.3], [295, 754.6], [311, 767], [318.2, 783.2], [320, 802.9], [318.2, 819], [311, 835], [302, 852.9], [296.8, 869]], // lung capillaries, pulmonary vein from lungs
  leftHeart: [[296.8, 869], [295, 878], [290, 916], [281, 892], [276.3, 858.2], [278, 845]],
  aorta: [[278, 845], [284.3, 836.8], [298.6, 832.3], [318.2, 834], [332.5, 844], [341.4, 858], [345.9, 877.9], [346.8, 913.6], [345, 949], [341.4, 985], [334.3, 1011.8], [323.6, 1031.4], [312.9, 1040.4], [295, 1045.7], [268.2, 1052.9]], // aorta, artery to body, body capillaries
  vein: [[268.2, 1052.9], [241.4, 1049.3], [214.6, 1042], [202, 1029.6], [195, 1002.9], [191.4, 967], [189.6, 931.4], [190.5, 860], [193.2, 842], [204, 836], [216.4, 835], [229, 842], [239.6, 860]], // body capillaries, vein, vena cava
  rightHeart: [[239.6, 860], [234, 876], [246.8, 916], [256, 890], [258.4, 863.6], [259.3, 849.3]],
  lungBlue: [[259.3, 849.3], [252, 835], [237.9, 824], [215, 812], [206, 800], [204.8, 788.6], [205.7, 774.3], [212.9, 761.8], [229, 752], [250.4, 747.5]], // pulmonary artery to lungs
};
// ---- the printed labels that light up at each stage: [x0, y0, x1, y1]
const LAB = {
  pv10: [416, 228, 527, 246], la10: [403, 272, 477, 292], pvLungs: [348, 795, 450, 822],          // stage 1: lungs to left atrium
  lv10: [420, 392, 504, 410], ao10: [251, 150, 288, 168], toBody: [368, 912, 421, 930],             // stage 2: left ventricle to the body
  ra10: [78, 268, 163, 287], vc10: [113, 205, 190, 252], vc11: [95, 835, 161, 853], // stage 3: body to right atrium
  rv10: [156, 372, 215, 403], pa10: [412, 195, 537, 214], paLungs: [98, 785, 194, 815],             // stage 4: right ventricle to lungs
};
const STAGE = { pv10: 1, la10: 1, pvLungs: 1, lv10: 2, ao10: 2, toBody: 2, ra10: 3, vc10: 3, vc11: 3, rv10: 4, pa10: 4, paLungs: 4 };

// ---- beads that run along a printed vessel: a polyline is cut into pieces short enough for one expression each
const GAP = 34;
function beads(name, P, color, size, maxSeg = 7) {
  const out = [];
  for (let start = 0, part = 0; start < P.length - 1; start += maxSeg, part++) {
    const Q = P.slice(start, start + maxSeg + 1);
    const segs = Q.slice(1).map((b, k) => { const a = Q[k]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, L }; });
    let cum = 0; segs.forEach((s) => { s.c = cum; cum += s.L; });
    const total = f1(cum), n = Math.max(1, Math.round(total / GAP));
    for (let i = 0; i < n; i++) {
      const S = `mod(fl + ${f1((i * total) / n)}, ${total})`;
      const term = (k) => segs.map((s) => { const d = (s.b[k] - s.a[k]) / s.L; return Math.abs(d) < 0.005 ? '' : ` + clamp(${S} - ${f1(s.c)}, 0, ${f1(s.L)})*${Number(d.toFixed(3))}`; }).join('');
      const x = `${Q[0][0]}${term(0)} - ${size / 2}`, y = `${Q[0][1]}${term(1)} - ${size / 2}`;
      if (x.length > 400 || y.length > 400) throw new Error(`${name}: expression too long, cut the path shorter`);
      out.push({ id: `${name}${part}_${i}`, type: 'shape', shape: 'circle', x, y, w: size, fill: color, z: 6 });
    }
  }
  return out;
}
// a chamber flashes and narrows while it contracts (s = sa for the atria, sv for the ventricles)
const flash = (id, c, s) => ({ id, type: 'shape', shape: 'ellipse', x: `${c.x} - ${c.rx}*(1 - 0.22*${s})`, y: `${c.y} - ${c.ry}*(1 - 0.22*${s})`, w: `${2 * c.rx}*(1 - 0.22*${s})`, h: `${2 * c.ry}*(1 - 0.22*${s})`, fill: 'rgba(255,205,40,0.85)', glow: true, opacity: `${s}`, z: 4 });
const labRing = (key) => { const [x0, y0, x1, y1] = LAB[key]; return { id: `lab_${key}`, type: 'shape', shape: 'rect', x: x0 - 3, y: y0 - 3, w: x1 - x0 + 6, h: y1 - y0 + 6, stroke: '#ffb703', strokeW: 3.5, fill: 'rgba(255,214,90,0.22)', opacity: '0.6 + 0.4*sin(t*5)', visible: `stage == ${STAGE[key]}`, z: 3 }; };

export const scene = {
  kind: 'simulation', title: 'Our pump: the heart', lang: 'en',
  vars: [
    { id: 'rate', label: 'How fast the heart beats', min: 1, max: 3, init: 2, step: 1 },
    { id: 'stage', label: 'Stage', min: 0, max: 4, init: 0, step: 1 },
  ],
  derived: [
    { id: 'fl', expr: '16*rate*t' },                                       // how far the blood has gone
    { id: 'ph', expr: 'mod(0.42*rate*t, 1)' },                             // where we are in one beat
    { id: 'sa', expr: '(ph < 0.16)*sin(pi*ph/0.16)' },                     // the atria contract
    { id: 'sv', expr: '(ph > 0.2)*(ph < 0.56)*sin(pi*(ph - 0.2)/0.36)' },  // then the ventricles
  ],
  assets: [],
  elements: [
    // the chambers of both figures, flashing in the order of a heartbeat
    flash('f10ra', H10.ra, 'sa'), flash('f10la', H10.la, 'sa'), flash('f10rv', H10.rv, 'sv'), flash('f10lv', H10.lv, 'sv'),
    flash('f11ra', H11.ra, 'sa'), flash('f11la', H11.la, 'sa'), flash('f11rv', H11.rv, 'sv'), flash('f11lv', H11.lv, 'sv'),
    // the printed labels of the stage the voice is naming
    ...Object.keys(LAB).map(labRing),
    // the blood: blue with little oxygen, red rich in oxygen
    ...beads('b10s', P10.svc, BLUE, 8),
    ...beads('b10i', P10.ivc, BLUE, 8),
    ...beads('b10r', P10.right, BLUE, 8),
    ...beads('b10l', P10.left, RED, 8),
    ...beads('b11a', P11.lungRed, RED11, 8),
    ...beads('b11b', P11.leftHeart, RED11, 8),
    ...beads('b11c', P11.aorta, RED11, 8),
    ...beads('b11d', P11.vein, BLUE11, 8),
    ...beads('b11e', P11.rightHeart, BLUE11, 8),
    ...beads('b11f', P11.lungBlue, BLUE11, 8),
  ],
  steps: [
    { id: 's1', title: 'Our pump: the heart', narration: 'The heart is a muscular organ, as big as our fist. It has different chambers, so that oxygen-rich blood, shown red, does not mix with blood containing carbon dioxide, shown blue.', set: { stage: 0, rate: 2 } },
    { id: 's2', title: 'Into the left atrium', narration: 'Oxygen-rich blood from the lungs comes to the thin-walled upper chamber of the heart on the left, the left atrium. The left atrium relaxes while it collects this blood.', set: { stage: 1 } },
    { id: 's3', title: 'Out to the body', narration: 'The left atrium contracts, and the left ventricle relaxes to receive the blood. When the muscular left ventricle contracts, the blood is pumped out to the body.', set: { stage: 2 } },
    { id: 's4', title: 'Back to the right atrium', narration: 'De-oxygenated blood comes from the body to the upper chamber on the right, the right atrium, as it relaxes.', set: { stage: 3 } },
    { id: 's5', title: 'To the lungs', narration: 'As the right atrium contracts, the right ventricle dilates and fills. The right ventricle then pumps the blood to the lungs for oxygenation.', set: { stage: 4 } },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to make the heart beat slower or faster. Watch the atria contract first, and then the ventricles.', set: { stage: 0, rate: 1 } },
  ],
  interactions: [{ type: 'slider', var: 'rate', label: 'How fast the heart beats' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [] },
};
