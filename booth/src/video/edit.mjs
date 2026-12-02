// The demo video edit: every segment is made at 1920 x 1080, 30 fps, AAC 48 kHz stereo, then they are joined.
//   node booth/src/video/edit.mjs        ->  booth/video/made/living-textbook-demo.mp4
// Nothing is played: ffmpeg only. Inputs in booth/video/raw (your recordings) and booth/video/made (mine).
// Times in the spec are seconds in the source file. Captions follow the transcripts (Gemini 3.8 Flash, read aloud
// by nobody: the audio was sent as a file).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fonts as baseFonts, wordmark } from '../parts.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../../apps/server/package.json'));
const { chromium } = require('playwright');
const RAW = path.resolve(here, '../../video/raw'), MADE = path.resolve(here, '../../video/made');
const WORK = path.join(MADE, '.work'); fs.mkdirSync(WORK, { recursive: true });
const boothCss = fs.readFileSync(path.resolve(here, '../booth.css'), 'utf8');
const fonts = baseFonts.replace('family=Kalam', 'family=Noto+Sans:wght@400;700&family=Kalam');
const raw = (f) => path.join(RAW, f), made = (f) => path.join(MADE, f);
const CAM = raw('webcam-1.mp4');

// ---------------------------------------------------------------- the story
// phone clips: [file, from, to]; voice: [from, to] in the webcam file; caps: [t0, t1, text] relative to the segment
const SEGMENTS = [
  { id: 'hook', type: 'phone', clip: ['phone-2.mp4', 4.6, 17.2], app: 1,
    head: { kick: 'A printed page', title: 'Point a phone at it.', sub: 'Watch the drawing.' },
    caps: [[0.5, 4.7, 'This torch sends a narrow beam of white light to a glass prism.'], [4.7, 7.1, 'Watch as the light travels along the printed beam.'], [7.1, 10.3, "It's a straight path right into the glass."], [10.3, 12.6, 'Light goes slower in glass, so the beam bends as it goes in.']] },
  { id: 'intro', type: 'cam', voice: [0.0, 16.9], name: [10.4, 16.6],
    caps: [[0.0, 2.5, 'This is a normal class 10 science book.'], [2.5, 5.1, 'Every student in India has one like this.'], [5.1, 7.4, 'The drawings are flat.'], [7.4, 10.7, 'A prism is a triangle and seven lines.'], [10.7, 12.4, 'I am Hardeep.'], [12.4, 14.6, 'We are Team Malwa from India.'], [14.6, 16.9, 'We built Living Textbook.']] },
  { id: 'any', type: 'phone', clip: ['phone-2.mp4', 26.4, 32.0], app: 0.2, voice: [16.8, 22.2], bubble: true,
    head: { kick: 'Living Textbook', title: 'Any page of any book.', sub: 'AI makes the lesson from the page.' },
    caps: [[0, 5.4, 'Point your phone at any page of any book, and it comes alive.']] },
  { id: 'tutor', type: 'phone', clip: ['phone-2.mp4', 32.4, 51.3], app: 1,
    head: { kick: 'A voice explains', title: 'Step by step, on the paper.', sub: 'Every line is drawn on the printed figure.' },
    caps: [[0, 4.5, 'You can see red, orange, yellow, green, blue, indigo, and violet.'], [4.5, 8.0, 'This band of colours is called a spectrum.'], [8.0, 11.6, 'Look at the two ends of the colour band.'], [11.6, 14.9, 'Red bends the least, while violet bends the most.'], [14.9, 18.9, 'Because of this, the colours always come in the same order.']] },
  { id: 'slider', type: 'phone', clip: ['phone-2.mp4', 66.0, 82.5], app: 1,
    head: { kick: 'Interactive simulation', title: 'Drag a slider.', sub: 'Turn the torch; the fan of colours follows.' },
    caps: [[0.1, 2.5, 'Now you try.'], [2.5, 5.1, 'Drag the slider to turn the torch.'], [5.1, 10.3, 'Watch the fan of colours open and close, and see where each colour lands.'], [12.5, 16.5, 'If you move the torch, the light enters the prism at a different angle.']] },
  { id: 'A2', type: 'card', dur: 5, kick: 'To record: shot A2', title: 'A book the app has never seen', sub: 'Real time, no cuts: the lesson is made while you watch.' },
  { id: 'A3', type: 'card', dur: 4, kick: 'To record: shot A3', title: 'Ask the tutor a question', sub: 'It stops, answers, and the page follows.' },
  { id: 'desk', type: 'phone', clip: ['phone-2.mp4', 95.5, 111.5], app: 1, voice: [22.0, 28.2], bubble: true,
    head: { kick: 'On my desk', title: 'It stands on the table.', sub: 'The same prism, in 3D, in AR.' },
    caps: [[0, 6.2, 'A diagram from the page can stand on your table in 3D, and you can walk around it.']] },
  { id: 'story', type: 'phone', clips: [['phone-1.mp4', 4.0, 11.0], ['phone-1.mp4', 32.2, 46.0], ['phone-1.mp4', 52.6, 61.6]], app: 0.2, voice: [28.1, 35.0], bubble: true, appFull: 7.0,
    head: { kick: 'Stories', title: 'Story pages become films.', sub: 'You choose what happens next.' },
    caps: [[0, 6.9, 'Story pages become short films, and you choose what happens next.'], [7.2, 20.8, 'He sprinkled a pinch of ashes on it, and lo, it sprouted blossoms until it became a cloud of pink blooms.'], [21.0, 26.6, 'As the train approached, he climbed up into an old withered cherry tree.'], [26.6, 29.8, '"Get down on your knees! Get down on your knees!"']] },
  { id: 'library', type: 'made', clips: [['S1.mp4', 0.6, 5.6], ['S2.mp4', 0.6, 6.6], ['M4.mp4', 2.6, 6.9]], voice: [34.9, 49.8], bubble: true,
    caps: [[0, 5.9, 'There is a library of school books inside, about more than 20,000 pages.'], [5.9, 14.9, 'You can search in English or Hindi, and every lesson has modes for colour blindness, dyslexia, and low vision.']] },
  { id: 'tech', type: 'made', clips: [['M2.mp4', 0, 4.9, 4.9], ['M1.mp4', 0, 9, 14.1], ['M3.mp4', 0, 8, 14.3], ['M1.mp4', 8.6, 9, 5.4]], voice: [49.7, 88.4], bubble: true,
    caps: [[0, 4.9, 'Under the hood: one Cloud Run service and Gemini.'], [4.9, 9.0, 'Gemini Flash-Lite reads the page in a second.'], [9.0, 13.7, 'Gemini Pro Hydrogen builds the moving screen.'], [13.7, 19.0, 'A second Gemini model checks every number against the page before you see it.'], [19.0, 33.3, 'In our test, it read 27 of 27 numbers right, caught all of the 234 mistakes that we planted, and never named a wrong page in more than 300 pages.'], [33.3, 38.7, 'Firestore keeps every lesson, so the next student opens it at once.']] },
  { id: 'end', type: 'made', clips: [['END.mp4', 0, 7, 7]], voice: [102.4, 114.5], bubble: false,
    caps: [[0, 3.1, 'Every printed page can teach.'], [3.1, 5.9, 'Point your phone at any page.'], [5.9, 12.0, 'Living Textbook, from Team Malwa, made in India.']] },
];

