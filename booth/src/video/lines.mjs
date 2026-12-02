// Finds the 14 voiceover lines (booth/video/VOICEOVER.md) in one webcam recording, without playing it:
// splits at the pauses, transcribes every piece with Gemini (Vertex, gcloud token), matches each piece to a line by
// its words, and keeps the LAST try of every line. Clause times inside a line come back too, so the animated panels
// can follow the words.
//   node booth/src/video/lines.mjs booth/video/raw/webcam-2.mp4   ->  booth/video/made/lines.json
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname);
const srcs = process.argv.slice(2);
const src = srcs[0];
if (!src) { console.error('usage: lines.mjs <webcam.mp4> | <one file per line ...>'); process.exit(1); }
const out = path.resolve(here, '../../video/made/lines.json');
const work = path.resolve(here, '../../video/made/.lines'); fs.mkdirSync(work, { recursive: true });

export const LINES = {
  W1: "That was a page from a printed book. Nothing was prepared for it, and there is no app to install. I'm Hardeep, from Team Malwa in India. This is Living Textbook: point your phone at any page, and it comes alive.",
  W2: 'A voice explains it, step by step, right on the printed drawing.',
  W3: 'Then you play with it. Turn the torch, and the colours move.',
  W4: 'And you can stop the tutor any time, and just ask.',
  W5: "Tap 'On my desk', and the same prism stands on the real table, in 3D. You can walk around it.",
  W6: 'Story pages work too. The picture in the book becomes a short film.',
  W7: 'At the turning point, you choose what happens next.',
  W8: 'Inside, there is a library of school books: about twenty thousand pages.',
  W9: 'You can search in English, or in Hindi.',
  W10: 'And every lesson has modes for colour blindness, dyslexia and low vision.',
  W11: 'Under the hood: one Cloud Run service, and Gemini.',
  W12: 'For a page it has never seen, Gemini Flash-Lite reads it in about a second. The drawing moves in under seven seconds. Then a second Gemini model checks every number before the lesson is finished.',
  W13: 'We test it with known answers and planted mistakes. It read 27 of 27 numbers right, caught all 234 planted mistakes, and never named a wrong page in 283 photos.',
  W14: 'Every printed page can teach. Living Textbook, from Team Malwa, made in India.',
};

const words = (s) => s.toLowerCase().replace(/twenty thousand/g, '20000').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2);
const score = (a, b) => { const A = new Set(words(a)), B = words(b); if (!B.length) return 0; return B.filter((w) => A.has(w)).length / Math.max(B.length, A.size); };

