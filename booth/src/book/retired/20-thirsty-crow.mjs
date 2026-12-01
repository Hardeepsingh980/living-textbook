// Page: the fable of the thirsty crow (Aesop), told again in simple words. The story plays on its own picture: the
// printed crow is cut out of the page, hops along the wall and leans into the glass pitcher; the pebbles fly in one by
// one and the water rises one mark for each; the crow drinks. At the end a slider sets the number of pebbles.
// The picture and the lesson share their numbers: the marks of the pitcher, the place of every pebble, the crow's reach.
import { frame, text, tag, SUBJECTS } from '../frame.mjs';

export const id = 'thirsty-crow';
const S = SUBJECTS.literature;
const RAD = Math.PI / 180;
const f1 = (v) => Number(v).toFixed(1);
const r1 = (v) => Math.round(v * 10) / 10;
let seed = 11; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// ---- the picture
const PIC = { x0: 70, y0: 306, x1: 930, y1: 780 };
const COL = { sky: '#fdf0c4', ground: '#f1dcae', glass: '#eef7fb', water: '#6fbdea' };
const HZ = 628;                                        // where the ground meets the sky
const BASE = 728;                                      // the wall and the pitcher stand here
// the pitcher: straight glass sides, so every pebble lifts the water by the same amount. Marks 0 to 12.
const JAR = { xl: 600, xr: 696, y0: 718, mark: 18, lip: 486, start: 3, reach: 10 };
const XC = (JAR.xl + JAR.xr) / 2;
const markY = (k) => JAR.y0 - JAR.mark * k;
const WALL = { x1: 584, top: 497 };
// places for the pebbles in the pitcher, in the order in which they fall in
const SLOT = [[617, 706], [648, 706], [679, 706], [632, 688], [664, 688], [617, 670], [648, 670], [679, 670], [632, 652]];
const NEED = JAR.reach - JAR.start;                    // 7 pebbles

