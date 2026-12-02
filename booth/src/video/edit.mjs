// The demo video edit, version 2: every shot carries the voiceover line written for it (booth/video/VOICEOVER.md), so
// what you hear is what you see. Line times come from booth/video/made/lines.json (node booth/src/video/lines.mjs).
//   node booth/src/video/edit.mjs   ->  booth/video/made/living-textbook-demo.mp4 (+ a small copy for phones)
// Nothing is played: ffmpeg only. Each segment is 1920 x 1080, 30 fps, AAC 48 kHz stereo, then they are joined.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fonts as baseFonts } from '../parts.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../../apps/server/package.json'));
const { chromium } = require('playwright');
const RAW = path.resolve(here, '../../video/raw'), MADE = path.resolve(here, '../../video/made');
const WORK = path.join(MADE, '.work'); fs.mkdirSync(WORK, { recursive: true });
const boothCss = fs.readFileSync(path.resolve(here, '../booth.css'), 'utf8');
const fonts = baseFonts.replace('family=Kalam', 'family=Noto+Sans:wght@400;700&family=Kalam');
const ff = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const dur = (f) => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();

// ---------------------------------------------------------------- the voiceover lines
const L = JSON.parse(fs.readFileSync(path.join(MADE, 'lines.json'), 'utf8'));
const CAM = L.source;
const line = (id) => { const x = L.lines[id]; if (!x) throw new Error(`line ${id} is missing in lines.json`); return x; };
const srcOf = (id) => line(id).source ?? CAM;
const len = (id) => line(id).end - line(id).start;
// caption text: what was said, with our spellings
const tidy = (s) => s.trim().replace(/\bflash[- ]?light\b/gi, 'Flash-Lite').replace(/\bcolor/gi, 'colour').replace(/\s+/g, ' ');
// a line's captions: its clauses joined into pieces of at most ~70 characters, each shown while it is said
function lineCaps(id, at) {
  const l = line(id), out = [];
  let cur = null;
  for (const c of l.clauses.length ? l.clauses : [{ start: l.start, end: l.end, text: l.text }]) {
    const t0 = c.start - l.start + at, t1 = c.end - l.start + at;
    if (cur && (cur.text + ' ' + c.text).length <= 72) { cur.text += ' ' + c.text; cur.t1 = t1; }
    else { if (cur) out.push(cur); cur = { t0, t1, text: c.text }; }
  }
  if (cur) out.push(cur);
  return out.map((c, i) => [Math.max(0, c.t0 - 0.05), (out[i + 1]?.t0 ?? c.t1 + 0.4) - 0.02, tidy(c.text)]);
}

// ---------------------------------------------------------------- the panels follow the words of W12 and W13
{
  const at = 0.25;
  const rel = (id, re) => { const l = line(id); const c = l.clauses.find((x) => re.test(x.text)); return c ? c.start - l.start + at : null; };
  const l12 = len('W12'), l13 = len('W13');
  const s1 = rel('W12', /second\b|flash/i) ?? 1.2, s2 = rel('W12', /drawing|seven/i) ?? l12 * 0.45, s4 = rel('W12', /check/i) ?? l12 * 0.7;
  const c1 = rel('W13', /27/) ?? l13 * 0.35, c2 = rel('W13', /234|planted mistakes,|caught/i) ?? l13 * 0.55, c3 = rel('W13', /wrong page|283/i) ?? l13 * 0.75;
  const timing = { M1: { length: +(l12 + 1.4).toFixed(2), stages: [s1 + 0.4, s2 + 0.3, s2 + 1.1, s4 + 0.4], saved: +(l12 - 0.2).toFixed(2) },
    M3: { length: +(l13 + 1.6).toFixed(2), cards: [c1, c2, c3, c3 + 1.0], foot: +(l13 - 0.2).toFixed(2) } };
  fs.writeFileSync(path.join(MADE, 'timing.json'), JSON.stringify(timing));
  execFileSync('node', [path.join(here, 'motion.mjs'), 'M1', 'M3'], { stdio: 'inherit' });
}

