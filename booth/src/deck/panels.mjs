// The body of each slide of the final pitch deck, drawn in our own look (paper, pencil, red marker, post-its,
// handwriting) and rendered to a picture that sits under the organiser's header and title on their template.
// One panel = 920 x 395 CSS px = 9.2 x 3.95 inches on the slide. Every number comes from booth/src/facts.mjs or from a
// measurement written in apps/server/src/config.ts.
import path from 'node:path';
import { fonts as baseFonts, wordmark, underline, ring, tick, qr, flagIN, mark } from '../parts.mjs';
import { hero } from '../hero.mjs';
import { facts as F, n } from '../facts.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const shots = path.resolve(here, '../../book/shots');
const pr = (name) => `file://${path.join(shots, 'print', `${name}.jpg`)}`;
const raw = (name) => `file://${path.join(shots, `${name}.jpg`)}`;
const tile = (name) => pr(`tile-${name}`);
// frames from our own phone recordings of the live app on real paper (booth/book/shots/demo, from booth/video/raw)
const demo = (name) => `file://${path.join(shots, 'demo', `${name}.jpg`)}`;
export const fonts = baseFonts.replace('family=Kalam', 'family=Noto+Sans:wght@400;700&family=Kalam');
const P = F.pipeline;
const pct = ([a, b]) => `${Math.round((a / b) * 1000) / 10}%`.replace('.0%', '%');

export const css = `
  :root { --W: 920px; --H: 395px; --red: #e03e3e; --red-w: #ffe1e1; --yellow: #a87f00; --yellow-w: #fff6c4; --blue: #2d5da1; --blue-w: #dbe7f7;
    --green: #2a8048; --green-w: #e2f5e3; --purple: #7b4bb3; --purple-w: #efe5fa; --teal: #16827a; --teal-w: #dcf3f0; --orange: #c9641a; --orange-w: #fde9d6; }
  body { background: #fff; font-size: 19px; line-height: 1.22; }
  .pn { position: absolute; inset: 0; padding: 4px 6px 6px; display: flex; flex-direction: column; }
  h2 { font-size: 34px; line-height: 1.05; }
  .lede { font-size: 19px; color: var(--pencil-soft); margin-top: 4px; }
  .k { --k: var(--pencil); }
  .red { --k: var(--red); --w: var(--red-w); } .yellow { --k: var(--yellow); --w: var(--yellow-w); } .blue { --k: var(--blue); --w: var(--blue-w); }
  .green { --k: var(--green); --w: var(--green-w); } .purple { --k: var(--purple); --w: var(--purple-w); } .teal { --k: var(--teal); --w: var(--teal-w); } .orange { --k: var(--orange); --w: var(--orange-w); }
  .card { background: #fff; border: 2px solid var(--pencil); border-radius: var(--wobbly-md); box-shadow: 4px 4px 0 0 var(--pencil); }
  .soft { background: var(--w); border-radius: var(--wobbly-md); }
  .tag { display: inline-flex; align-items: baseline; gap: 6px; background: #fff; border: 2px solid var(--k); border-radius: var(--wobbly-md); box-shadow: 3px 3px 0 0 var(--k); padding: 4px 10px 3px; white-space: nowrap; font-size: 16px; }
  .tag b { font-family: var(--font-head); font-size: 22px; color: var(--k); line-height: 1; }
  .ticks { list-style: none; margin: 0; padding: 0; display: grid; gap: 7px; }
  .ticks li { display: grid; grid-template-columns: 20px 1fr; gap: 8px; line-height: 1.2; }
  .ticks svg { width: 20px; height: 20px; margin-top: 1px; }
  .ticks b { font-family: var(--font-head); }
  .win { background: #fff; border: 2px solid var(--pencil); border-radius: 8px; overflow: hidden; box-shadow: 4px 4px 0 0 var(--pencil); }
  .win .bar { height: 13px; border-bottom: 1.5px solid var(--pencil); background: #f4f1ea; display: flex; align-items: center; gap: 4px; padding-left: 7px; }
  .win .bar i { width: 5px; height: 5px; border-radius: 50%; background: var(--pencil-faint); display: block; }
  .win img { display: block; width: 100%; }
  .phone { background: var(--pencil); border-radius: 18px; padding: 6px; box-shadow: 4px 4px 0 0 rgba(45,45,45,0.3); }
  .phone img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; border-radius: 12px; background: #fff; }
  .cap { font-size: 14px; color: var(--pencil-soft); }
  .mono { font: 400 12.5px/1.45 ui-monospace, Menlo, monospace; }
`;

