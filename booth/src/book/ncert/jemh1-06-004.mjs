// Class 10 Mathematics, printed page 76: Activity 1 and Fig. 6.4, the lighted bulb, the cardboard ABCD and its shadow
// A'B'C'D' on the table. Rays of light run from the bulb through the corners of the cardboard to the corners of the
// shadow; the shadow lights up; an outline of ABCD slides down the rays and grows into the shadow: same shape, larger size.
export const id = 'jemh1-06-004';
export const image = 'data/library/books/jemh1/ch06/p004.jpg';
export const where = { book: 'Mathematics, class 10', printedPage: 76, figure: 'Fig. 6.4', what: 'a bulb, a cardboard quadrilateral ABCD and its shadow A′B′C′D′' };

// ---- read off the scan (enlarged grid 560,400 – 860,800, and the dark pixels of the edges) ----
// the cardboard ABCD: the inner face of the board (top edge y 656, bottom edge y 677)
const CARD = { A: [658.6, 656], B: [730.0, 656], C: [750.0, 677], D: [641.4, 677] };
// the shadow A'B'C'D' on the table (the blue shape: top edge y 718, bottom edge y 751)
const SHAD = { A: [644.6, 718], B: [738.1, 718], C: [766.2, 751], D: [619.3, 751] };
// the point where the four lines X X' meet (worked out from the corners above): the light of the bulb at O
const L = [704, 465];
const BULB = { x: 703, y: 481, box: [676, 449, 731, 510] };   // the glass of the printed bulb, and a box round it
// notes: the empty paper right of the figure (and the margin), and left of the bulb
const NR = { x: 845, y1: 478, y2: 526, y3: 574, y4: 622 };
const NL = { x: 604, y1: 548, y2: 590 };

const K = ['A', 'B', 'C', 'D'];
const COL = { A: '#e63946', B: '#1d4fa8', C: '#1f9d55', D: '#9c36b5' };
const SOFT = { A: '#ffe1e1', B: '#dbe7f7', C: '#dff3e4', D: '#f1e0f7' };
const GOLD = '#ffb703';
const f1 = (v) => +v.toFixed(1);
const ids = (list) => list.map((e) => e.id);
const pop = (delay) => [{ prop: 'opacity', from: 0, to: 1, dur: 0.3, delay }, { prop: 'scale', from: 0.3, to: 1, dur: 0.5, delay, ease: 'back' }];
const poly = (o) => K.map((k) => o[k]);
const lerp = (k) => [`${CARD[k][0]} + ${f1(SHAD[k][0] - CARD[k][0])}*uu`, `${CARD[k][1]} + ${f1(SHAD[k][1] - CARD[k][1])}*uu`];