/** a drawing made of simple pieces, which also knows its own box */
function drawing() {
  const parts = []; let bb = [1e9, 1e9, -1e9, -1e9];
  const path = (P, fill, stroke = 'none', sw = 0, closed = true) => {
    for (const [x, y] of P) bb = [Math.min(bb[0], x - sw / 2), Math.min(bb[1], y - sw / 2), Math.max(bb[2], x + sw / 2), Math.max(bb[3], y + sw / 2)];
    parts.push(`<path d="M${P.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}${closed ? 'Z' : ''}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`);
  };
  const oval = (cx, cy, rx, ry, deg = 0, n = 28) => Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * Math.PI, c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), x = rx * Math.cos(a), y = ry * Math.sin(a); return [cx + x * c - y * s, cy + x * s + y * c]; });
  return { path, oval, done: () => ({ svg: parts.join(''), bb }) };
}
// the crow, drawn from its feet (0, 0), looking to the right
const CROW = (() => {
  const d = drawing(), ink = '#0b0d16', black = '#1b1e2e';
  d.path([[-36, -64], [-92, -47], [-88, -31], [-34, -40]], '#141724', ink, 1.6);                      // tail
  d.path([[-58, -55], [-88, -44]], 'none', '#3a4063', 1.4, false);
  for (const x of [-2, 14]) { d.path([[x, -33], [x + 2, -3.5]], 'none', '#2b2b2b', 4.2, false); d.path([[x - 7, -1.8], [x + 2, -3.5], [x + 13, -1.8]], 'none', '#2b2b2b', 3, false); }
  d.path(d.oval(-6, -60, 47, 30, -20), black, ink, 1.6);                                              // body
  d.path(d.oval(8, -50, 24, 13, -20), '#262a40');                                                     // a lighter breast
  d.path(d.oval(36, -92, 21, 21), black, ink, 1.6);                                                   // head
  d.path([[18, -80], [30, -60], [44, -73]], black);                                                   // the neck joins head and body
  d.path(d.oval(-16, -62, 34, 17, -14), '#2b3152', ink, 1.3);                                         // wing
  d.path([[-40, -56], [-18, -52], [6, -58]], 'none', '#4a5280', 1.5, false);
  d.path([[-36, -65], [-14, -61], [8, -67]], 'none', '#4a5280', 1.5, false);
  d.path([[53, -103], [87, -90], [53, -82]], '#565b68', ink, 1.5);                                    // beak
  d.path([[55, -92.5], [80, -90.5]], 'none', ink, 1.2, false);
  d.path(d.oval(42, -97, 5.4, 5.4), '#ffffff', ink, 1);
  d.path(d.oval(43.4, -97, 2.5, 2.5), '#000000');
  const g = d.done();
  return { ...g, cen: [(g.bb[0] + g.bb[2]) / 2, (g.bb[1] + g.bb[3]) / 2], foot: [8, 0], beak: [87, -90] };
})();
const turn = (p, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
/** the crow stands on `foot` and leans forward by `deg`: where its middle is, and where the tip of its beak is */
function pose(foot, deg) {
  const f = turn([CROW.foot[0] - CROW.cen[0], CROW.foot[1] - CROW.cen[1]], deg), b = turn([CROW.beak[0] - CROW.cen[0], CROW.beak[1] - CROW.cen[1]], deg);
  const cen = [foot[0] - f[0], foot[1] - f[1]];
  return { cen, beak: [cen[0] + b[0], cen[1] + b[1]] };
}
const FEET_Y = WALL.top - 5;                          // a hair of sky under the feet, so the crow can be cut out cleanly
// how far the crow must lean to bring its beak 3 units below mark 10, and where it must stand for the beak to be in the pitcher
let LEAN = 40; while (pose([0, FEET_Y], LEAN).beak[1] < markY(JAR.reach) + 3 && LEAN < 89) LEAN += 0.25;
const A = [188, FEET_Y], B = [r1(XC - 4 - pose([0, FEET_Y], LEAN).beak[0]), FEET_Y];
const BEAK = pose(B, LEAN).beak;
const crowBox = [A[0] + CROW.bb[0], A[1] + CROW.bb[1], A[0] + CROW.bb[2], A[1] + CROW.bb[3]];

// the three pebbles that lie apart: the lesson cuts these out, and the others that fly are copies of them
const pebble = (rx, ry, deg, fill, light) => { const d = drawing(); d.path(d.oval(0, 0, rx, ry, deg), fill, '#4c463b', 1.5); d.path(d.oval(-rx * 0.28, -ry * 0.32, rx * 0.42, ry * 0.3, deg), light); return d.done(); };
const LOOSE = [{ x: 728, y: 757, g: pebble(15.5, 10.5, -8, '#b7b0a2', '#d6d0c4') }, { x: 771, y: 763, g: pebble(14.5, 9.5, 10, '#c9b79a', '#e3d6bf') }, { x: 813, y: 757, g: pebble(16, 11, 4, '#a9a59c', '#cbc7be') }];
// the heap: rows of pebbles, fewer in each row
const HEAP = [];
for (let row = 0; row < 5; row++) for (let i = 0; i < 5 - row; i++) HEAP.push([776 + row * 17 + i * 34 + (rnd() - 0.5) * 6, 718 - row * 19.5 + (rnd() - 0.5) * 3, 16 + rnd() * 3, 10.5 + rnd() * 2, (rnd() - 0.5) * 24, ['#b7b0a2', '#c9b79a', '#a9a59c', '#d1c6b3', '#9f9a8f'][Math.floor(rnd() * 5)]]);
const HEAP_TOP = [[838, 632], [862, 640], [816, 644], [848, 624], [828, 630], [872, 628]];   // where the copies wait before they fly

// the wall: rows of rough stones
const stones = [];
{ const rows = 6, rh = (BASE - WALL.top) / rows;
  for (let r = 0; r < rows; r++) { let x = PIC.x0 - 20 - rnd() * 40; while (x < WALL.x1) { const w = (r ? 52 : 70) + rnd() * 44, x0 = Math.max(x, PIC.x0 - 6), x1 = Math.min(x + w, WALL.x1); if (x1 - x0 > 8) stones.push([x0 + 2, WALL.top + r * rh + 2, x1 - x0 - 4, rh - 4, r ? ['#dcc59b', '#cfb78a', '#e3d1aa', '#c6ad80', '#d6bd90'][Math.floor(rnd() * 5)] : '#e6d6b2']); x += w; } } }

// ---- the story
const STORY = [
  ['It was a very hot day. A crow flew over', 'the dry fields. She was very thirsty. She', 'looked for water everywhere.'],
  ['At last she saw a tall pitcher. There was', 'a little water at the bottom. The crow put', 'her beak in, but she could not reach the', 'water.'],
  ['She did not give up. She saw a heap of', 'pebbles and had an idea. She picked up a', 'pebble and dropped it into the pitcher.', 'The water rose a little.'],
  ['She dropped in another pebble, and', 'another. Each pebble pushed the water', 'higher.'],
  ['At last the water was near the top. The', 'crow drank and drank. Then she flew', 'away, happy.'],
];
const MORAL = 'Where there is a will, there is a way.';
const TXT = { y0: 814, y1: 1192, colX: [92, 520], first: 848, pitch: 28, gap: 10, size: 20, w: 404 };
// each piece of the story: its column, its first line, and the box that the lesson lights up while it is read
const PIECE = []; { const col = [0, 0, 0, 1, 1]; const y = [TXT.first, TXT.first]; STORY.forEach((lines, i) => { PIECE.push({ col: col[i], y: y[col[i]], lines, box: [TXT.colX[col[i]] - 10, y[col[i]] - 22, TXT.w, lines.length * TXT.pitch + 2] }); y[col[i]] += lines.length * TXT.pitch + TXT.gap; }); }
const MORAL_BOX = [TXT.colX[1] - 10, 1010, TXT.w, 56], WHY_BOX = [TXT.colX[1] - 10, 1078, TXT.w, 104];

const hillA = (x) => 596 - 20 * Math.sin((x - 560) * 0.012) - 6 * Math.sin(x * 0.05), hillB = (x) => 612 - 12 * Math.sin((x - 500) * 0.017 + 1);
const HX = Array.from({ length: 36 }, (_, i) => 584 + i * 10);
const crack = (x, y, s = 1) => `<path d="M${x} ${y} l${12 * s} ${5 * s} l${9 * s} ${-3 * s} M${x + 12 * s} ${y + 5 * s} l${3 * s} ${9 * s}" fill="none" stroke="#b6975f" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`;
const dry = (x, y, s = 1) => `<path d="M${x} ${y} l${-7 * s} ${-15 * s} M${x} ${y} l${-1 * s} ${-20 * s} M${x} ${y} l${6 * s} ${-16 * s} M${x} ${y} l${12 * s} ${-9 * s}" fill="none" stroke="#b98d3c" stroke-width="2" stroke-linecap="round"/>`;

const figure = `
<defs><clipPath id="crow-pic"><rect x="${PIC.x0}" y="${PIC.y0}" width="${PIC.x1 - PIC.x0}" height="${PIC.y1 - PIC.y0}"/></clipPath></defs>
<g clip-path="url(#crow-pic)">
  <rect x="${PIC.x0}" y="${PIC.y0}" width="${PIC.x1 - PIC.x0}" height="${PIC.y1 - PIC.y0}" fill="${COL.sky}"/>
  <g stroke="#f0a92a" stroke-width="4" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const a = (i * Math.PI) / 6, r0 = 46, r2 = i % 2 ? 60 : 68; return `<path d="M${f1(812 + r0 * Math.cos(a))} ${f1(372 + r0 * Math.sin(a))} L${f1(812 + r2 * Math.cos(a))} ${f1(372 + r2 * Math.sin(a))}"/>`; }).join('')}</g>
  <circle cx="812" cy="372" r="36" fill="#ffcf3f" stroke="#e59a1c" stroke-width="2.4"/>
  <polygon points="${HX.map((x) => `${x},${f1(hillA(x))}`).join(' ')} ${PIC.x1},${HZ} 584,${HZ}" fill="#ecd29d" stroke="#b8975a" stroke-width="1.3"/>
  <polygon points="${HX.map((x) => `${x},${f1(hillB(x))}`).join(' ')} ${PIC.x1},${HZ} 584,${HZ}" fill="#e2bf80" stroke="#b8975a" stroke-width="1.3"/>
  <path d="M300 ${WALL.top} Q340 466 392 470 Q440 474 470 452 Q512 424 556 446 Q578 458 600 470 L600 ${WALL.top} Z" fill="#efd9aa" stroke="#c4a46a" stroke-width="1.3"/>
  <path d="M352 ${WALL.top} Q396 484 440 488 Q480 490 520 478 Q560 468 600 482 L600 ${WALL.top} Z" fill="#e7c88e" stroke="#c4a46a" stroke-width="1.2"/>
  ${[[430, 400], [470, 388], [372, 420]].map(([x, y], i) => `<path d="M${x - 9 + i} ${y} q5 -6 9 0 q4 -6 9 0" fill="none" stroke="#5a4a3a" stroke-width="1.8" stroke-linecap="round"/>`).join('')}
  <rect x="${PIC.x0}" y="${HZ}" width="${PIC.x1 - PIC.x0}" height="${PIC.y1 - HZ}" fill="${COL.ground}"/>
  <path d="M584 ${HZ} H${PIC.x1}" stroke="#b8975a" stroke-width="1.4"/>
  <!-- a dry tree -->
  <path d="M902 ${HZ + 20} Q896 560 904 500 L912 500 Q908 560 918 ${HZ + 20} Z" fill="#9a6b3e" stroke="#4f3418" stroke-width="1.5" stroke-linejoin="round"/>
  <path d="M906 520 Q890 480 868 468 M906 506 Q912 470 930 452 M880 474 Q872 460 874 446 M908 488 Q900 462 904 440" fill="none" stroke="#7b5330" stroke-width="4" stroke-linecap="round"/>
  ${[[866, 466], [874, 444], [904, 438]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3.4" fill="#c9a23c" stroke="#7b5330" stroke-width="1" transform="rotate(${i * 50 - 30} ${x} ${y})"/>`).join('')}
  <!-- the wall -->
  <rect x="${PIC.x0}" y="${WALL.top}" width="${WALL.x1 - PIC.x0}" height="${BASE - WALL.top}" fill="#a98f62" stroke="#5f4d2f" stroke-width="1.6"/>
  ${stones.map(([x, y, w, h, c]) => `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(w)}" height="${f1(h)}" rx="7" fill="${c}" stroke="#6b5a3c" stroke-width="1.3"/>`).join('')}
  ${stones.filter((_, i) => i % 3 === 0).map(([x, y, w, h]) => `<path d="M${f1(x + w * 0.2)} ${f1(y + h * 0.3)} h${f1(w * 0.3)} M${f1(x + w * 0.5)} ${f1(y + h * 0.68)} h${f1(w * 0.25)}" stroke="#b39a6c" stroke-width="1.6" stroke-linecap="round"/>`).join('')}
  <path d="M${PIC.x0} ${BASE} H${PIC.x1}" stroke="#b6975f" stroke-width="1.2"/>
  ${[[110, 748], [240, 760], [380, 746], [500, 762], [560, 744], [860, 764], [900, 748]].map(([x, y], i) => crack(x, y, i % 2 ? 1 : 1.3)).join('')}
  ${[[150, 770, 1], [330, 772, 0.9], [470, 748, 0.8], [752, 640, 0.7], [690, 772, 0.9], [920, 772, 1]].map(([x, y, s]) => dry(x, y, s)).join('')}
  <!-- the heap of pebbles, and three that lie apart -->
  <ellipse cx="844" cy="731" rx="88" ry="7" fill="#dcc592"/>
  ${HEAP.map(([x, y, rx, ry, a, c]) => `<g transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${c}" stroke="#4c463b" stroke-width="1.5"/><ellipse cx="${f1(x - rx * 0.28)}" cy="${f1(y - ry * 0.32)}" rx="${f1(rx * 0.4)}" ry="${f1(ry * 0.28)}" fill="#ffffff" opacity="0.45"/></g>`).join('')}
  ${LOOSE.map((p) => `<g transform="translate(${p.x} ${p.y})">${p.g.svg}</g>`).join('')}
  <!-- the glass pitcher, its water and its marks -->
  <ellipse cx="${XC}" cy="${BASE + 3}" rx="66" ry="6" fill="#dcc592"/>
  <path d="M${JAR.xl - 6} ${BASE} V${JAR.lip + 18} Q${JAR.xl - 7} ${JAR.lip + 6} ${JAR.xl - 15} ${JAR.lip} H${JAR.xr + 13} Q${JAR.xr + 7} ${JAR.lip + 7} ${JAR.xr + 6} ${JAR.lip + 18} V${BASE} Z" fill="${COL.glass}" stroke="#2f5d78" stroke-width="2.2" stroke-linejoin="round"/>
  <rect x="${JAR.xl}" y="${markY(JAR.start)}" width="${JAR.xr - JAR.xl}" height="${JAR.y0 - markY(JAR.start)}" fill="${COL.water}"/>
  <path d="M${JAR.xl} ${markY(JAR.start)} H${JAR.xr}" stroke="#2f86c0" stroke-width="2.2"/>
  <path d="M${JAR.xl + 10} ${markY(JAR.start) + 12} h26 M${JAR.xl + 52} ${markY(JAR.start) + 26} h30" stroke="#b9e0f6" stroke-width="3" stroke-linecap="round"/>
  <path d="M${JAR.xl} ${JAR.lip + 20} V${JAR.y0} H${JAR.xr} V${JAR.lip + 20}" fill="none" stroke="#2f5d78" stroke-width="1.6" stroke-linejoin="round"/>
  <path d="M${JAR.xl + 9} ${JAR.lip + 30} V${markY(JAR.start) - 16}" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/>
  <path d="M${JAR.xl - 15} ${JAR.lip} H${JAR.xr + 13}" stroke="#2f5d78" stroke-width="4" stroke-linecap="round"/>
  ${Array.from({ length: 13 }, (_, k) => `<path d="M${JAR.xr + 6} ${markY(k)} h${k % 2 ? 6 : 10}" stroke="#2f5d78" stroke-width="1.6"/>${tag(JAR.xr + 20, markY(k) + 5, k, 'font-size="13.5" fill="#1f4459"')}`).join('')}
  ${tag(JAR.xr + 16, markY(12) - 14, 'marks', 'font-size="13.5" font-weight="700" fill="#1f4459"')}
  <path d="M${JAR.xl + 2} ${markY(JAR.reach)} H${JAR.xr - 2}" stroke="#c0392b" stroke-width="2" stroke-dasharray="7 5"/>
  <path d="M${JAR.xr + 40} ${markY(JAR.reach)} h14" stroke="#c0392b" stroke-width="1.6"/>
  ${tag(JAR.xr + 58, markY(JAR.reach) + 5, 'beak: mark 10', 'font-size="14.5" font-weight="700" fill="#8f2a1f"')}
  <!-- the crow -->
  <g transform="translate(${A[0]} ${A[1]})">${CROW.svg}</g>