const tags = `<div class="tags" style="display:flex;flex-wrap:wrap;gap:8px">
  <span class="tag red"><b>AR</b>on the real printed page</span><span class="tag blue"><b>AI</b>makes every lesson</span>
  <span class="tag green"><b>Interactive simulation</b>of any theoretical topic</span></div>`;
const ticks = (...xs) => `<ul class="ticks">${xs.map(([b, t]) => `<li>${tick}<span><b>${b}</b>${t ? ` ${t}` : ''}</span></li>`).join('')}</ul>`;
const win = (src, style = '') => `<div class="win" style="${style}"><div class="bar"><i></i><i></i><i></i></div><img src="${src}" alt=""></div>`;

// ---- Brief about the idea
const brief = `<div class="pn" style="display:grid;grid-template-columns:1fr 360px;gap:22px;align-items:center">
  <div>
    <h2 style="font-size:38px">Point your phone at any page of any book. It <span class="under">comes alive.${underline}</span></h2>
    <div style="margin-top:16px">${tags}</div>
    <div style="margin-top:16px">${ticks(
      ['The printed drawing moves on the paper.', 'Gemini reads the page and makes the lesson in seconds. No app, no pre-made content.'],
      ['A tutor you can talk to.', 'It explains each step out loud. Ask a question and it stops to answer.'],
      ['Play with the idea.', 'Drag a slider, change a number, and watch the page and the tutor follow.'],
    )}</div>
  </div>
  <div style="position:relative;height:385px">
    <div class="phone" style="position:absolute;left:4px;top:8px;width:172px;height:360px;transform:rotate(-4deg)"><img src="${demo('prism-spectrum')}" alt=""></div>
    <div class="phone" style="position:absolute;right:4px;top:0;width:172px;height:360px;transform:rotate(3deg)"><img src="${demo('story-bloom')}" alt=""></div>
    <span class="tag yellow" style="position:absolute;left:40px;bottom:0;transform:rotate(-2deg);background:var(--postit)"><b>Recorded live</b>on a phone, on paper</span>
  </div>
</div>`;

// ---- Opportunities
const col = (colour, head, items) => `<div class="soft ${colour}" style="padding:14px 16px 16px;display:flex;flex-direction:column;gap:10px">
  <h3 style="font-size:23px;line-height:1.1;color:var(--k)">${head}</h3>${ticks(...items)}</div>`;
const opp = `<div class="pn" style="gap:14px">
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;flex:1">
    ${col('blue', 'How is it different?', [['Any page, any book.', 'Others work only on pages a publisher prepared.'], ['On the paper.', 'Not a chat window or a video beside the book.'], ['Made by AI, then checked', 'against the page.']])}
    ${col('green', 'How does it solve it?', [['Students see and play', 'with an idea instead of memorising it.'], ['A patient tutor', 'in English or Hindi, for every child.'], ['Every learner:', 'colour blind, dyslexia, low vision, hard of hearing.']])}
    ${col('red', 'Our USP', [['Zero authoring:', 'no content to build first.'], ['Trustworthy:', 'every number is checked against the page.'], ['Made once, shared:', 'the next reader opens it at once, free.']])}
  </div>
  <div class="card" style="display:grid;grid-template-columns:repeat(4,1fr);padding:10px 6px;font-size:16px;line-height:1.2">
    <div style="padding:0 10px"><b style="font-family:var(--font-head)">AR textbooks</b><br>only pages made for them</div>
    <div style="padding:0 10px;border-left:1.5px dashed var(--pencil-faint)"><b style="font-family:var(--font-head)">AI tutors</b><br>talk in a chat window</div>
    <div style="padding:0 10px;border-left:1.5px dashed var(--pencil-faint)"><b style="font-family:var(--font-head)">Video apps</b><br>replace the book</div>
    <div style="padding:0 10px;border-left:1.5px dashed var(--pencil-faint);color:var(--red)"><b style="font-family:var(--font-head)">Living Textbook</b><br>any page comes alive, on the book</div>
  </div>
</div>`;