// ---------------------------------------------------------------- the story, shot by shot
// shot: [kind, file, from, to, fit?] — kind raw|made; fit: a line this shot must be long enough to carry (it holds its
// last frame if needed). voices: [line, at seconds into the segment] (at may be 'shot:N' = the start of shot N).
// appCaps: captions for the app's own voice, in segment seconds.
const SEGMENTS = [
  { id: 'hook', layout: 'phone', shots: [['raw', 'phone-2.mp4', 4.6, 20.5]],
    head: { kick: 'A printed page', title: 'Point a phone at it.', sub: 'Watch the drawing.' },
    appCaps: [[0.5, 4.7, 'This torch sends a narrow beam of white light to a glass prism.'], [4.7, 7.1, 'Watch as the light travels along the printed beam.'], [7.1, 10.3, "It's a straight path right into the glass."], [10.3, 15.7, 'Light goes slower in glass, so the beam bends as it goes in.']] },
  { id: 'intro', layout: 'cam', voice: 'W1' },
  { id: 'explain', layout: 'phone', shots: [['raw', 'phone-2.mp4', 32.4, 51.3]], voices: [['W2', 0.3]],
    head: { kick: 'A voice explains', title: 'Step by step, on the paper.', sub: 'Every line is drawn on the printed figure.' },
    appCaps: [[8.0, 11.6, 'Look at the two ends of the colour band.'], [11.6, 14.9, 'Red bends the least, while violet bends the most.'], [14.9, 18.9, 'Because of this, the colours always come in the same order.']] },
  { id: 'slider', layout: 'phone', shots: [['raw', 'phone-2.mp4', 69.5, 82.6]], voices: [['W3', 0.2]],
    head: { kick: 'Interactive simulation', title: 'Drag a slider.', sub: 'Turn the torch; the fan of colours follows.' },
    appCaps: [[9.0, 13.1, 'If you move the torch, the light enters the prism at a different angle.']] },
  { id: 'tutor', layout: 'phone', shots: [['raw', 'tutor-ask.mp4', 0, 20.5]], voices: [['W4', 0.2]], screen: 'full',
    head: { kick: 'Ask anything', title: 'Stop it with your voice.', sub: 'The tutor stops, answers, and carries on.' },
    appCaps: [[7.1, 8.8, 'Student: "What is one oscillation?"'], [8.8, 14.0, 'One oscillation is completed when the bob starts at the mean position,'], [14.0, 19.6, 'moves to extreme position A, goes to extreme position B, and then returns.']] },
  { id: 'desk', layout: 'phone', shots: [['raw', 'phone-2.mp4', 94.0, 111.0]], voices: [['W5', 0.8]],
    head: { kick: 'On my desk', title: 'It stands on the table.', sub: 'The same prism, in 3D, in AR.' } },
  { id: 'story', layout: 'phone', shots: [['raw', 'phone-1.mp4', 0.0, 6.0, 'W6'], ['raw', 'phone-1.mp4', 32.2, 46.3], ['raw', 'phone-1.mp4', 52.6, 58.9], ['raw', 'phone-1.mp4', 57.3, 57.35, 'W7']], voices: [['W6', 0.3], ['W7', 'shot:3']],
    head: { kick: 'Stories', title: 'Story pages become films.', sub: 'You choose what happens next.' },
    appCaps: [['shot:1', 13.9, 'He sprinkled a pinch of ashes on it, and lo, it sprouted blossoms until it became a cloud of pink blooms.'], ['shot:2', 6.3, '"Get down on your knees! Get down on your knees!"']] },
  { id: 'library', layout: 'full', shots: [['made', 'S1.mp4', 0.6, 6.0, 'W8'], ['made', 'S2.mp4', 0.6, 7.0, 'W9'], ['made', 'M4.mp4', 2.6, 7.0, 'W10']], voices: [['W8', 'shot:0'], ['W9', 'shot:1'], ['W10', 'shot:2']], bubble: true },
  { id: 'tech', layout: 'full', shots: [['made', 'M2.mp4', 0, 8, 'W11'], ['made', 'M1.mp4', 0, 99, 'W12'], ['made', 'M3.mp4', 0, 99, 'W13']], voices: [['W11', 'shot:0'], ['W12', 'shot:1'], ['W13', 'shot:2']], bubble: true },
  { id: 'end', layout: 'full', shots: [['made', 'END.mp4', 0, 7, 'W14']], voices: [['W14', 0.6]], tail: 1.8 },
];