// ---------------------------------------------------------------- pictures: backgrounds, captions, cards (rendered once)
const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8">${fonts}<style>${boothCss}</style><style>
  :root { --W: 1920px; --H: 1080px; } body { background: transparent; }
  .bg { position: absolute; inset: 0; background: var(--paper); }
  .left { position: absolute; left: 130px; top: 0; bottom: 0; width: 900px; display: flex; flex-direction: column; justify-content: center; gap: 22px; }
  .kick { align-self: flex-start; font: 700 26px/1 'Noto Sans', sans-serif; letter-spacing: 0.14em; text-transform: uppercase; color: #fff; background: var(--marker); padding: 12px 18px; border-radius: 8px; }
  h1 { font-size: 92px; line-height: 1.02; } .sub { font-size: 40px; color: var(--pencil-soft); line-height: 1.2; }
  .phone { position: absolute; left: 1210px; top: 44px; width: 494px; height: 992px; background: #2d2d2d; border-radius: 46px; box-shadow: 14px 14px 0 0 rgba(45,45,45,0.25); }
  .cap { position: absolute; display: flex; justify-content: center; }
  .cap span { background: var(--postit); border: 3px solid var(--pencil); border-radius: var(--wobbly-md); box-shadow: 6px 6px 0 0 var(--pencil); padding: 14px 26px 10px; font-family: var(--font-body); font-size: 42px; line-height: 1.22; text-align: center; max-width: 100%; }
  .tag { position: absolute; left: 80px; bottom: 150px; display: flex; flex-direction: column; gap: 8px; }
  .tag b { font-family: var(--font-head); font-size: 56px; color: #fff; text-shadow: 0 2px 12px rgba(0,0,0,0.6); }
  .tag i { font: 700 24px/1 'Noto Sans', sans-serif; font-style: normal; letter-spacing: 0.12em; text-transform: uppercase; color: #fff; background: var(--marker); padding: 10px 14px; border-radius: 6px; align-self: flex-start; }
</style></head><body>${body}</body></html>`;
const dots = `<svg class="dots" aria-hidden="true"><defs><pattern id="dp" width="44" height="44" patternUnits="userSpaceOnUse"><circle cx="22" cy="22" r="2.2" fill="#e5e0d8"/></pattern></defs><rect width="100%" height="100%" fill="url(#dp)"/></svg>`;
const pics = [];
const pic = (name, body) => { pics.push({ name, body }); return path.join(WORK, `${name}.png`); };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const capPic = (seg, i, text, where) => pic(`cap-${seg}-${i}`, `<div class="cap" style="${where === 'left' ? 'left:90px;width:1040px;bottom:70px' : 'left:160px;right:160px;bottom:60px'}"><span>${esc(text)}</span></div>`);

for (const s of SEGMENTS) {
  if (s.type === 'phone') s.bg = pic(`bg-${s.id}`, `<div class="bg">${dots}<div class="left"><span class="kick">${esc(s.head.kick)}</span><h1>${esc(s.head.title)}</h1><div class="sub">${esc(s.head.sub)}</div></div><div class="phone"></div></div>`);
  if (s.type === 'card') s.bg = pic(`card-${s.id}`, `<div class="bg">${dots}<div class="left" style="width:1600px"><span class="kick" style="background:var(--pencil)">${esc(s.kick)}</span><h1>${esc(s.title)}</h1><div class="sub">${esc(s.sub)}</div></div></div>`);
  if (s.name) s.namePic = pic(`name-${s.id}`, `<div class="tag"><i>Team Malwa, India</i><b>Hardeep Singh</b></div>`);
  s.capPics = (s.caps ?? []).map(([t0, t1, text], i) => [t0, t1, capPic(s.id, i, text, s.type === 'phone' ? 'left' : 'center')]);
}
const browser = await chromium.launch({ args: ['--mute-audio'] });
const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
const pg = await ctx.newPage();
for (const p of pics) {
  fs.writeFileSync(path.join(WORK, 'p.html'), page(p.body));
  await pg.goto(`file://${path.join(WORK, 'p.html')}`, { waitUntil: 'networkidle' });
  await pg.evaluate(() => document.fonts.ready);
  await pg.screenshot({ path: path.join(WORK, `${p.name}.png`), omitBackground: true });
}
await browser.close();
// the phone screen's rounded corners and the round webcam bubble, as masks
execFileSync('magick', ['-size', '466x964', 'xc:black', '-fill', 'white', '-draw', 'roundrectangle 0,0 465,963 34,34', path.join(WORK, 'phone-mask.png')]);
execFileSync('magick', ['-size', '300x300', 'xc:black', '-fill', 'white', '-draw', 'circle 150,150 150,2', path.join(WORK, 'bubble-mask.png')]);
execFileSync('magick', ['-size', '316x316', 'xc:none', '-fill', 'none', '-stroke', '#2d2d2d', '-strokewidth', '7', '-draw', 'circle 158,158 158,6', path.join(WORK, 'bubble-ring.png')]);

// ---------------------------------------------------------------- one segment at a time
const VOICE = 'highpass=f=100,afftdn=nf=-25:nr=14,acompressor=threshold=-24dB:ratio=3:attack=5:release=90,volume=3.2';
const ff = (args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });
const files = [];
for (const s of SEGMENTS) {
  const out = path.join(WORK, `seg-${s.id}.mp4`);
  const inputs = [], f = [];
  const add = (args) => { inputs.push(...args); return inputs.filter((x) => x === '-i').length - 1; };
  const voiceLen = s.voice ? s.voice[1] - s.voice[0] : 0;
  let dur, vlabel = 'base';

  if (s.type === 'card') {
    dur = s.dur;
    const i = add(['-loop', '1', '-t', String(dur), '-i', s.bg]);
    f.push(`[${i}:v]scale=1920:1080,format=yuv420p,fps=30[base]`);
  } else if (s.type === 'cam') {
    dur = voiceLen;
    const i = add(['-ss', String(s.voice[0]), '-t', String(dur), '-i', CAM]);
    f.push(`[${i}:v]scale=1920:1080:flags=lanczos,eq=brightness=0.04:contrast=1.06:saturation=1.08:gamma=1.12,fps=30,format=yuv420p[base]`);
  } else {
    // a list of clips, each [file, from, to, hold-until]
    const clips = s.clips ?? [s.clip];
    const parts = clips.map(([file, a, b, hold]) => {
      const i = add(['-ss', String(a), '-t', String(b - a), '-i', s.type === 'phone' ? raw(file) : made(file)]);
      const len = b - a, pad = hold && hold > len ? hold - len : 0;
      const label = `c${i}`;
      if (s.type === 'phone') f.push(`[${i}:v]crop=iw:ih-112:0:112,scale=466:964:force_original_aspect_ratio=increase,crop=466:964,fps=30,setsar=1${pad ? `,tpad=stop_mode=clone:stop_duration=${pad}` : ''},format=yuva420p[${label}]`);
      else f.push(`[${i}:v]scale=1920:1080,fps=30,setsar=1${pad ? `,tpad=stop_mode=clone:stop_duration=${pad}` : ''},format=yuv420p[${label}]`);
      return { label, len: len + pad, file, a, i };
    });
    const total = parts.reduce((x, p) => x + p.len, 0);
    dur = Math.max(total, voiceLen);
    const last = parts.length > 1 ? 'cat' : parts[0].label;
    if (parts.length > 1) f.push(`${parts.map((p) => `[${p.label}]`).join('')}concat=n=${parts.length}:v=1:a=0[cat]`);
    // hold the last picture if the voice is longer
    const extra = Math.max(0, voiceLen - total);
    const held = extra > 0 ? 'held' : last;
    if (extra > 0) f.push(`[${last}]tpad=stop_mode=clone:stop_duration=${extra.toFixed(3)}[held]`);
    if (s.type === 'phone') {
      const b = add(['-loop', '1', '-t', String(dur), '-i', s.bg]);
      const m = add(['-loop', '1', '-t', String(dur), '-i', path.join(WORK, 'phone-mask.png')]);
      f.push(`[${m}:v]format=gray,scale=466:964[pm]`, `[${held}][pm]alphamerge[ph]`, `[${b}:v]scale=1920:1080,format=yuv420p,fps=30[pb]`, `[pb][ph]overlay=1224:58:shortest=1[base]`);
    } else f.push(`[${held}]null[base]`);
    // the app's own sound, from the phone clips
    if (s.type === 'phone') {
      const aParts = parts.map((p) => { const j = add(['-ss', String(p.a), '-t', String(p.len), '-i', raw(p.file)]); return `[${j}:a]aresample=48000,aformat=channel_layouts=stereo[ap${j}]`; });
      f.push(...aParts);
      const labels = aParts.map((x) => x.match(/\[(ap\d+)\]$/)[1]);
      f.push(`${labels.map((l) => `[${l}]`).join('')}concat=n=${labels.length}:v=0:a=1[appraw]`);
      // quieter under the voice, full after it (appFull: from that second on)
      const lo = s.app ?? 1, from = s.appFull ?? (s.voice ? voiceLen : 0);
      f.push(`[appraw]volume='if(lt(t,${from}),${lo},1)':eval=frame,apad=whole_dur=${dur.toFixed(3)}[app]`);
    }
  }
  // the voice and the round webcam bubble
  if (s.voice && s.type !== 'cam') {
    const j = add(['-ss', String(s.voice[0]), '-t', String(voiceLen), '-i', CAM]);
    f.push(`[${j}:a]${VOICE},aresample=48000,aformat=channel_layouts=stereo,apad=whole_dur=${dur.toFixed(3)}[voice]`);
    if (s.bubble) {
      const m = add(['-loop', '1', '-t', String(voiceLen), '-i', path.join(WORK, 'bubble-mask.png')]);
      const r = add(['-loop', '1', '-t', String(voiceLen), '-i', path.join(WORK, 'bubble-ring.png')]);
      f.push(`[${j}:v]crop=600:600:340:20,scale=300:300,eq=brightness=0.04:gamma=1.12,fps=30,format=yuva420p[bv]`, `[${m}:v]format=gray[bm]`, `[bv][bm]alphamerge[bub]`,
        `[${vlabel}][bub]overlay=${s.type === 'phone' ? 860 : 1560}:${s.type === 'phone' ? 110 : 60}:eof_action=pass[vb]`, `[vb][${r}:v]overlay=${s.type === 'phone' ? 852 : 1552}:${s.type === 'phone' ? 102 : 52}:eof_action=pass[vr]`);
      vlabel = 'vr';
    }
  } else if (s.type === 'cam') {
    const j = add(['-ss', String(s.voice[0]), '-t', String(voiceLen), '-i', CAM]);
    f.push(`[${j}:a]${VOICE},aresample=48000,aformat=channel_layouts=stereo[voice]`);
  }
  // pictures on top: name tag and captions, each at its own time
  if (s.namePic) { const k = add(['-i', s.namePic]); f.push(`[${vlabel}][${k}:v]overlay=0:0:enable='between(t,${s.name[0]},${s.name[1]})'[vn]`); vlabel = 'vn'; }
  for (const [t0, t1, p] of s.capPics) { const k = add(['-i', p]); const o = `vc${k}`; f.push(`[${vlabel}][${k}:v]overlay=0:0:enable='between(t,${t0},${t1})'[${o}]`); vlabel = o; }
  f.push(`[${vlabel}]format=yuv420p[vout]`);
  // the sound of the segment
  const hasApp = s.type === 'phone', hasVoice = !!s.voice;
  if (hasApp && hasVoice) f.push(`[app][voice]amix=inputs=2:duration=longest:normalize=0[aout]`);
  else if (hasApp) f.push(`[app]anull[aout]`);
  else if (hasVoice) f.push(`[voice]apad=whole_dur=${dur.toFixed(3)}[aout]`);
  else { const k = add(['-f', 'lavfi', '-t', String(dur), '-i', 'anullsrc=r=48000:cl=stereo']); f.push(`[${k}:a]anull[aout]`); }
  ff([...inputs, '-filter_complex', f.join(';'), '-map', '[vout]', '-map', '[aout]', '-t', dur.toFixed(3), '-r', '30', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', out]);
  files.push(out);
  console.log(`${s.id.padEnd(8)} ${dur.toFixed(1)} s`);
}

// ---------------------------------------------------------------- join, then one loudness pass for the whole film
fs.writeFileSync(path.join(WORK, 'list.txt'), files.map((f) => `file '${f}'`).join('\n'));
const joined = path.join(WORK, 'joined.mp4');
ff(['-f', 'concat', '-safe', '0', '-i', path.join(WORK, 'list.txt'), '-c', 'copy', joined]);
const final = made('living-textbook-demo.mp4');
ff(['-i', joined, '-c:v', 'copy', '-af', 'loudnorm=I=-16:LRA=9:TP=-1.5', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', final]);
const len = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', final]).toString().trim();
console.log(`\n${final}: ${(+len).toFixed(1)} s`);