// ---- Features: nine real pictures, most from our own phone recordings
const fcard = (colour, src, head, text, pos = 'center') => `<div class="soft ${colour}" style="padding:7px;display:grid;grid-template-columns:104px 1fr;gap:9px;align-items:center">
  <div style="height:78px;border:1.5px solid var(--pencil);border-radius:6px;overflow:hidden;background:#fff"><img src="${src}" style="width:100%;height:100%;object-fit:cover;object-position:${pos};display:block" alt=""></div>
  <div><b style="font-family:var(--font-head);font-size:19px;line-height:1.05;color:var(--k);display:block">${head}</b><span style="font-size:15px;line-height:1.18;display:block;margin-top:2px">${text}</span></div></div>`;
const features = `<div class="pn" style="display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);gap:10px">
  ${fcard('red', demo('prism-rainbow'), 'AR lesson on the page', 'The printed figure moves on the paper and stays there.', '50% 32%')}
  ${fcard('orange', demo('prism-ends'), 'A voice tutor', 'Gemini Live explains and stops for your question.', '50% 78%')}
  ${fcard('yellow', demo('prism-slider'), 'What-if simulations', 'Drag a slider: the torch turns, the colours follow.', '50% 30%')}
  ${fcard('blue', tile('library'), 'A library of books', `${n(F.pages)} pages and ${n(F.figures)} figures, ready to open.`)}
  ${fcard('teal', tile('search'), 'Search in your words', 'English, Hindi, or Hindi typed in English letters.', 'left top')}
  ${fcard('green', demo('desk-prism'), 'Interactive 3D models', 'A diagram stands on your real table in AR.', '50% 40%')}
  ${fcard('purple', demo('story-bloom'), 'Stories become films', 'Choose what happens, then talk to the characters.', '50% 62%')}
  ${fcard('teal', tile('mode-colour'), 'For every learner', 'One tap: colour blind, dyslexia, low vision, calm.')}
  ${fcard('orange', pr('developers'), 'Teachers and apps', 'Class films from a chapter; an SDK and REST API.', 'left top')}
</div>`;

// ---- Process flow
const node = (cls, head, text, style = '') => `<div class="card ${cls}" style="padding:8px 11px 9px;${style}"><b style="font-family:var(--font-head);font-size:19px;line-height:1.05;display:block;color:var(--k)">${head}</b><span style="font-size:14.5px;line-height:1.2;display:block;margin-top:2px">${text}</span></div>`;
const arrow = (d) => `<svg viewBox="0 0 40 20" style="width:34px;height:18px;flex:none"><path d="M2 10 H34 M26 3 L36 10 L26 17" fill="none" stroke="#2d2d2d" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"${d ? ' stroke-dasharray="4 4"' : ''}/></svg>`;
const sec = (t, l) => `<div style="text-align:center"><b style="display:inline-block;font-family:var(--font-head);font-size:20px;background:var(--postit);border:2px solid var(--pencil);border-radius:var(--wobbly-md);padding:3px 9px 1px;box-shadow:2px 2px 0 0 var(--pencil)">${t}</b><span style="display:block;font-size:14px;margin-top:3px">${l}</span></div>`;
const flow = `<div class="pn" style="gap:12px">
  <div style="display:flex;align-items:center;gap:6px">
    ${node('k', 'A photo of a page', 'The phone camera, in the browser. No app.', 'width:180px')}
    ${arrow()}
    ${node('blue', 'Do we know this page?', `Image embedding against ${n(F.pageVectors)} page vectors, then a yes/no check (Decisions API). About ${F.match.p50} s.`, 'width:300px')}
    ${arrow()}
    ${node('green', 'Yes: it opens at once', 'The lesson made before is stored with the page. Every reader shares it.', 'width:250px')}
  </div>
  <div style="display:flex;gap:12px;align-items:stretch">
    <div class="soft red" style="flex:1;padding:10px 14px 12px">
      <b style="font-family:var(--font-head);font-size:20px;color:var(--k)">No: AI makes a new lesson while you watch</b>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin-top:10px;position:relative">
        <div style="position:absolute;left:8%;right:8%;top:16px;border-top:2.5px dashed var(--red)"></div>
        ${sec(`${P.firstWords} s`, 'reads the page')}${sec(`${P.firstPicture} s`, 'the drawing moves')}${sec(`${P.voice.toFixed(1)} s`, 'the voice starts')}${sec(`${P.checked} s`, 'checked by a 2nd model')}${sec('saved', 'for the next reader')}
      </div>
      <div style="font-size:14.5px;margin-top:9px">Then a richer scene replaces the first one, and a quiz is written in the background.</div>
    </div>
    <div style="width:250px;display:flex;flex-direction:column;gap:8px">
      ${node('purple', 'A story page?', 'Its film plays. You choose what happens, then talk to the characters.')}
      ${node('teal', 'No book at hand?', 'Search the library, open a page, or stand a 3D model on the desk.')}
    </div>
  </div>
</div>`;