// ---------------------------------------------------------------- pictures: backgrounds, captions (rendered once)
const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8">${fonts}<style>${boothCss}</style><style>
  :root { --W: 1920px; --H: 1080px; } body { background: transparent; }
  .bg { position: absolute; inset: 0; background: var(--paper); }
  .left { position: absolute; left: 130px; top: 0; bottom: 0; width: 900px; display: flex; flex-direction: column; justify-content: center; gap: 22px; }
  .kick { align-self: flex-start; font: 700 26px/1 'Noto Sans', sans-serif; letter-spacing: 0.14em; text-transform: uppercase; color: #fff; background: var(--marker); padding: 12px 18px; border-radius: 8px; }
  h1 { font-size: 92px; line-height: 1.02; } .sub { font-size: 40px; color: var(--pencil-soft); line-height: 1.2; }
  .phone { position: absolute; left: 1210px; top: 44px; width: 494px; height: 992px; background: #2d2d2d; border-radius: 46px; box-shadow: 14px 14px 0 0 rgba(45,45,45,0.25); }
  .cap { position: absolute; display: flex; justify-content: center; }
  .cap span { background: var(--postit); border: 3px solid var(--pencil); border-radius: var(--wobbly-md); box-shadow: 6px 6px 0 0 var(--pencil); padding: 14px 26px 10px; font-family: var(--font-body); font-size: 42px; line-height: 1.22; text-align: center; max-width: 100%; }
  .cap.app span { background: #fff; border-color: #2d5da1; box-shadow: 6px 6px 0 0 #2d5da1; }
  .tag { position: absolute; left: 80px; bottom: 170px; display: flex; flex-direction: column; gap: 8px; }
  .tag b { font-family: var(--font-head); font-size: 56px; color: #fff; text-shadow: 0 2px 12px rgba(0,0,0,0.6); }
  .tag i { font: 700 24px/1 'Noto Sans', sans-serif; font-style: normal; letter-spacing: 0.12em; text-transform: uppercase; color: #fff; background: var(--marker); padding: 10px 14px; border-radius: 6px; align-self: flex-start; }
</style></head><body>${body}</body></html>`;
const dots = `<svg class="dots" aria-hidden="true"><defs><pattern id="dp" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="22" cy="22" r="2.2" fill="#e5e0d8"/></pattern></defs><rect width="100%" height="100%" fill="url(#dp)"/></svg>`;
const pics = [];
const pic = (name, body) => { pics.push({ name, body }); return path.join(WORK, `${name}.png`); };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const capPic = (name, text, where, app) => pic(name, `<div class="cap${app ? ' app' : ''}" style="${where === 'left' ? 'left:90px;width:1040px;bottom:70px' : 'left:160px;right:160px;bottom:60px'}"><span>${esc(text)}</span></div>`);

// ---------------------------------------------------------------- lay out each segment: shot lengths, voice times, captions
for (const s of SEGMENTS) {
  if (s.layout === 'cam') { s.length = len(s.voice) + 0.3; s.voices = [[s.voice, 0.1]]; }
  else {
    s.shotPlan = []; let t = 0;
    for (const [kind, file, a, b0, fit] of s.shots) {
      const f = kind === 'raw' ? path.join(RAW, file) : path.join(MADE, file);
      const b = Math.min(b0, dur(f));
      const natural = b - a, need = fit ? len(fit) + 0.9 : 0;
      const shotLen = fit ? Math.max(need, Math.min(natural, need + 2.0)) : natural;
      s.shotPlan.push({ f, a, play: Math.min(natural, shotLen), hold: Math.max(0, shotLen - natural), start: t, len: shotLen });
      t += shotLen;
    }
    s.length = t + (s.tail ?? 0);
  }
  const at = (x) => (typeof x === 'string' && x.startsWith('shot:') ? s.shotPlan[+x.slice(5)].start + 0.25 : x);
  s.voicePlan = (s.voices ?? []).map(([id, x]) => ({ id, at: at(x), len: len(id) }));
  // the segment is at least as long as its last voice
  for (const v of s.voicePlan) s.length = Math.max(s.length, v.at + v.len + 0.4);
  const where = s.layout === 'phone' ? 'left' : 'center';
  const caps = [];
  for (const v of s.voicePlan) for (const c of lineCaps(v.id, v.at)) caps.push([...c, false]);
  for (const [t0, t1, text] of s.appCaps ?? []) {
    const a0 = at(t0), a1 = typeof t0 === 'string' ? a0 + t1 - 0.25 : t1;
    // the app's captions give way while the voice speaks
    if (!s.voicePlan.some((v) => a0 < v.at + v.len && a1 > v.at)) caps.push([a0, a1, text, true]);
  }
  s.capPics = caps.map(([t0, t1, text, app], i) => [t0, t1, capPic(`cap-${s.id}-${i}`, text, where, app)]);
  if (s.layout === 'phone') s.bg = pic(`bg-${s.id}`, `<div class="bg">${dots}<div class="left"><span class="kick">${esc(s.head.kick)}</span><h1>${esc(s.head.title)}</h1><div class="sub">${esc(s.head.sub)}</div></div><div class="phone"></div></div>`);
  if (s.layout === 'cam') {
    const l = line(s.voice), c = l.clauses.find((x) => /hardeep/i.test(x.text));
    if (c) { s.name = [c.start - l.start + 0.1, c.start - l.start + 4.5]; s.namePic = pic('name', `<div class="tag"><i>Team Malwa, India</i><b>Hardeep Singh</b></div>`); }
  }
}
const browser = await chromium.launch({ args: ['--mute-audio'] });
const pg = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
for (const p of pics) {
  fs.writeFileSync(path.join(WORK, 'p.html'), page(p.body));
  await pg.goto(`file://${path.join(WORK, 'p.html')}`, { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(WORK, `${p.name}.png`), omitBackground: true });
}
await browser.close();
execFileSync('magick', ['-size', '466x964', 'xc:black', '-fill', 'white', '-draw', 'roundrectangle 0,0 465,963 34,34', path.join(WORK, 'phone-mask.png')]);
execFileSync('magick', ['-size', '300x300', 'xc:black', '-fill', 'white', '-draw', 'circle 150,150 150,2', path.join(WORK, 'bubble-mask.png')]);
execFileSync('magick', ['-size', '316x316', 'xc:none', '-fill', 'none', '-stroke', '#2d2d2d', '-strokewidth', '7', '-draw', 'circle 158,158 158,6', path.join(WORK, 'bubble-ring.png')]);

// ---------------------------------------------------------------- render each segment
const VOICE = 'highpass=f=100,afftdn=nf=-25:nr=14,acompressor=threshold=-24dB:ratio=3:attack=5:release=90,volume=3.2';
const files = [];
for (const s of SEGMENTS) {
  const out = path.join(WORK, `seg-${s.id}.mp4`);
  const inputs = [], f = [];
  const add = (args) => { inputs.push(...args); return inputs.filter((x) => x === '-i').length - 1; };
  const D = s.length.toFixed(3);
  let v = 'base';
  if (s.layout === 'cam') {
    const l = line(s.voice);
    const i = add(['-ss', String(Math.max(0, l.start - 0.1)), '-t', D, '-i', srcOf(s.voice)]);
    f.push(`[${i}:v]scale=1920:1080:force_original_aspect_ratio=increase,crop=1920:1080,eq=brightness=0.04:contrast=1.06:saturation=1.08:gamma=1.12,fps=30,setsar=1,format=yuv420p[base]`);
  } else {
    const parts = s.shotPlan.map((p) => {
      const i = add(['-ss', String(p.a), '-t', String(p.play), '-i', p.f]);
      const hold = p.hold > 0.01 ? `,tpad=stop_mode=clone:stop_duration=${p.hold.toFixed(3)}` : '';
      if (s.layout === 'phone') {
        const crop = s.screen === 'full' ? '' : 'crop=iw:ih-112:0:112,';
        f.push(`[${i}:v]${crop}scale=466:964:force_original_aspect_ratio=increase,crop=466:964,fps=30,setsar=1${hold},format=yuva420p[c${i}]`);
      } else f.push(`[${i}:v]scale=1920:1080,fps=30,setsar=1${hold},format=yuv420p[c${i}]`);
      return { ...p, i };
    });
    if (parts.length > 1) f.push(`${parts.map((p) => `[c${p.i}]`).join('')}concat=n=${parts.length}:v=1:a=0[cat]`);
    const cat = parts.length > 1 ? 'cat' : `c${parts[0].i}`;
    const total = parts.reduce((x, p) => x + p.len, 0), extra = s.length - total;
    f.push(`[${cat}]${extra > 0.01 ? `tpad=stop_mode=clone:stop_duration=${extra.toFixed(3)}` : 'null'}[held]`);
    if (s.layout === 'phone') {
      const b = add(['-loop', '1', '-t', D, '-i', s.bg]);
      const m = add(['-loop', '1', '-t', D, '-i', path.join(WORK, 'phone-mask.png')]);
      f.push(`[${m}:v]format=gray[pm]`, `[held][pm]alphamerge[ph]`, `[${b}:v]scale=1920:1080,format=yuv420p,fps=30[pb]`, `[pb][ph]overlay=1224:58:shortest=1[base]`);
      // the app's own sound: full, but low while the voice speaks
      const aParts = parts.map((p) => { const j = add(['-ss', String(p.a), '-t', String(p.play), '-i', p.f]); f.push(`[${j}:a]aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=${p.len.toFixed(3)}[ap${j}]`); return `[ap${j}]`; });
      f.push(`${aParts.join('')}concat=n=${aParts.length}:v=0:a=1[appraw]`);
      const duck = s.voicePlan.map((x) => `between(t,${(x.at - 0.15).toFixed(2)},${(x.at + x.len + 0.1).toFixed(2)})`).join('+') || '0';
      f.push(`[appraw]volume='if(${duck},0.12,1)':eval=frame,apad=whole_dur=${D}[app]`);
    } else f.push('[held]null[base]');
  }
  // voices, and the webcam bubble while each one speaks
  const vlabels = [];
  for (const [k, x] of s.voicePlan.entries()) {
    const l = line(x.id);
    const j = add(['-ss', String(l.start), '-t', x.len.toFixed(3), '-i', srcOf(x.id)]);
    f.push(`[${j}:a]${VOICE},aresample=48000,aformat=channel_layouts=stereo,adelay=${Math.round(x.at * 1000)}|${Math.round(x.at * 1000)},apad=whole_dur=${D}[vo${k}]`);
    vlabels.push(`[vo${k}]`);
    if (s.layout !== 'cam' && (s.bubble || s.layout === 'phone') && s.id !== 'end') {
      const m = add(['-loop', '1', '-t', x.len.toFixed(3), '-i', path.join(WORK, 'bubble-mask.png')]);
      const r = add(['-loop', '1', '-t', x.len.toFixed(3), '-i', path.join(WORK, 'bubble-ring.png')]);
      const [bx, by] = s.layout === 'phone' ? [860, 110] : [1560, 60];
      f.push(`[${j}:v]crop=ih*0.83:ih*0.83:(iw-ih*0.83)/2:0,scale=300:300,eq=brightness=0.04:gamma=1.12,fps=30,format=yuva420p,setpts=PTS-STARTPTS+${x.at.toFixed(3)}/TB[bv${k}]`, `[${m}:v]setpts=PTS-STARTPTS+${x.at.toFixed(3)}/TB,format=gray[bm${k}]`, `[bv${k}][bm${k}]alphamerge[bub${k}]`,
        `[${v}][bub${k}]overlay=${bx}:${by}:eof_action=pass:enable='between(t,${x.at.toFixed(2)},${(x.at + x.len).toFixed(2)})'[vb${k}]`,
        `[${r}:v]setpts=PTS-STARTPTS+${x.at.toFixed(3)}/TB[rr${k}]`, `[vb${k}][rr${k}]overlay=${bx - 8}:${by - 8}:eof_action=pass:enable='between(t,${x.at.toFixed(2)},${(x.at + x.len).toFixed(2)})'[vr${k}]`);
      v = `vr${k}`;
    }
  }
  if (s.namePic) { const k = add(['-i', s.namePic]); f.push(`[${v}][${k}:v]overlay=0:0:enable='between(t,${s.name[0].toFixed(2)},${s.name[1].toFixed(2)})'[vn]`); v = 'vn'; }
  for (const [t0, t1, p] of s.capPics) { const k = add(['-i', p]); f.push(`[${v}][${k}:v]overlay=0:0:enable='between(t,${t0.toFixed(2)},${t1.toFixed(2)})'[vc${k}]`); v = `vc${k}`; }
  f.push(`[${v}]format=yuv420p[vout]`);
  const mix = [...(s.layout === 'phone' ? ['[app]'] : []), ...vlabels];
  if (mix.length > 1) f.push(`${mix.join('')}amix=inputs=${mix.length}:duration=longest:normalize=0[aout]`);
  else if (mix.length === 1) f.push(`${mix[0]}anull[aout]`);
  else { const k = add(['-f', 'lavfi', '-t', D, '-i', 'anullsrc=r=48000:cl=stereo']); f.push(`[${k}:a]anull[aout]`); }
  ff([...inputs, '-filter_complex', f.join(';'), '-map', '[vout]', '-map', '[aout]', '-t', D, '-r', '30', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', out]);
  files.push(out);
  console.log(`${s.id.padEnd(8)} ${s.length.toFixed(1)} s   voices: ${s.voicePlan.map((x) => `${x.id}@${x.at.toFixed(1)}`).join(' ') || '-'}`);
}

// ---------------------------------------------------------------- join, one loudness pass, and a small copy for phones
fs.writeFileSync(path.join(WORK, 'list.txt'), files.map((x) => `file '${x}'`).join('\n'));
const joined = path.join(WORK, 'joined.mp4');
ff(['-f', 'concat', '-safe', '0', '-i', path.join(WORK, 'list.txt'), '-c', 'copy', joined]);
const final = path.join(MADE, 'living-textbook-demo.mp4');
ff(['-i', joined, '-c:v', 'copy', '-af', 'loudnorm=I=-16:LRA=9:TP=-1.5', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', final]);
ff(['-i', final, '-vf', 'scale=1280:-2', '-c:v', 'libx264', '-crf', '30', '-preset', 'slow', '-c:a', 'aac', '-b:a', '96k', path.join(MADE, 'living-textbook-demo-small.mp4')]);
console.log(`\n${final}: ${dur(final).toFixed(1)} s`);