const token0 = execFileSync('gcloud', ['auth', 'print-access-token']).toString().trim();
async function clausesOf(file) {
  const body = { contents: [{ role: 'user', parts: [{ text: 'Transcribe this recording word for word. Return JSON only: {"text": "...", "clauses": [{"start": seconds, "end": seconds, "text": "..."}]} with one clause per comma or full stop, times in seconds from the start of the clip. Include every attempt if a sentence is repeated.' }, { inlineData: { mimeType: 'audio/wav', data: fs.readFileSync(file).toString('base64') } }] }], generationConfig: { temperature: 0, responseMimeType: 'application/json' } };
  for (let i = 0; i < 3; i++) {
    const r = await fetch('https://aiplatform.googleapis.com/v1/projects/cheerio-app/locations/global/publishers/google/models/gemini-3.8-flash:generateContent', { method: 'POST', headers: { Authorization: `Bearer ${token0}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.ok) { const j = await r.json(); try { return JSON.parse(j.candidates[0].content.parts[0].text); } catch { /* again */ } }
  }
  return { text: '', clauses: [] };
}
// one file per line: the best and latest window of clauses in each file, padded so no word is cut
if (srcs.length > 1) {
  const result = {}, report = [];
  for (const file of srcs) {
    const wav = path.join(work, `${path.basename(file)}.wav`);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', file, '-vn', '-ac', '1', '-ar', '16000', wav]);
    const total = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav]).toString();
    const tr = await clausesOf(wav);
    const cl = tr.clauses ?? [];
    let best = null;
    for (let i = 0; i < cl.length; i++) { let text = ''; for (let j = i; j < cl.length; j++) { text += ` ${cl[j].text}`; for (const [id, ln] of Object.entries(LINES)) { const sc = score(text, ln); if (!best || sc > best.sc + 0.05 || (sc >= best.sc - 0.05 && id === best.id && i > best.i)) best = { id, i, j, sc, text: text.trim() }; } } }
    if (!best || best.sc < 0.4) { report.push(`${path.basename(file)}: no line found (${tr.text})`); continue; }
    const c = cl.slice(best.i, best.j + 1);
    const start = Math.max(0, c[0].start - 0.25), end = Math.min(total, c.at(-1).end + 0.4);
    if (result[best.id]) report.push(`${best.id} is in two files; keeping ${path.basename(file)}`);
    // the whole file is used: one file holds one line, and nothing the speaker said may be cut
    result[best.id] = { source: path.resolve(file), start: 0, end: +(total - 0.05).toFixed(2), text: best.text, score: +best.sc.toFixed(2), clauses: c.map((x) => ({ start: +x.start.toFixed(2), end: +x.end.toFixed(2), text: x.text })) };
    console.log(`${path.basename(file).padEnd(12)} ${best.id.padEnd(4)} ${best.sc.toFixed(2)}  ${start.toFixed(1)}-${end.toFixed(1)}  ${best.text.slice(0, 100)}`);
  }
  const missing = Object.keys(LINES).filter((id) => !result[id]);
  fs.writeFileSync(out, JSON.stringify({ source: null, lines: result }, null, 1));
  console.log(`\n${out}: ${Object.keys(result).length} of 14 lines${missing.length ? `; MISSING: ${missing.join(', ')}` : ''}${report.length ? `\n${report.join('\n')}` : ''}`);
  process.exit(0);
}

// 1. pauses: silences of at least 0.9 s, measured against the recording's own noise floor
const audio = path.join(work, 'all.wav');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vn', '-ac', '1', '-ar', '16000', audio]);
const total = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio]).toString();
const detect = (noise) => {
  const r = execFileSync('ffmpeg', ['-hide_banner', '-i', audio, '-af', `silencedetect=noise=${noise}dB:d=0.9`, '-f', 'null', '-'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const sil = []; let s0 = null;
  for (const m of r.matchAll(/silence_(start|end): ([\d.]+)/g)) { if (m[1] === 'start') s0 = +m[2]; else if (s0 !== null) { sil.push([s0, +m[2]]); s0 = null; } }
  return sil;
};
// try thresholds from strict to loose until the pieces look like lines (at least 10 pieces)
let sil = [];
for (const nz of [-42, -39, -36, -33, -30]) { sil = detect(nz); if (sil.length >= 12) { console.log(`pauses at ${nz} dB: ${sil.length}`); break; } }
const pieces = []; let t = 0;
for (const [a, b] of sil) { if (a - t > 0.6) pieces.push([Math.max(0, t - 0.15), a + 0.15]); t = b; }
if (total - t > 0.6) pieces.push([Math.max(0, t - 0.15), total]);
console.log(`${pieces.length} pieces of speech`);

// 2. transcribe every piece, clause by clause
const token = execFileSync('gcloud', ['auth', 'print-access-token']).toString().trim();
const url = 'https://aiplatform.googleapis.com/v1/projects/cheerio-app/locations/global/publishers/google/models/gemini-3.8-flash:generateContent';
async function transcribe(file) {
  const body = { contents: [{ role: 'user', parts: [{ text: 'Transcribe this short recording word for word. Return JSON only: {"text": "...", "clauses": [{"start": seconds, "end": seconds, "text": "..."}]} with one clause per comma or full stop, times in seconds from the start of this clip.' }, { inlineData: { mimeType: 'audio/wav', data: fs.readFileSync(file).toString('base64') } }] }], generationConfig: { temperature: 0, responseMimeType: 'application/json' } };
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (r.ok) { const j = await r.json(); try { return JSON.parse(j.candidates[0].content.parts[0].text); } catch { /* try again */ } }
  }
  return { text: '', clauses: [] };
}
const found = [];
for (const [i, [a, b]] of pieces.entries()) {
  const f = path.join(work, `p${i}.wav`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(a), '-t', String(b - a), '-i', audio, f]);
  const tr = await transcribe(f);
  let best = null, bestS = 0;
  for (const [id, line] of Object.entries(LINES)) { const sc = score(tr.text, line); if (sc > bestS) { bestS = sc; best = id; } }
  found.push({ i, start: a, end: b, text: tr.text, line: bestS >= 0.35 ? best : null, score: +bestS.toFixed(2), clauses: (tr.clauses ?? []).map((c) => ({ start: +(a + c.start).toFixed(2), end: +(a + c.end).toFixed(2), text: c.text })) });
  console.log(`${a.toFixed(1).padStart(6)}-${b.toFixed(1).padStart(6)}  ${(bestS >= 0.35 ? best : '?').padEnd(4)} ${bestS.toFixed(2)}  ${tr.text.slice(0, 90)}`);
}

// 2b. too few pauses (the lines were said without stopping): find each line among the clauses of the whole take
if (found.filter((p) => p.line).length < 8) {
  console.log('few pauses: matching lines clause by clause over the whole recording');
  const clauses = found.flatMap((p) => p.clauses);
  for (const p of found) p.line = null;
  const windows = [];
  for (let i = 0; i < clauses.length; i++) {
    let text = '';
    for (let j = i; j < Math.min(clauses.length, i + 8); j++) {
      text += ` ${clauses[j].text}`;
      for (const [id, line] of Object.entries(LINES)) { const sc = score(text, line); if (sc >= 0.55) windows.push({ id, i, j, sc, start: clauses[i].start - 0.12, end: clauses[j].end + 0.2, text: text.trim(), clauses: clauses.slice(i, j + 1) }); }
    }
  }
  found.length = 0;
  for (const id of Object.keys(LINES)) {
    const w = windows.filter((x) => x.id === id);
    if (!w.length) continue;
    const lastStart = Math.max(...w.map((x) => x.i));
    const best = w.filter((x) => x.i === lastStart).sort((x, y) => y.sc - x.sc)[0];
    found.push({ i: found.length, start: best.start, end: best.end, text: best.text, line: id, score: +best.sc.toFixed(2), clauses: best.clauses });
  }
}

// 3. the last good try of each line (a line said in two pieces is joined when the pieces are next to each other)
const result = {};
for (const id of Object.keys(LINES)) {
  const tries = found.filter((p) => p.line === id);
  if (!tries.length) continue;
  let last = tries.at(-1);
  const prev = found[last.i - 1];
  if (prev && prev.line === id && last.start - prev.end < 2.5 && score(prev.text + ' ' + last.text, LINES[id]) > score(last.text, LINES[id]) + 0.15) last = { ...last, start: prev.start, clauses: [...prev.clauses, ...last.clauses], text: `${prev.text} ${last.text}` };
  result[id] = { start: +last.start.toFixed(2), end: +last.end.toFixed(2), text: last.text, clauses: last.clauses };
}
const missing = Object.keys(LINES).filter((id) => !result[id]);
fs.writeFileSync(out, JSON.stringify({ source: path.resolve(src), lines: result, pieces: found }, null, 1));
console.log(`\n${out}: ${Object.keys(result).length} of 14 lines${missing.length ? `; MISSING: ${missing.join(', ')}` : ''}`);