// ---- Wireframes / mock: the real app on a phone, step by step (frames from our own recordings)
const ph = (k, src, head, pos = 'top') => `<div style="display:flex;flex-direction:column;align-items:center;gap:7px">
  <div class="phone" style="width:150px;height:316px"><img src="${src}" style="object-position:${pos}" alt=""></div>
  <div style="display:flex;align-items:center;gap:6px;font-family:var(--font-head);font-weight:700;font-size:17px;line-height:1.05"><span style="width:26px;height:26px;flex:none">${ring(k)}</span>${head}</div></div>`;
const wire = `<div class="pn" style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;align-items:start;padding-top:4px">
  ${ph(1, demo('scan-reading'), 'Point at a page')}
  ${ph(2, demo('prism-beam'), 'It comes alive')}
  ${ph(3, demo('prism-slider'), 'Drag a slider')}
  ${ph(4, demo('desk-prism'), '3D on the desk')}
  ${ph(5, demo('story-choice'), 'A story you steer')}
</div>`;

// ---- Architecture, low level: components, endpoints, protocols, stores
const lld = (cls, head, sub, rows) => `<div class="card" style="background:var(--w);padding:7px 9px 8px;display:flex;flex-direction:column;gap:3px" ><div style="display:flex;justify-content:space-between;align-items:baseline;gap:6px"><b style="font-family:var(--font-head);font-size:19px;line-height:1;color:var(--k)">${head}</b><span class="mono" style="font-size:10.5px;color:var(--pencil-soft)">${sub}</span></div>${rows.map((r) => `<div class="mono" style="font-size:12.2px;line-height:1.32">${r}</div>`).join('')}</div>`;
const wire2 = (label) => `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:52px">${[...label.split('|')].map((l) => `<span class="mono" style="font-size:9.5px;line-height:1.1;text-align:center;color:var(--blue)">${l}</span>`).join('')}<svg viewBox="0 0 50 14" style="width:48px;height:14px"><path d="M2 7 H44 M38 2 L46 7 L38 12" fill="none" stroke="#2d2d2d" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;
const R = (verb, route, what) => `<b style="color:var(--green)">${verb}</b> ${route} <span style="color:var(--pencil-soft)">${what}</span>`;
const arch = `<div class="pn" style="display:grid;grid-template-columns:198px 50px 1fr 50px 206px;align-items:center;gap:0">
  <div class="yellow" style="display:flex;flex-direction:column;gap:7px">
    ${lld('yellow', 'Client', 'React 19, Vite', ['getUserMedia camera', 'MindAR tracking (WebGL)', 'PixiJS 8: scene on page', 'LivingScene JSON + expr', 'three.js, WebXR, USDZ', 'Firebase Auth, Analytics'])}
    ${lld('yellow', 'Embed SDK', '/sdk, /embed', ['script tag for other apps'])}
  </div>
  ${wire2('HTTPS|SSE|WSS')}
  <div class="green" style="display:flex;flex-direction:column;gap:6px">
    <div class="card" style="background:var(--w);padding:7px 10px 8px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-family:var(--font-head);font-size:18px;color:var(--k);line-height:1;white-space:nowrap">Cloud Run · Hono, Node 24</b><span class="mono" style="font-size:10.5px;color:var(--pencil-soft);white-space:nowrap">gen2 · asia-south1</span></div>
      <div style="display:grid;grid-template-columns:1fr;gap:1px;margin-top:3px" class="mono">
        <div style="font-size:11.4px;line-height:1.3">${R('POST', '/api/experiences', 'SSE: triage ‖ read → extract ‖ scene v1 → TTS → verify → save → scene v2, quiz')}</div>
        <div style="font-size:11.4px;line-height:1.3">${R('POST', '/api/books/match', `embed 768-d → int8 cosine top-k (${n(F.pageVectors)} rows) → Decisions yes/no → lib_lesson`)}</div>
        <div style="font-size:11.4px;line-height:1.3">${R('POST', '/api/pages/match', 'pageindex → the story film for that page')}</div>
        <div style="font-size:11.4px;line-height:1.3">${R('GET ', '/api/search', `hybrid: ${n(F.searchVectors)} vectors + keywords, Hindi-aware`)}</div>
        <div style="font-size:11.4px;line-height:1.3">${R('WSS ', '/api/live', 'Gemini Live proxy; tool calls move the scene')}</div>
        <div style="font-size:11.4px;line-height:1.3">${R('REST', '/v1/lessons', 'API keys, usage metering, OpenAPI')}</div>
        <div style="font-size:11.4px;line-height:1.3">${R('TASK', '/api/jobs/:id/run', 'Cloud Tasks: story and chapter films')}</div>
      </div></div>
    <div class="card red" style="background:var(--w);padding:6px 10px 7px"><div style="display:flex;justify-content:space-between;align-items:baseline"><b style="font-family:var(--font-head);font-size:18px;line-height:1;color:var(--k)">Vertex AI: Gemini</b><span class="mono" style="font-size:10.5px;color:var(--pencil-soft)">18 roles, each with a fallback</span></div>
      <div class="mono" style="display:grid;grid-template-columns:1fr 1fr;gap:0 12px;font-size:11.4px;line-height:1.32;margin-top:2px"><span><b>3.1 Flash-Lite</b> quick read, scene v1</span><span><b>4 Hydrogen</b> scene v2, quiz</span><span><b>3.6/3.8 Flash</b> extract, verify</span><span><b>3.8 TTS · Live</b> voice, tutor</span><span><b>Embedding 2</b> page vectors</span><span><b>Decisions</b> yes/no grading</span></div></div>
  </div>
  ${wire2('gRPC|HTTPS')}
  <div class="blue" style="display:flex;flex-direction:column;gap:7px">
    ${lld('blue', 'Firestore', 'collections', ['experiences, lib_lessons', 'pageindex, stories, jobs', 'users, quota, devkeys'])}
    ${lld('teal', 'Cloud Storage', 'bucket', ['library/books/**', 'index/pages int8 + meta', 'media: voices, films'])}
    ${lld('blue', 'BigQuery', 'events', ['learning analytics'])}
  </div>