// the bulb glows
const bulb = [
  { id: 'bulbGlow', type: 'shape', shape: 'circle', x: `${BULB.x} - (36 + 6*sin(t*5))`, y: `${BULB.y} - (36 + 6*sin(t*5))`, w: '72 + 12*sin(t*5)', fill: 'rgba(255,214,10,0.55)', glow: true, z: 2 },
  { id: 'bulbCut', type: 'sprite', asset: 'bulb', x: BULB.box[0], y: BULB.box[1], w: BULB.box[2] - BULB.box[0], h: BULB.box[3] - BULB.box[1], z: 70, anim: [{ prop: 'scale', from: 1, to: 1.1, dur: 0.7, loop: 'pingpong' }] },
  { id: 'lightCard', type: 'label', text: 'straight lines', x: NR.x, y: NR.y1, size: 18, bg: '#fff9c4', opacity: 0, z: 80, hidden: true, anim: pop(1.0) },
];
// four rays, each from the light through a corner of the cardboard to a corner of the shadow
const rays = K.flatMap((k, i) => [
  { id: `rayGlow${k}`, type: 'shape', shape: 'line', points: [L, CARD[k], SHAD[k]], stroke: GOLD, strokeW: 8, opacity: `0.35 + 0.25*sin(t*4 + ${i})`, glow: true, z: 3, hidden: true },
  { id: `ray${k}`, type: 'path', points: [L, CARD[k], SHAD[k]], stroke: '#f08c00', strokeW: 3.5, z: 4, hidden: true },
]);
const photons = K.map((k) => ({ id: `flow${k}`, type: 'particles', preset: 'sparkle', path: [L, CARD[k], SHAD[k]], rate: 10, speed: 1, color: GOLD, z: 5, hidden: true }));
// the cardboard ABCD
const card = [
  { id: 'cardFill', type: 'shape', shape: 'polygon', points: poly(CARD), fill: 'rgba(29,79,168,0.18)', stroke: '#1d4fa8', strokeW: 4, opacity: '0.75 + 0.25*sin(t*3)', z: 20, hidden: true },
  ...K.map((k, i) => ({ id: `cDot${k}`, type: 'shape', shape: 'circle', x: CARD[k][0] - 6, y: CARD[k][1] - 6, w: 12, fill: COL[k], stroke: '#ffffff', strokeW: 3.5, opacity: 0, z: 30, hidden: true, anim: pop(0.3 + i * 0.4) })),
  { id: 'cardCard', type: 'label', text: 'cardboard ABCD', x: NR.x, y: NR.y2, size: 16, weight: 'bold', bg: '#dbe7f7', opacity: 0, z: 80, hidden: true, anim: pop(0.4) },
];
// the shadow A'B'C'D'
const shadow = [
  { id: 'shadGlow', type: 'shape', shape: 'polygon', points: poly(SHAD), stroke: GOLD, strokeW: 9, opacity: '0.5 + 0.4*sin(t*3)', glow: true, z: 21, hidden: true },
  { id: 'shadLine', type: 'path', points: [...poly(SHAD), SHAD.A], stroke: '#d9480f', strokeW: 4, z: 22, hidden: true },
  ...K.map((k, i) => ({ id: `sDot${k}`, type: 'shape', shape: 'circle', x: SHAD[k][0] - 6, y: SHAD[k][1] - 6, w: 12, fill: COL[k], stroke: '#ffffff', strokeW: 3.5, opacity: 0, z: 31, hidden: true, anim: pop(0.6 + i * 0.4) })),
  { id: 'shadCard', type: 'label', text: "shadow A′B′C′D′", x: NR.x, y: NR.y3, size: 16, weight: 'bold', bg: '#ffe8d6', opacity: 0, z: 80, hidden: true, anim: pop(0.5) },
  { id: 'onRay', type: 'label', text: 'A′ on ray OA', x: NL.x, y: NL.y1, size: 17, bg: SOFT.A, opacity: 0, z: 80, hidden: true, anim: pop(2.0) },
];
// an outline of ABCD slides down the rays and grows
const grow = [
  { id: 'copy', type: 'shape', shape: 'polygon', points: K.map(lerp), fill: 'rgba(255,183,3,0.28)', stroke: '#e8590c', strokeW: 4, z: 40, hidden: true },
  ...K.map((k) => ({ id: `gDot${k}`, type: 'shape', shape: 'circle', x: `${lerp(k)[0]} - 6`, y: `${lerp(k)[1]} - 6`, w: 12, fill: COL[k], z: 41, hidden: true })),
  { id: 'sameCard', type: 'label', text: 'same shape', x: NR.x, y: NR.y1, size: 20, weight: 'bold', bg: '#dff3e4', opacity: 0, z: 81, hidden: true, anim: pop(0.4) },
  { id: 'sizeCard', type: 'label', text: 'larger size', x: NR.x, y: NR.y2, size: 20, weight: 'bold', bg: '#fff9c4', opacity: 0, z: 81, hidden: true, anim: pop(1.4) },
];
// corresponding corners, one pair at a time
const pairs = K.flatMap((k, i) => [
  { id: `pr${k}`, type: 'shape', shape: 'circle', x: `${CARD[k][0]} - (11 + 3*sin(t*6))`, y: `${CARD[k][1]} - (11 + 3*sin(t*6))`, w: '22 + 6*sin(t*6)', stroke: COL[k], strokeW: 4.5, opacity: `if(pick == ${i}, 1, 0)`, z: 60, hidden: true },
  { id: `ps${k}`, type: 'shape', shape: 'circle', x: `${SHAD[k][0]} - (11 + 3*sin(t*6))`, y: `${SHAD[k][1]} - (11 + 3*sin(t*6))`, w: '22 + 6*sin(t*6)', stroke: COL[k], strokeW: 4.5, opacity: `if(pick == ${i}, 1, 0)`, z: 60, hidden: true },
  { id: `pl${k}`, type: 'shape', shape: 'line', points: [CARD[k], SHAD[k]], stroke: COL[k], strokeW: 6, opacity: `if(pick == ${i}, 0.9, 0)`, glow: true, z: 59, hidden: true },
  { id: `pc${k}`, type: 'label', text: `${k}′ ↔ ${k}`, x: NR.x, y: NR.y3, size: 22, weight: 'bold', bg: SOFT[k], opacity: `if(pick == ${i}, 1, 0)`, z: 82, hidden: true },
]);
const simCard = [{ id: 'simCard', type: 'label', text: 'similar', x: NR.x, y: NR.y4, size: 20, weight: 'bold', bg: '#dff3e4', opacity: 0, z: 81, hidden: true, anim: pop(1.0) }];