</g>
<rect x="${PIC.x0}" y="${PIC.y0}" width="${PIC.x1 - PIC.x0}" height="${PIC.y1 - PIC.y0}" fill="none" stroke="#2f2a22" stroke-width="2"/>
<rect x="${PIC.x0}" y="${TXT.y0}" width="${PIC.x1 - PIC.x0}" height="${TXT.y1 - TXT.y0}" fill="#fdf8ee" stroke="${S.ink}" stroke-width="1.5"/>
<path d="M500 ${TXT.y0 + 16} V${TXT.y1 - 16}" stroke="${S.ink}" stroke-width="1" stroke-dasharray="2 5"/>
${PIECE.map((p) => p.lines.map((s, i) => text(TXT.colX[p.col], p.y + i * TXT.pitch, s, TXT.size)).join('')).join('\n')}
<rect x="${MORAL_BOX[0]}" y="${MORAL_BOX[1]}" width="${MORAL_BOX[2]}" height="${MORAL_BOX[3]}" fill="${S.wash}" stroke="${S.ink}" stroke-width="1.5"/>
${tag(TXT.colX[1] + 4, MORAL_BOX[1] + 21, 'MORAL', `font-weight="700" font-size="14" letter-spacing="1.5" fill="${S.ink}"`)}
${text(TXT.colX[1] + 4, MORAL_BOX[1] + 45, MORAL, 20.5, 'font-weight="700" font-style="italic"')}
<rect x="${WHY_BOX[0]}" y="${WHY_BOX[1]}" width="${WHY_BOX[2]}" height="${WHY_BOX[3]}" fill="#eef7fb" stroke="#2f5d78" stroke-width="1.5"/>
${tag(TXT.colX[1] + 4, WHY_BOX[1] + 21, 'WHY DOES THE WATER RISE?', 'font-weight="700" font-size="14" letter-spacing="1.2" fill="#1f4459"')}
${['A pebble takes up space, so it pushes', 'the water up. In this pitcher one pebble', 'lifts the water by 1 mark:'].map((s, i) => tag(TXT.colX[1] + 4, WHY_BOX[1] + 42 + i * 19.5, s, 'font-size="15.5"')).join('')}
${tag(TXT.colX[1] + 4, WHY_BOX[1] + 42 + 3 * 19.5, 'water level = 3 + number of pebbles', 'font-size="15.5" font-weight="700" fill="#1f4459"')}
`;

export const head = {
  n: 20, subject: 'literature', chapter: 'A fable of Aesop', title: 'The thirsty crow',
  intro: 'A <b>fable</b> is a short story that teaches a lesson. The lesson is called the <b>moral</b>. Aesop told this fable in Greece, more than two thousand years ago.',
  caption: 'The crow, the glass pitcher and the pebbles (the rise of the water is drawn larger)', captionY: 804,
  think: 'The water starts at mark 3. The beak of the crow reaches to mark 10. How many pebbles does she need?', thinkY: 1208, thinkH: 96,
};
export const svg = frame(head, figure);

// ---- the lesson ----
const EDGE = 2;                                        // a cut-out keeps a small edge round its drawing
const CW = CROW.bb[2] - CROW.bb[0] + 2 * EDGE, CH = CROW.bb[3] - CROW.bb[1] + 2 * EDGE;
const at = (foot, deg) => { const p = pose(foot, deg); return [r1(p.cen[0] - CW / 2), r1(p.cen[1] - CH / 2)]; };   // top left of the crow's box
const [AX, AY] = at(A, 0), [BX, BY] = at(B, 0);
const keysOf = (K, k) => K.map(([t, deg]) => ({ t, v: k === 'rot' ? deg : at(B, deg)[k === 'x' ? 0 : 1] }));
/** the crow leans into the pitcher and comes up again, on its feet: the same keys for the angle and for the place */
const lean = (K, delay, dur) => ['x', 'y', 'rot'].map((prop) => ({ prop, keys: keysOf(K, prop), delay, dur, loop: true, ease: 'inout' }));
/** top left of the crow's box when its beak is at `beak` and it leans by `deg` */
const byBeak = (beak, deg) => { const b = turn([CROW.beak[0] - CROW.cen[0], CROW.beak[1] - CROW.cen[1]], deg); return [r1(beak[0] - b[0] - CW / 2), r1(beak[1] - b[1] - CH / 2)]; };
const PICK = HEAP_TOP[5], HOLD = [XC, JAR.lip - 36];
const CARRY = { delay: 0.5, dur: 4.6 };
// [t, top left, lean]: take off, dive to the heap, lift the pebble over the pitcher, let it go, fly back to the wall
const CARRY_K = [[0, [BX, BY], 0], [0.16, byBeak([700, 420], -12), -12], [0.32, byBeak([PICK[0] - 2, PICK[1] - 6], 32), 32], [0.4, byBeak([PICK[0] - 2, PICK[1] - 6], 32), 32],
  [0.6, byBeak(HOLD, 8), 8], [0.7, byBeak(HOLD, 8), 8], [0.86, byBeak([560, 424], -10), -10], [1, [BX, BY], 0]];
const crow = (id, more) => ({ id, type: 'sprite', asset: 'cutCrow', w: r1(CW), h: r1(CH), z: 20, hidden: true, ...more });
const fx = r1(CROW.foot[0] - CROW.cen[0]), fy = r1(CROW.foot[1] - CROW.cen[1]);
const TRY = `((n>=${NEED})*(${r1(LEAN - 3)}+3*sin(t*4))+(n<${NEED})*${r1(LEAN / 2)}*(1+sin(t*1.5)))`;   // the slider step: it tries, and drinks when it can

const pebW = (g) => g.bb[2] - g.bb[0] + 2 * EDGE, pebH = (g) => g.bb[3] - g.bb[1] + 2 * EDGE;
const home = (k) => (k < 3 ? [LOOSE[k].x, LOOSE[k].y] : HEAP_TOP[k - 3]);      // the first three are the printed ones; the rest come from the heap
const RISE = 1.0, DROP = 0.75, APEX = 448;
/** a pebble of the story: it lifts off, flies over the rim and drops to its place in the pitcher */
const flying = (k, delay) => {
  const g = LOOSE[k % 3].g, w = pebW(g), h = pebH(g), [hx, hy] = home(k), [sx, sy] = SLOT[k];
  return { id: `peb${k + 1}`, type: 'sprite', asset: `cutPeb${k % 3}`, w: r1(w), h: r1(h), x: r1(hx - w / 2), y: r1(hy - h / 2), z: 12.5, hidden: true, anim: [
    { prop: 'x', from: r1(hx - w / 2), to: r1(XC - w / 2), delay, dur: RISE, ease: 'inout' }, { prop: 'x', from: r1(XC - w / 2), to: r1(sx - w / 2), delay: delay + RISE, dur: DROP, ease: 'out' },
    { prop: 'y', from: r1(hy - h / 2), to: r1(APEX - h / 2), delay, dur: RISE, ease: 'out' }, { prop: 'y', from: r1(APEX - h / 2), to: r1(sy - h / 2), delay: delay + RISE, dur: DROP, ease: 'bounce' },
    { prop: 'rot', from: 0, to: 360, delay, dur: RISE + DROP * 0.6, ease: 'linear' },
  ] };
};
/** a pebble of the slider step: in the pitcher when the slider says so, at home when not */
const counted = (k) => {
  const g = LOOSE[k % 3].g, w = pebW(g), h = pebH(g), [hx, hy] = home(k), [sx, sy] = SLOT[k];
  return { id: `put${k + 1}`, type: 'sprite', asset: `cutPeb${k % 3}`, w: r1(w), h: r1(h), x: `n>=${k + 1}?${r1(sx - w / 2)}:${r1(hx - w / 2)}`, y: `n>=${k + 1}?${r1(sy - h / 2)}:${r1(hy - h / 2)}`, z: 12.5, hidden: true, anim: [{ prop: 'scale', from: 0.6, to: 1, dur: 0.5, ease: 'back' }] };
};
const WX0 = JAR.xl + 0.8, WX1 = JAR.xr - 0.8, BLUE = 'rgba(100,184,232,0.9)';
const slab = (k, delay) => ({ id: `rise${k}`, type: 'shape', shape: 'polygon', points: [[WX0, markY(JAR.start + k - 1)], [WX1, markY(JAR.start + k - 1)], [WX1, markY(JAR.start + k)], [WX0, markY(JAR.start + k)]], fill: BLUE, opacity: 0, z: 12, hidden: true, anim: [{ prop: 'opacity', from: 0, to: 1, delay, dur: 0.35 }] });
const FIRST = 1.9, EVERY = 0.62, START4 = 0.4;        // when the first pebble lifts off in step 3; the rhythm of the others in step 4
const top = `(${JAR.y0}-${JAR.mark}*(${JAR.start}+n))`;                                   // the water surface, slider step
const gapLen = `max(0,${markY(JAR.reach) + 3}-${JAR.y0}+${JAR.mark}*(${JAR.start}+n))`;   // minus the gap: beak to water (negative while there is a gap)
const dash = (j) => ({ id: `gap${j}`, type: 'shape', shape: 'line', stroke: '#e63946', strokeW: 5, z: 14, hidden: true, visible: `n<${NEED}`,
  points: [[r1(BEAK[0]), `${r1(BEAK[1] + 2)}+${(j * 2) / 5}*(${top}-${r1(BEAK[1] + 2)})`], [r1(BEAK[0]), `${r1(BEAK[1] + 2)}+${(j * 2 + 1.1) / 5}*(${top}-${r1(BEAK[1] + 2)})`]] });
const note = (id, text, x, y, bg, more = {}) => ({ id, type: 'label', text, x, y, size: 23, bg, z: 30, hidden: true, ...more });
const SUN = { x: 812, y: 372 };
const pick = (n, f) => `part==${n}?${f}:`;
const STORY_PEB = [1, 2, 3, 4, 5, 6, 7].map((k) => `peb${k}`), SLABS = [1, 2, 3, 4, 5, 6, 7].map((k) => `rise${k}`), PUT = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => `put${k}`);
const LATER = ['crowB', 'crowC', 'crowD', 'crowE', 'gap0', 'gap1', 'gap2', 'reachNote', 'idea', ...STORY_PEB, ...SLABS, 'tint', 'fizz', 'riseNote', 'drinkNote', 'glint', 'moral', 'party', 'crowCarry', 'waterN', 'surface', 'levelNote', 'canDrink', ...PUT];
const except = (...keep) => LATER.filter((x) => !keep.includes(x));

export const scene = {
  kind: 'story', title: 'The thirsty crow', lang: 'en',
  vars: [
    { id: 'n', label: 'Pebbles in the pitcher', min: 0, max: 9, init: 0, step: 1 },
    { id: 'part', label: 'Part of the story', min: 1, max: 6, init: 1, step: 1 },
  ],
  derived: [{ id: 'lvl', expr: `${JAR.start}+n`, label: 'Water level', unit: 'marks' }, { id: 'togo', expr: `max(0,${NEED}-n)`, label: 'Marks still to go' }],
  assets: [
    { id: 'cutCrow', type: 'crop', box: [Math.floor(crowBox[0] - 6), Math.floor(crowBox[1] - 6), Math.ceil(crowBox[2] + 6), WALL.top - 2], tight: true },
    ...LOOSE.map((p, k) => ({ id: `cutPeb${k}`, type: 'crop', box: [Math.floor(p.x + p.g.bb[0] - 5), Math.floor(p.y + p.g.bb[1] - 5), Math.ceil(p.x + p.g.bb[2] + 5), Math.ceil(p.y + p.g.bb[3] + 5)], tight: true })),
  ],
  elements: [
    // the heat of the day
    { id: 'sunGlow', type: 'shape', shape: 'circle', x: `${SUN.x}-(62+9*sin(t*2.3))`, y: `${SUN.y}-(62+9*sin(t*2.3))`, w: '124+18*sin(t*2.3)', fill: 'rgba(255,170,30,0.45)', glow: true, layer: 'under', z: -20 },
    { id: 'sunRays', type: 'shape', shape: 'polygon', fill: 'rgba(255,196,40,0.5)', glow: true, layer: 'under', z: -19, points: Array.from({ length: 16 }, (_, i) => { const r = i % 2 ? 44 : 86, a = `t*0.5+${((i * Math.PI) / 8).toFixed(3)}`; return [`${SUN.x}+${r}*cos(${a})`, `${SUN.y}+${r}*sin(${a})`]; }) },
    ...[[742, 626, 0], [330, 494, 1.4], [884, 730, 2.6]].map(([x, y, ph], i) => ({ id: `heat${i}`, type: 'shape', shape: 'line', stroke: 'rgba(240,120,30,0.5)', strokeW: 4, z: 2, opacity: `0.55+0.4*sin(t*1.7+${ph})`, points: Array.from({ length: 7 }, (_, j) => [`${x}+${5 + j}*sin(t*4+${(j * 0.9 + ph).toFixed(2)})`, y - j * 13]) })),
    { id: 'dust', type: 'particles', preset: 'dust', region: [90, 736, 910, 774], rate: 9, color: '#c9a765', z: 3 },
    // the crow: its printed place is covered with sky, and the cut-out plays the story (one part for each scene of it)
    { id: 'skyPatch', type: 'shape', shape: 'polygon', points: [[Math.floor(crowBox[0] - 4), Math.floor(crowBox[1] - 4)], [Math.ceil(crowBox[2] + 4), Math.floor(crowBox[1] - 4)], [Math.ceil(crowBox[2] + 4), WALL.top - 1.5], [Math.floor(crowBox[0] - 4), WALL.top - 1.5]], fill: COL.sky, layer: 'under', z: -10 },
    crow('crowA', { hidden: false, x: AX, y: AY, anim: [
      { prop: 'x', keys: [{ t: 0, v: AX }, { t: 0.25, v: AX + 46 }, { t: 0.5, v: AX }, { t: 0.75, v: AX - 30 }, { t: 1, v: AX }], dur: 4.4, loop: true },
      { prop: 'y', keys: [{ t: 0, v: AY }, { t: 0.5, v: AY - 20 }, { t: 1, v: AY }], dur: 0.55, loop: true },
      { prop: 'rot', keys: [{ t: 0, v: -5 }, { t: 0.5, v: 7 }, { t: 1, v: -5 }], dur: 2.2, loop: true }] }),
    crow('crowB', { x: AX, y: AY, anim: [
      { prop: 'x', keys: [0, 1, 2, 3].map((i) => ({ t: i / 3, v: r1(AX + ((BX - AX) * i) / 3) })), delay: 0.5, dur: 2.1 },
      { prop: 'y', keys: [0, 1, 2, 3, 4, 5, 6].map((i) => ({ t: i / 6, v: i % 2 ? AY - 48 : AY })), delay: 0.5, dur: 2.1 },
      ...lean([[0, 0], [0.26, LEAN], [0.42, LEAN - 10], [0.56, LEAN], [0.8, LEAN], [1, 0]], 2.9, 3.4)] }),
    crow('crowC', { x: BX, y: BY, anim: [
      { prop: 'y', keys: [{ t: 0, v: BY }, { t: 0.5, v: BY - 12 }, { t: 1, v: BY }], dur: 0.62, loop: true },
      { prop: 'rot', keys: [{ t: 0, v: 0 }, { t: 0.3, v: -12 }, { t: 0.65, v: 5 }, { t: 1, v: 0 }], dur: 2.4, loop: true }] }),
    crow('crowCarry', { x: BX, y: BY, anim: ['x', 'y', 'rot'].map((prop, j) => ({ prop, keys: CARRY_K.map(([t, q, deg]) => ({ t, v: j < 2 ? q[j] : deg })), delay: CARRY.delay, dur: CARRY.dur, ease: 'inout' })) }),
    crow('crowD', { x: BX, y: BY, anim: [...lean([[0, 0], [0.2, LEAN], [0.34, LEAN - 7], [0.48, LEAN], [0.6, LEAN], [0.76, -14], [0.9, -14], [1, 0]], 0.4, 3.6).map((a) => ({ ...a, loop: false })),
      { prop: 'x', keys: [{ t: 0, v: BX }, { t: 0.4, v: BX + 110 }, { t: 1, v: 900 }], delay: 4.1, dur: 1.8, ease: 'in' },
      { prop: 'y', keys: [{ t: 0, v: BY }, { t: 0.4, v: BY - 70 }, { t: 1, v: 316 }], delay: 4.1, dur: 1.8, ease: 'out' },
      { prop: 'rot', keys: [{ t: 0, v: 0 }, { t: 0.3, v: -18 }, { t: 1, v: -10 }], delay: 4.1, dur: 1.8, ease: 'inout' },
      { prop: 'opacity', keys: [{ t: 0, v: 1 }, { t: 0.55, v: 1 }, { t: 0.95, v: 0 }, { t: 1, v: 0 }], delay: 4.1, dur: 1.8, ease: 'linear' }] }),
    crow('crowE', { rot: TRY, x: `${r1(B[0] - CW / 2)}-(${fx}*cos(rad(${TRY}))-${fy}*sin(rad(${TRY})))`, y: `${r1(B[1] - CH / 2)}-(${fx}*sin(rad(${TRY}))+${fy}*cos(rad(${TRY})))`, anim: [{ prop: 'scale', from: 1, to: 1, dur: 0.5 }] }),
    // the pebbles
    (() => { const g = LOOSE[0].g, w = pebW(g), h = pebH(g), [sx, sy] = SLOT[0], P = [[0, PICK], [0.4, PICK], [0.6, [HOLD[0], HOLD[1] + 10]], [0.66, [HOLD[0], HOLD[1] + 10]], [0.76, [sx, sy]], [1, [sx, sy]]];
      return { id: 'peb1', type: 'sprite', asset: 'cutPeb0', w: r1(w), h: r1(h), x: r1(PICK[0] - w / 2), y: r1(PICK[1] - h / 2), z: 21, hidden: true, anim: [
        { prop: 'x', keys: P.map(([t, q]) => ({ t, v: r1(q[0] - w / 2) })), delay: CARRY.delay, dur: CARRY.dur, ease: 'inout' },
        { prop: 'y', keys: P.map(([t, q]) => ({ t, v: r1(q[1] - h / 2) })), delay: CARRY.delay, dur: CARRY.dur, ease: 'inout' }] }; })(),
    ...[1, 2, 3, 4, 5, 6].map((k) => flying(k, START4 + (k - 1) * EVERY)),
    ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map(counted),
    // the water: it rises one mark when a pebble lands
    { id: 'tint', type: 'shape', shape: 'polygon', points: [[WX0, markY(JAR.start)], [WX1, markY(JAR.start)], [WX1, JAR.y0], [WX0, JAR.y0]], fill: 'rgba(70,160,225,0.4)', z: 12, hidden: true },
    slab(1, r1(CARRY.delay + 0.75 * CARRY.dur)), ...[2, 3, 4, 5, 6, 7].map((k) => slab(k, START4 + (k - 2) * EVERY + RISE + DROP * 0.45)),
    { id: 'waterN', type: 'shape', shape: 'polygon', points: [[WX0, markY(JAR.start)], [WX1, markY(JAR.start)], [WX1, top], [WX0, top]], fill: BLUE, z: 12, hidden: true },
    { id: 'surface', type: 'shape', shape: 'line', stroke: '#ffffff', strokeW: 3.5, opacity: 0.9, z: 13, hidden: true, points: [[`${JAR.xl + 12}+6*sin(t*3)`, `${top}+3`], [`${JAR.xr - 12}+6*sin(t*3+1)`, `${top}+3`]] },
    { id: 'fizz', type: 'particles', preset: 'bubbles', region: [JAR.xl + 10, markY(7), JAR.xr - 10, JAR.y0 - 6], rate: 5, speed: 0.6, color: '#ffffff', z: 13, hidden: true },
    // the gap between the beak and the water
    dash(0), dash(1), dash(2),
    { id: 'glint', type: 'particles', preset: 'sparkle', region: [JAR.xl + 6, markY(JAR.reach) - 6, JAR.xr - 6, markY(JAR.reach) + 22], rate: 9, speed: 0.3, color: '#ffffff', z: 22, hidden: true },
    { id: 'party', type: 'particles', preset: 'confetti', region: [110, 316, 900, 520], rate: 26, z: 25, hidden: true },
    // the piece of the story that is being read
    { id: 'reading', type: 'shape', shape: 'rect', fill: 'rgba(255,208,40,0.36)', opacity: '0.85+0.15*sin(t*3)', z: 1, w: TXT.w,
      x: `part<=3?${PIECE[0].box[0]}:${PIECE[3].box[0]}`,
      y: `${PIECE.map((p, i) => pick(i + 1, p.box[1])).join('')}${pick(6, MORAL_BOX[1])}${WHY_BOX[1]}`,
      h: `${PIECE.map((p, i) => pick(i + 1, p.box[3])).join('')}${pick(6, MORAL_BOX[3])}${WHY_BOX[3]}` },
    // what the crow thinks and says, and the notes
    { id: 'thirst', type: 'bubble', style: 'thought', text: 'Water! I need water!', x: 440, y: 366, tail: [r1(A[0] + 50), r1(A[1] - 96)], size: 25, z: 32 },
    note('reachNote', 'The water is too low!', 330, 612, '#ffe1e1', { opacity: 0, anim: [{ prop: 'opacity', from: 0, to: 1, delay: 3.2, dur: 0.4 }] }),
    { id: 'idea', type: 'bubble', style: 'thought', text: 'I have an idea!', x: 330, y: 372, tail: [r1(B[0] + 14), r1(B[1] - 100)], size: 26, z: 32, hidden: true, anim: [{ prop: 'opacity', keys: [{ t: 0, v: 1 }, { t: 0.75, v: 1 }, { t: 1, v: 0 }], dur: 1.6, ease: 'linear' }] },
    note('riseNote', 'Each pebble pushes the water up', 330, 612, '#dbe7f7'),
    note('drinkNote', 'Mark 10: now she can drink!', 330, 612, '#e2f5e3'),
    { id: 'moral', type: 'bubble', style: 'caption', text: MORAL, x: 262, y: 380, size: 30, z: 32, hidden: true, anim: [{ prop: 'scale', from: 0.4, to: 1, dur: 0.7, ease: 'back' }] },
    note('levelNote', 'Pebbles: {n:0}    Water: mark {lvl:0}', 330, 612, '#fff9c4'),
    note('canDrink', 'The crow can drink!', 812, 470, '#e2f5e3', { visible: `n>=${NEED}` }),
  ],
  steps: [
    { id: 's1', title: 'A hot day', narration: STORY[0].join(' '), set: { n: 0, part: 1 }, show: ['crowA', 'thirst'], hide: except() },
    { id: 's2', title: 'A little water', narration: STORY[1].join(' '), say: [{ speaker: 'Crow', text: 'Oh no! I cannot reach the water.', el: 'crowB' }], set: { part: 2 }, show: ['crowB', 'gap0', 'gap1', 'gap2', 'reachNote'], hide: ['crowA', 'thirst'] },
    { id: 's3', title: 'An idea', narration: STORY[2].join(' '), set: { part: 3 }, show: ['crowCarry', 'idea', 'peb1', 'rise1', 'tint', 'fizz'], hide: ['crowB', 'gap0', 'gap1', 'gap2', 'reachNote'] },
    { id: 's4', title: 'Pebble after pebble', narration: STORY[3].join(' '), say: [{ speaker: 'Crow', text: 'One more! And one more! The water is rising!', el: 'crowC' }], set: { part: 4 }, show: ['crowC', ...STORY_PEB.slice(1), ...SLABS.slice(1), 'riseNote'], hide: ['idea', 'crowCarry'] },
    { id: 's5', title: 'The crow drinks', narration: STORY[4].join(' '), say: [{ speaker: 'Crow', text: 'Aah! Cool, sweet water.', el: 'crowD' }], set: { part: 5 }, show: ['crowD', 'drinkNote', 'glint'], hide: ['crowC', 'riseNote'] },
    { id: 's6', title: 'The moral, and your turn', narration: `The moral of the story: ${MORAL.charAt(0).toLowerCase()}${MORAL.slice(1)} Each pebble lifts the water by one mark. Drag the slider. How many pebbles does the crow need?`, set: { part: 6, n: 2 }, show: ['moral', 'party', 'crowE', 'waterN', 'surface', 'levelNote', 'canDrink', 'gap0', 'gap1', 'gap2', ...PUT], hide: ['crowD', 'drinkNote', 'glint', ...STORY_PEB, ...SLABS] },
  ],
  interactions: [{ type: 'slider', var: 'n', label: 'Pebbles in the pitcher' }],
  audio: {
    narrator: { style: 'a warm storyteller, telling a fable to children' },
    speakers: { Crow: { style: 'a small, bright, slightly croaky voice; quick and clever', desc: 'a clever black crow, thirsty on a hot day' } },
    ambience: 'wind',
    sfx: [{ on: 'step:s2', name: 'swoosh' }, { on: 'step:s3', name: 'pop' }, { on: 'step:s4', name: 'splash' }, { on: 'step:s5', name: 'sparkle' }, { on: 'step:s6', name: 'chime' }],
  },
};