</div>`;

// ---- Technologies: every job has a model chosen by measurement, and a fallback
const trow = (job, model, why) => `<tr><td><b>${job}</b></td><td>${model}</td><td>${why}</td></tr>`;
const tech = `<div class="pn" style="gap:8px">
  <div style="display:flex;align-items:baseline;justify-content:space-between"><h2 style="font-size:27px">${F.modelRoles} AI jobs, each on the model that measured best</h2><span class="cap">each job has a second model to fall back on</span></div>
  <table style="border-collapse:separate;border-spacing:0;width:100%;font-size:14.5px;line-height:1.2" class="tt">
    <thead><tr><th>Job</th><th>Model</th><th>Why this one (our measurements)</th></tr></thead><tbody>
    ${trow('First read and first scene', 'Gemini 3.1 Flash-Lite', 'First word in 1.0 to 1.4 s, the fastest we measured')}
    ${trow('Rich scene, quiz, tutor preview', 'Gemini 4 Hydrogen', 'Scene judge 3.44 to 3.50 vs 3.05 to 3.22; quiz 70 of 72 good questions vs 65; answers grounded 0.95 vs 0.87')}
    ${trow('Careful read and the check', 'Gemini 3.6 / 3.8 Flash', 'Reads every printed number; the check catches every planted mistake in 234 cases')}
    ${trow('Grading and page match', 'Decisions API', 'Yes/no with a probability, 0.5 to 2 s, no output tokens')}
    ${trow('Voice tutor, characters', 'Gemini 3.8 Live + 3.8 TTS', 'Real-time voice with barge-in; tools move the scene while it talks')}
    ${trow('Page recognition, search', 'Gemini Embedding 2', `${n(F.pageVectors)} page vectors (int8, 768 dims); ${n(F.searchVectors)} search vectors`)}
    ${trow('Story films', '4 Argon, Nano Banana 2.1, Omni', 'Argon plans and watches each film; Omni films each shot')}
    </tbody></table>
  <div class="cap">Also: Cloud Run, Firestore, Cloud Storage, Cloud Tasks, BigQuery, Firebase Auth and Analytics, React, TypeScript, PixiJS, MindAR, WebXR.</div>