export const scene = {
  kind: 'simulation', title: 'Similar figures: a cardboard and its shadow', lang: 'en',
  vars: [
    { id: 'h', label: 'Slide the outline down the rays', min: 0, max: 1, init: 0, step: 0.01 },
    { id: 'hand', label: 'Slider in use', min: 0, max: 1, init: 0, step: 1 },
  ],
  derived: [
    { id: 'uu', expr: 'if(hand > 0.5, h, 0.5 - 0.5*cos(t*1.1))' },     // 0 at the cardboard, 1 on the table
    { id: 'pick', expr: 'floor(mod(t*0.8, 4))' },                         // which pair of corners shows
  ],
  assets: [{ id: 'bulb', type: 'crop', box: BULB.box, tight: true }],
  elements: [...bulb, ...rays, ...photons, ...card, ...shadow, ...grow, ...pairs, ...simCard],
  steps: [
    { id: 's1', title: 'A lighted bulb', narration: 'A lighted bulb hangs at the point O on the ceiling. Light goes in straight lines. Watch four rays leave the bulb.',
      set: { hand: 0, h: 0 }, show: [...ids(rays), 'lightCard'], hide: [...ids(photons), ...ids(card), ...ids(shadow), ...ids(grow), ...ids(pairs), ...ids(simCard)] },
    { id: 's2', title: 'Past the cardboard', narration: 'Each ray passes a corner of the cardboard A B C D, and goes on to the table.',
      show: [...ids(photons), ...ids(card)], hide: ['lightCard'] },
    { id: 's3', title: 'The shadow', narration: 'The rays mark the corners of the shadow on the table. A dash lies on ray O A, B dash on ray O B, C dash on ray O C, and D dash on ray O D.',
      show: ids(shadow) },
    { id: 's4', title: 'Same shape, larger size', narration: 'Slide the outline of A B C D down the rays. It grows, but its shape stays the same. The shadow is an enlargement of A B C D.',
      show: ids(grow), hide: ['cardCard', 'shadCard', 'onRay', ...ids(photons)] },
    { id: 's5', title: 'Corresponding corners', narration: 'Vertex A dash corresponds to vertex A, B dash to B, C dash to C and D dash to D. The two quadrilaterals are similar.',
      show: [...ids(pairs), ...ids(simCard)], hide: ['sameCard', 'sizeCard', ...ids(grow)] },
    { id: 's6', title: 'Your turn', narration: 'Now you try. Drag the slider to slide the outline down the rays, from the cardboard to the table. Its size changes, but never its shape.',
      set: { hand: 1, h: 0.5 }, show: [...ids(grow)], hide: [...ids(pairs), ...ids(simCard)] },
  ],
  interactions: [{ type: 'slider', var: 'h', label: 'Slide the outline down the rays' }],
  audio: { narrator: { style: 'warm, clear teacher' }, sfx: [{ on: 'step:s3', name: 'chime' }] },
};