</div>`;

// ---- Cost
const cost1 = (colour, big, head, text) => `<div class="soft ${colour}" style="padding:12px 14px 13px;display:flex;flex-direction:column;gap:3px">
  <b style="font-family:var(--font-head);font-size:34px;line-height:1;color:var(--k)">${big}</b><b style="font-family:var(--font-head);font-size:19px;line-height:1.1">${head}</b><span style="font-size:15px;line-height:1.2">${text}</span></div>`;
const cost = `<div class="pn" style="gap:16px;justify-content:center">
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px">
    ${cost1('red', `$${P.costUsd.toFixed(2)}`, 'One new lesson', 'Read, build, voice and check a page it has never seen (average of 10 test pages).')}
    ${cost1('green', '$0', 'A page made before', 'The lesson is stored with the page and shared: the next reader pays nothing.')}
    ${cost1('blue', '< $0.001', 'Recognising a page', 'One image embedding and one yes/no check.')}
  </div>
  <div class="card" style="padding:12px 16px;display:grid;grid-template-columns:1fr 1fr;gap:18px;align-items:center">
    <div><b style="font-family:var(--font-head);font-size:22px">A class of 40 reads the same page</b><div style="font-size:16px;margin-top:3px">One lesson is made; 39 students open it at once. That is under <b>$0.002 a student</b> for the page, and nothing for the next class.</div></div>
    <div><b style="font-family:var(--font-head);font-size:22px">Runs on what it uses</b><div style="font-size:16px;margin-top:3px">Cloud Run scales with readers; Firestore and Cloud Storage keep what is made. ${n(F.lessonsReady)} lessons are already made and stored.</div></div>
  </div>
</div>`;

// ---- Snapshots: our phone recordings on the left, the site on the right
const dph = (src, label, pos = 'top') => `<figure style="margin:0;display:flex;flex-direction:column;align-items:center;gap:5px"><div class="phone" style="width:118px;height:252px"><img src="${src}" style="object-position:${pos}" alt=""></div><figcaption style="font-family:var(--font-head);font-weight:700;font-size:14px">${label}</figcaption></figure>`;
const snap = (src, label) => `<figure style="margin:0;position:relative">${win(src)}<figcaption style="position:absolute;left:8px;bottom:6px;font-family:var(--font-head);font-weight:700;font-size:14px;background:var(--postit);border:1.5px solid var(--pencil);border-radius:5px;padding:2px 7px 0">${label}</figcaption></figure>`;
const snaps = `<div class="pn" style="display:grid;grid-template-columns:540px 1fr;gap:16px;align-items:center">
  <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px">${dph(demo('prism-spectrum'), 'The spectrum')}${dph(demo('prism-rainbow'), 'The raindrop')}${dph(demo('desk-prism-2'), 'On the desk')}${dph(demo('story-dream'), 'A story film')}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">${snap(pr('library-3d'), 'The 3D library')}${snap(pr('search-hindi'), 'Search in Hindi')}${snap(pr('every-learner-colour'), 'For every learner')}${snap(pr('developers'), 'For developers')}</div>
</div>`;

// ---- Performance and evaluation
const ev = (v, head, detail) => `<div class="card" style="padding:7px 10px 8px;background:var(--green-w);display:flex;flex-direction:column;justify-content:center"><b style="font-family:var(--font-head);font-size:34px;line-height:1;color:var(--green);display:block">${v}</b><b style="font-family:var(--font-head);font-size:16px;line-height:1.05;display:block;margin-top:2px">${head}</b><span style="font-size:12.5px;line-height:1.15;display:block;color:var(--pencil-soft)">${detail}</span></div>`;
const perf = `<div class="pn" style="display:grid;grid-template-columns:1fr 268px;gap:16px">
  <div style="display:flex;flex-direction:column;gap:8px">
    <div style="display:flex;align-items:baseline;justify-content:space-between;gap:10px"><h2 style="font-size:23px;white-space:nowrap">Tested with known answers and planted mistakes</h2><span class="cap" style="white-space:nowrap">30 Nov 2026</span></div>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:9px;flex:1">
      ${ev(pct(P.values), 'Numbers read right', `${P.values[0]} of ${P.values[1]} key numbers, 10 test pages`)}
      ${ev(pct(P.worked), 'Worked answers', `${P.worked[0]} of ${P.worked[1]} printed examples`)}
      ${ev('100%', 'Mistakes caught', `${F.planted.cases} cases, wrong numbers and false sentences`)}
      ${ev(pct([F.written.passed, F.written.lessons]), 'Pass the page check', `${F.written.passed} of ${F.written.lessons} stored lessons`)}
      ${ev('0', 'Wrong pages named', `in ${F.match.photos} test photos`)}
      ${ev(pct(F.match.right), 'Pages recognised', `${F.match.right[0]} of ${F.match.right[1]} phone photos`)}
      ${ev(pct(F.match.refused), 'Other books refused', `${F.match.refused[0]} of ${F.match.refused[1]} pages not in the library`)}
      ${ev(pct(P.rendered), 'Drawn without error', `${P.rendered[0]} of ${P.rendered[1]} new lessons, ${P.unsupported} unsupported claims`)}
    </div>
  </div>
  <div class="card" style="padding:10px 13px 11px;display:flex;flex-direction:column;gap:6px;font-size:14.5px;line-height:1.22">
    <b style="font-family:var(--font-head);font-size:20px">Speed and search</b>
    <div style="display:grid;grid-template-columns:62px 1fr;gap:3px 8px">
      <b style="font-family:var(--font-head);font-size:17px">${P.firstWords} s</b><span>knows the page</span>
      <b style="font-family:var(--font-head);font-size:17px">${P.firstPicture} s</b><span>the drawing moves</span>
      <b style="font-family:var(--font-head);font-size:17px">${P.checked} s</b><span>checked and complete</span>
      <b style="font-family:var(--font-head);font-size:17px">${F.match.p50} s</b><span>a known page found</span>
      <b style="font-family:var(--font-head);font-size:17px">${Math.round(F.search.recallAt5 * 100)}%</b><span>search finds it in the top 5 (70 questions); Hindi ${F.search.hindi[0]}/${F.search.hindi[1]}, typos ${F.search.typos[0]}/${F.search.typos[1]}</span>
    </div>
    <div class="cap" style="margin-top:auto">Medians on Cloud Run. ${F.tests} automated tests. Every test runs again from the repo: eval/run.mjs, verify-bench, eval-match, search eval.</div>
  </div>
</div>`;

// ---- Future
const fut = (colour, head, items) => `<div class="soft ${colour}" style="padding:12px 15px 14px;display:flex;flex-direction:column;gap:9px"><h3 style="font-size:24px;color:var(--k)">${head}</h3>${ticks(...items)}</div>`;
const future = `<div class="pn" style="display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1fr auto;gap:14px">
  ${fut('green', 'Next in the product', [['Classroom mode:', 'a teacher assigns pages and sees who understood.'], ['More Indian languages:', 'Hindi works today; state-board languages next.'], ['Low bandwidth:', 'lessons kept on the phone for weak internet.']])}
  ${fut('blue', 'Every lesson shared', [['Same page, same lesson:', 'any page made once opens free for the next reader, not only library pages.'], ['Publishers:', 'their own books in the library, with films of their stories.']])}
  ${fut('red', 'How it earns', [['Free for students,', 'with a daily limit.'], ['Schools pay per seat;', 'apps pay per lesson through the API, already built.'], ['Publishers order films', 'of their books, made once.']])}
  <div class="card" style="grid-column:1/-1;padding:9px 12px"><b style="font-family:var(--font-head);font-size:18px">Our evaluation sets, run again on every change</b><div style="display:grid;grid-template-columns:repeat(5,1fr);margin-top:4px;text-align:center">${[[`${F.pipeline.pages} pages`, `${F.pipeline.values[1]} known numbers`], [`${F.planted.cases}`, 'planted mistakes'], [`${F.match.photos}`, 'phone photos of pages'], [`${F.search.questions}`, 'labelled search questions'], [n(F.tests), 'automated tests']].map(([v, l], i) => `<div style="${i ? 'border-left:1.5px dashed var(--pencil-faint);' : ''}"><b style="font-family:var(--font-head);font-size:23px;line-height:1;display:block">${v}</b><span style="font-size:13.5px">${l}</span></div>`).join('')}</div></div>
</div>`;

// ---- Links
const links = `<div class="pn" style="display:grid;grid-template-columns:1fr 230px;gap:26px;align-items:center">
  <div style="display:flex;flex-direction:column;gap:14px">
    ${[['GitHub repository', 'github.com/Hardeepsingh980/living-textbook', 'https://github.com/Hardeepsingh980/living-textbook'], ['Demo video (3 to 4 minutes)', 'drive.google.com/drive/folders/11KKeFsG7Gus8JYLqltRz_mbrdihxLl-Y', 'https://drive.google.com/drive/folders/11KKeFsG7Gus8JYLqltRz_mbrdihxLl-Y?usp=sharing'], ['The product', 'living-book-945707801757.asia-south1.run.app', 'https://living-book-945707801757.asia-south1.run.app'], ['The scanner and the developer docs', '…/scan   and   …/developers', null]].map(([h, t, href]) => `<div><b style="font-family:var(--font-head);font-size:21px;display:block;line-height:1.1">${h}</b><span${href ? ` data-href="${href}"` : ''} style="font-family:'Noto Sans',sans-serif;font-size:${t.length > 50 ? 15 : 17}px;color:var(--blue);white-space:nowrap">${t}</span></div>`).join('')}
  </div>
  <div class="postit" style="--u:9px;padding:12px;text-align:center;transform:rotate(-2deg)"><span class="tape"></span><b style="font-family:var(--font-head);font-size:22px;display:block;margin-bottom:6px">Try it now</b><div class="qr" style="padding:5px;border:1.5px solid var(--pencil)">${qr('home')}</div><span style="font-size:14px;display:block;margin-top:5px">Point your phone camera here</span></div>
</div>`;

// ---- How we use Gemini, Cloud Run, Firestore and Firebase
const use = (colour, head, lines) => `<div class="soft ${colour}" style="padding:12px 14px 13px"><h3 style="font-size:23px;color:var(--k)">${head}</h3><ul style="margin:6px 0 0;padding-left:18px;font-size:15px;line-height:1.25;display:grid;gap:4px">${lines.map((l) => `<li>${l}</li>`).join('')}</ul></div>`;
const gcp = `<div class="pn" style="display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:12px">
  ${use('red', 'Gemini (Vertex AI)', ['Reads each page, builds the moving lesson, voices it and checks every number (Flash-Lite, Gemini 4 Hydrogen, Flash, TTS).', 'Gemini Live is the voice tutor; Embedding 2 and the Decisions API recognise pages.', 'Argon, Nano Banana and Omni make the story films.'])}
  ${use('green', 'Cloud Run', ['One gen2 service in asia-south1: web app, REST API, lesson pipeline, story engine, search and the Gemini Live proxy.', 'Scales with readers; long jobs run on Cloud Tasks and keep going when the page is closed.'])}
  ${use('blue', 'Firestore', ['Every lesson, library lesson, story film and job.', 'The page index that gives every reader the same film; progress, daily limits, developer keys and usage.'])}
  ${use('yellow', 'Firebase', ['Firebase Authentication: Google sign-in for students, teachers and developers; the server checks each token with the Admin SDK.', 'Firebase Analytics shows how the app is used.'])}
</div>`;

export const PANELS = { brief, opp, features, flow, wire, arch, tech, cost, snaps, perf, future, links, gcp };
export const techCss = `.tt th { text-align: left; font-family: var(--font-head); font-size: 16px; padding: 4px 8px; background: var(--pencil); color: #fff; }
  .tt th:first-child { border-radius: 6px 0 0 0; } .tt th:last-child { border-radius: 0 6px 0 0; }
  .tt td { padding: 4px 8px; border-bottom: 1px solid #e5e0d8; vertical-align: top; } .tt tr:nth-child(even) td { background: #faf8f3; }
  .tt td b { font-family: var(--font-head); font-size: 15.5px; } .tt td:nth-child(2) { color: var(--blue); white-space: nowrap; }`;

// the cover's picture: our name over the drawing of a book and a phone
export const coverArt = `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px">
  <div style="display:flex;align-items:center;gap:10px"><span class="wordmark" style="font-size:30px">${mark}<span>Living Textbook</span></span></div>
  <div style="width:100%;flex:1;min-height:0;display:flex;justify-content:center">${hero('deckcover').replace('<svg', '<svg style="height:100%;width:auto"')}</div>
  <div style="display:flex;align-items:center;gap:8px;font-family:var(--font-head);font-weight:700;font-size:17px"><span style="height:16px;display:inline-flex">${flagIN.replace('class="flag"', 'class="flag" style="height:16px;width:auto"')}</span>Team Malwa, India</div>
</div>`;
