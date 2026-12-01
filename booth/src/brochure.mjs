// Brochure: a small book of 12 pages, A5, with a page number on every page. Three A4 sheets, printed on both sides,
// folded once and stapled in the fold. One page for each feature: a headline, a real screenshot of the live site, and
// three short highlights. The demo pages themselves are in the demo book, not here.
// Two files come out:
//   brochure-A5-12-pages.pdf         the pages one by one, in reading order
//   brochure-A4-booklet-print.pdf    the same pages placed for a booklet: print both sides, flip on the SHORT edge,
//                                    fold, staple. Sides: [12|1] [2|11] [10|3] [4|9] [8|5] [6|7].
// Every number comes from booth/src/facts.mjs, with its source and date there.
import path from 'node:path';
import { fonts as baseFonts, wordmark, underline, ring, tick, qr, flagIN, cupLogo } from './parts.mjs';
import { hero } from './hero.mjs';
import { facts as F, n } from './facts.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const shot = (name) => `file://${path.resolve(here, '../book/shots/print', `${name}.jpg`)}`;
const fonts = baseFonts.replace('family=Kalam', 'family=Noto+Sans:wght@400;700&family=Kalam');

// ---- small parts
const kicker = (text) => `<span class="kicker">${text}</span>`;
const browser = (name, cls = '') => `<div class="win ${cls}"><div class="bar"><i></i><i></i><i></i></div><img src="${shot(name)}" alt=""></div>`;
const phone = (name, cls = '') => `<div class="phone ${cls}"><img src="${shot(name)}" alt=""></div>`;
const highlights = (...xs) => `<ul class="hl">${xs.map(([b, t]) => `<li>${tick}<span><b>${b}</b>${t ? ` ${t}` : ''}</span></li>`).join('')}</ul>`;
const big = (...xs) => `<div class="big">${xs.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;
const feature = (num, colour, k, title, line, body) => `<section class="pg feat ${colour}">
  <header>${kicker(k)}<h2>${title}</h2><p class="line">${line}</p></header>
  <div class="body">${body}</div>
</section>`;

// ---- 1: cover
const p1 = `<section class="pg cover">
  <div class="card">
    ${wordmark}
    <h1>Point your phone at a page.<br>It <span class="under">comes alive.${underline}</span></h1>
    <div class="keys"><span class="r"><b>AR</b> on the real page</span><span class="b"><b>AI</b> makes every lesson</span><span class="g"><b>Interactive simulation</b> of any theoretical topic</span></div>
    <div class="art">${hero('hero')}</div>
    <p class="sub">Any book, any page. AI makes the printed drawing move, and a voice explains it. You ask, and it answers.</p>
  </div>
</section>`;

// ---- 2: how it works
const step = (k, head, text) => `<li>${ring(k)}<div><b>${head}</b><p>${text}</p></div></li>`;
const p2 = `<section class="pg how">
  <header>${kicker('How it works')}<h2>Three steps. No app to install.</h2></header>
  <ol class="steps">
    ${step(1, 'Scan the code.', 'The camera opens in your browser.')}
    ${step(2, 'Point the phone at a page.', 'Any page of any printed book.')}
    ${step(3, 'The page comes alive.', 'AI makes the lesson in seconds.')}
  </ol>
  <div class="try">
    <div class="postit"><span class="tape"></span><b>Try it now</b><div class="qr">${qr('scan')}</div></div>
    <div class="try-text"><b>On our desk</b><p>The demo book has 22 pages that come alive, from physics to stories. Or bring your own book: the app does not need to have seen it before.</p></div>
  </div>
</section>`;

// ---- 3 to 9: one feature a page
const p3 = feature(3, 'red', 'The lesson', 'The page itself comes alive', 'Not a video next to the book. AI reads the page and makes the printed drawing move, right on the paper.', `
  <div class="phones">${phone('lesson-pythagoras-26', 'tl')}${phone('lesson-heart-40', 'tr')}</div>
  ${highlights(['A voice explains each step.', 'Stop it and ask a question out loud.'], ['Drag a slider.', 'Change a number and watch what happens.'], ['Every number is checked', 'against the page before you see it.'])}`);
const p4 = feature(4, 'yellow', 'The library', 'A library, ready to open', 'School books for every class, open page by page. And any other book works too: the camera is enough.', `
  ${browser('library-3d')}
  ${big([n(F.books), 'books'], [n(F.pages), 'pages'], [n(F.figures), 'figures'], [n(F.lessonsReady), 'lessons ready'])}`);
const p5 = feature(5, 'blue', 'Search', 'Ask in your own words', 'English, Hindi, or Hindi typed in English letters. It finds the idea, the page and the picture.', `
  ${browser('search-hinglish', 'tilt-l')}
  ${browser('diagrams', 'tilt-r small')}
  ${highlights(['“ohm ka niyam”', 'finds Ohm’s law.'], [`${n(F.figures)} diagrams`, 'in one gallery, the ones that move best first.'])}`);
const p6 = feature(6, 'green', '3D models', 'It stands on your desk', 'A diagram from the book becomes a model you can walk round. On a phone, it stands on the real table.', `
  ${browser('figure-3d-solar')}
  ${big([F.models3d, '3D models'], ['6', 'subjects'], ['AR', 'on Android and iPhone'])}
  ${highlights(['The tutor turns the model', 'and points at its parts while it explains.'])}`);
const p7 = feature(7, 'purple', 'Stories', 'Story pages become films', 'The picture in the book starts to move. Each character speaks in its own voice.', `
  ${browser('story-cover', 'tilt-l')}
  ${browser('home-stories', 'tilt-r small')}
  ${highlights(['You choose', 'what happens at the turning point.'], ['Talk to the characters', 'after the film.'])}`);
const p8 = feature(8, 'teal', 'Every learner', 'Made for the way you learn', 'Colour is never the only clue: shapes, patterns and words say it too.', `
  ${browser('every-learner-colour')}
  ${browser('a11y-settings', 'small tilt-r')}
  ${highlights(['One tap for each need:', 'colour blind, dyslexia, low vision, hard of hearing, calm.'], ['Type instead of speak,', 'and a tutor that slows down.'])}`);
const p9 = feature(9, 'orange', 'Teachers and apps', 'A chapter becomes a class film', 'Give it a chapter, and get a film with a voice that teaches each part. Every lesson has a quiz from the page.', `
  ${browser('home-teachers', 'tilt-l')}
  ${browser('developers', 'small tilt-r')}
  ${highlights(['Other learning apps', 'add the scanner with one script tag, or call the REST API.'], ['Safe for children:', 'no ads, no public profiles, no chat with strangers.'])}`);

// ---- 10: how it is built
const P = F.pipeline;
const tline = (t, l) => `<div><b>${t}</b><span>${l}</span></div>`;
const box = (cls, head, lines) => `<div class="bx ${cls}"><b>${head}</b>${lines.map((l) => `<span>${l}</span>`).join('')}</div>`;
const p10 = `<section class="pg tech">
  <header>${kicker('How it is built')}<h2>Gemini on Google Cloud, from end to end</h2></header>
  <div class="timeline">${tline(`${P.firstWords} s`, 'it knows the page')}${tline(`${P.firstPicture} s`, 'the drawing moves')}${tline(`${P.voice.toFixed(1)} s`, 'the voice starts')}${tline(`${P.checked} s`, 'checked, complete')}</div>
  <p class="cap">A page the app has never seen, from photo to a checked lesson (middle of 10 test pages). A page that was scanned before opens at once.</p>
  <div class="arch">
    ${box('phone', 'The phone', ['Camera, page tracking', 'Lesson drawn on the page', '3D: WebXR and USDZ'])}
    ${box('run', 'Cloud Run', ['Reads, builds, voices', 'and checks each lesson', 'Recognises book pages'])}
    ${box('ai', 'Gemini', ['3.1 Flash-Lite, 3.8 Flash', '4 Hydrogen, Argon', 'Live, TTS, Embedding 2', 'Decisions API, Omni'])}
    ${box('data', 'Firestore and Storage', ['Lessons, films, progress', 'Pages of every book', 'The search index'])}
  </div>
  <div class="code"><b>One part of a lesson: the printed Earth, cut out of the page and sent round its orbit</b>
<pre>{ "type": "sprite", "asset": "cut_earth",
  "x": "500 + 128*cos(0.5236 + 0.7854*t*fast) - 16",
  "y": "668 + 89.6*sin(0.5236 + 0.7854*t*fast) - 16" }</pre>
    <span>t is the time in seconds, fast is the slider.</span></div>
  <div class="eng"><b>For engineers</b>A lesson is not a video, and no person draws it: AI writes a small description of shapes, paths and rules that the phone draws on the page, frame by frame. The server checks it with the same rules. ${F.modelRoles} jobs run on ${F.models} Google models, each with a second model to fall back on. ${F.tests} automated tests run on every change.</div>
</section>`;

// ---- 11: evaluation, only results of 99 % or more (each one is in facts.mjs with its source)
const pct = ([a, b]) => `${Math.round((a / b) * 1000) / 10}%`.replace('.0%', '%');
const card = (v, head, detail) => `<div class="ev"><b>${v}</b><div><strong>${head}</strong><span>${detail}</span></div></div>`;
const p11 = `<section class="pg eval">
  <header>${kicker('Evaluation')}<h2>Tested, and it holds</h2><p class="line">We test with known answers and with mistakes planted on purpose. These are the results of 30 November 2026.</p></header>
  <div class="evs">
    ${card(pct(P.values), 'Numbers read right', `${P.values[0]} of ${P.values[1]} key numbers on 10 test pages`)}
    ${card(pct(P.worked), 'Worked answers right', `${P.worked[0]} of ${P.worked[1]} printed examples`)}
    ${card('100%', 'Planted mistakes caught', `every wrong number and false sentence, in a test of ${F.planted.cases} cases`)}
    ${card(pct([F.written.passed, F.written.lessons]), 'Lessons pass the page check', `${F.written.passed} of ${F.written.lessons} lessons, checked against their page`)}
    ${card(pct([F.match.photos - F.match.wrong, F.match.photos]), 'No wrong page, ever', `${F.match.wrong} wrong pages named in ${F.match.photos} test photos`)}
    ${card(pct(F.match.right), 'Book pages recognised', `${F.match.right[0]} of ${F.match.right[1]} photos of library pages`)}
    ${card(pct(F.match.refused), 'New pages never mistaken', `${F.match.refused[0]} of ${F.match.refused[1]} pages from other books get a lesson of their own`)}
    ${card(pct(P.rendered), 'Lessons drawn without error', `${P.rendered[0]} of ${P.rendered[1]} new lessons, with ${P.unsupported} claims the page does not support`)}
  </div>
  <p class="cap">Every test runs again from the code: eval/run.mjs, verify-bench.mts and eval-match.mts.</p>
</section>`;

// ---- 12: back cover
const p12 = `<section class="pg back">
  ${wordmark}
  <h2>Every printed page can teach.</h2>
  <div class="postit"><span class="tape"></span><b>Open the app</b><div class="qr">${qr('home')}</div></div>
  <p class="made">Made with Gemini on Google Cloud</p>
  <p class="who"><span class="team">Team Malwa, India</span><b>Hardeep Singh &amp; Ritul Dhadwal</b><span class="mii">${flagIN}Made in India</span></p>
  ${cupLogo}
</section>`;

const panels = [p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12]
  .map((html, i) => html.replace(/<\/section>\s*$/, `<div class="pn">${ring(i + 1)}</div></section>`));

const css = `
  :root { --red: #ff4d4d; --red-w: #ffe1e1; --yellow: #f2c200; --yellow-w: #fff6c4; --blue: #2d5da1; --blue-w: #dbe7f7; --green: #2f8f4e; --green-w: #e2f5e3;
    --purple: #7b4bb3; --purple-w: #efe5fa; --teal: #16827a; --teal-w: #dcf3f0; --orange: #d9711c; --orange-w: #fde9d6; }
  body { height: auto; overflow: visible; background: #fff; font-size: 12pt; line-height: 1.28; }
  .page { position: relative; overflow: hidden; break-after: page; background: #fff; display: grid; }
  .a5 { width: 148.5mm; height: 210mm; grid-template-columns: 1fr; } .a4 { width: 297mm; height: 210mm; grid-template-columns: 1fr 1fr; }
  .pg { width: 148.5mm; height: 210mm; position: relative; overflow: hidden; padding: 11mm 11mm 16mm; display: flex; flex-direction: column; }
  .pn { position: absolute; left: 50%; bottom: 5mm; width: 9mm; height: 9mm; transform: translateX(-50%); } .pn svg { width: 100%; height: 100%; }
  .kicker { display: inline-block; font: 700 8.4pt/1 'Noto Sans', sans-serif; letter-spacing: 0.12em; text-transform: uppercase; padding: 1.6mm 2.6mm; border-radius: 1.6mm; background: var(--k, var(--pencil)); color: #fff; }
  h2 { font-size: 25pt; line-height: 1.06; margin-top: 3mm; }
  .line { font-size: 12.4pt; line-height: 1.25; margin-top: 2.4mm; color: var(--pencil); }
  .postit { border-width: 0.6mm; box-shadow: 1.3mm 1.3mm 0 0 var(--pencil); }
  .postit b { font-family: var(--font-head); display: block; line-height: 1; }
  .tape { height: 5mm !important; width: 32% !important; }
  .qr { padding: 1.4mm; border: 0.3mm solid var(--pencil); background: #fff; }

  /* cover */
  .cover { padding: 9mm; }
  .cover .card { flex: 1; padding: 9mm 8mm 8mm 11mm; background: var(--postit); border: 1.1mm solid var(--pencil); border-radius: 3mm 9mm 9mm 3mm; box-shadow: 2.2mm 2.2mm 0 0 var(--pencil); display: flex; flex-direction: column; position: relative; }
  .cover .card::before { content: ''; position: absolute; left: 5.5mm; top: 0; bottom: 0; border-left: 0.5mm dashed rgba(45, 45, 45, 0.35); }
  .cover .wordmark { font-size: 15pt; align-self: flex-start; }
  .cover h1 { font-size: 34pt; line-height: 1.04; margin-top: 7mm; }
  .cover .art { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; margin: 2mm -6mm 0 -8mm; }
  .cover .card { min-height: 0; }
  .cover .art svg { height: 100%; width: auto; max-width: 100%; }
  .cover .keys { display: flex; flex-wrap: wrap; gap: 1.8mm; margin-top: 4.5mm; }
  .cover .keys span { background: #fff; border: 0.45mm solid var(--k); border-radius: var(--wobbly-md); box-shadow: 0.7mm 0.7mm 0 0 var(--k); padding: 1.2mm 2.2mm 0.9mm; font-size: 9.4pt; line-height: 1; white-space: nowrap; }
  .cover .keys b { font-family: var(--font-head); font-size: 12.5pt; color: var(--k); }
  .cover .keys .r { --k: #d63a3a; } .cover .keys .b { --k: var(--blue); } .cover .keys .g { --k: var(--green); }
  .cover .sub { font-size: 13.4pt; line-height: 1.25; }
  .cover { padding-bottom: 16mm; }

  /* how it works */
  .how .kicker { --k: var(--pencil); }
  .steps { list-style: none; margin: 7mm 0 0; padding: 0; display: grid; gap: 6mm; }
  .steps li { display: grid; grid-template-columns: 14mm 1fr; gap: 4mm; align-items: center; }
  .steps svg { width: 14mm; height: 14mm; }
  .steps b { font-family: var(--font-head); font-size: 18pt; line-height: 1.1; display: block; } .steps p { font-size: 13pt; }
  .try { margin-top: auto; display: flex; gap: 7mm; align-items: center; background: var(--blue-w); border-radius: var(--wobbly-md); padding: 6mm 6mm 6mm 7mm; }
  .try .postit { width: 46mm; padding: 3mm; text-align: center; transform: rotate(-2deg); flex: none; } .try .postit b { font-size: 15pt; margin-bottom: 1.8mm; }
  .try-text b { font-family: var(--font-head); font-size: 15pt; display: block; } .try-text p { font-size: 12pt; line-height: 1.25; margin-top: 1mm; }

  /* a feature */
  .feat .body { flex: 1; min-height: 0; display: flex; flex-direction: column; margin-top: 4mm; padding: 5mm 5mm 4mm; border-radius: var(--wobbly-md); background: var(--w); }
  .red { --k: var(--red); --w: var(--red-w); } .yellow { --k: #b58a00; --w: var(--yellow-w); } .blue { --k: var(--blue); --w: var(--blue-w); } .green { --k: var(--green); --w: var(--green-w); }
  .purple { --k: var(--purple); --w: var(--purple-w); } .teal { --k: var(--teal); --w: var(--teal-w); } .orange { --k: var(--orange); --w: var(--orange-w); }
  .win { background: #fff; border: 0.5mm solid var(--pencil); border-radius: 2.2mm; overflow: hidden; box-shadow: 1.4mm 1.4mm 0 0 var(--pencil); }
  .win .bar { height: 4mm; border-bottom: 0.4mm solid var(--pencil); background: #f4f1ea; display: flex; align-items: center; gap: 1.1mm; padding-left: 2mm; }
  .win .bar i { width: 1.6mm; height: 1.6mm; border-radius: 50%; background: var(--pencil-faint); display: block; }
  .win img { width: 100%; display: block; }
  .win + .win { margin-top: 4mm; }
  .win.small { width: 78%; align-self: flex-end; }
  .tilt-l { transform: rotate(-1.2deg); } .tilt-r { transform: rotate(1.2deg); }
  .phones { flex: 1; min-height: 0; display: flex; justify-content: center; gap: 5mm; align-items: center; }
  .phone { height: 100%; max-height: 98mm; aspect-ratio: 0.66; background: var(--pencil); border-radius: 5mm; padding: 2.4mm; box-shadow: 1.4mm 1.4mm 0 0 rgba(45,45,45,0.35); }
  .phone img { width: 100%; height: 100%; object-fit: cover; object-position: top; border-radius: 3mm; display: block; background: #fff; }
  .phone.tl { transform: rotate(-3deg); } .phone.tr { transform: rotate(3deg) translateY(4mm); }
  .hl { list-style: none; margin: auto 0 0; padding: 4mm 0 0; display: grid; gap: 2mm; }
  .hl li { display: grid; grid-template-columns: 5.4mm 1fr; gap: 2.2mm; font-size: 12pt; line-height: 1.22; }
  .hl svg { width: 5.4mm; height: 5.4mm; } .hl b { font-family: var(--font-head); font-size: 12.6pt; }
  .big { display: flex; gap: 2.6mm; margin-top: 5mm; }
  .big div { flex: 1; background: #fff; border: 0.5mm solid var(--pencil); border-radius: var(--wobbly-md); padding: 2.4mm 1mm 2mm; text-align: center; box-shadow: 1mm 1mm 0 0 var(--pencil); }
  .big b { font-family: var(--font-head); font-size: 17pt; line-height: 1; display: block; color: var(--k); } .big span { font-size: 9.6pt; line-height: 1.1; display: block; margin-top: 0.8mm; }

  /* how it is built */
  .tech .kicker { --k: var(--blue); }
  .timeline { display: grid; grid-template-columns: repeat(4, 1fr); margin-top: 4.5mm; position: relative; }
  .timeline::before { content: ''; position: absolute; left: 6%; right: 6%; top: 6.2mm; border-top: 0.8mm dashed var(--blue); }
  .timeline div { text-align: center; position: relative; }
  .timeline b { display: inline-block; font-family: var(--font-head); font-size: 15pt; background: var(--postit); border: 0.5mm solid var(--pencil); border-radius: var(--wobbly-md); padding: 1.6mm 2.4mm 1.2mm; box-shadow: 0.8mm 0.8mm 0 0 var(--pencil); }
  .timeline span { display: block; font-size: 10.6pt; line-height: 1.15; margin-top: 1.6mm; }
  .cap { font-size: 10pt; line-height: 1.25; color: var(--pencil-soft); margin-top: 3mm; }
  .arch { display: grid; grid-template-columns: 1fr 1fr; gap: 3mm; margin-top: 4.5mm; }
  .code { margin-top: 4mm; background: #fbfaf5; border: 0.4mm solid var(--pencil); border-radius: 1.5mm; padding: 2.4mm 3mm; }
  .code b { font-family: var(--font-head); font-size: 11pt; line-height: 1.15; display: block; }
  .code pre { margin: 1.4mm 0; font: 400 8pt/1.45 ui-monospace, Menlo, monospace; color: #232323; white-space: pre-wrap; }
  .code span { font-size: 9.6pt; display: block; color: var(--pencil-soft); }
  .bx { border: 0.5mm solid var(--pencil); border-radius: var(--wobbly-md); box-shadow: 1mm 1mm 0 0 var(--pencil); padding: 2.4mm 3mm 2.6mm; }
  .bx b { font-family: var(--font-head); font-size: 13pt; display: block; line-height: 1.15; } .bx span { display: block; font-size: 10.4pt; line-height: 1.2; }
  .bx.phone { background: var(--postit); aspect-ratio: auto; height: auto; max-height: none; padding: 2.4mm 3mm 2.6mm; border-radius: var(--wobbly-md); box-shadow: 1mm 1mm 0 0 var(--pencil); }
  .bx.run { background: var(--green-w); } .bx.ai { background: var(--red-w); } .bx.data { background: var(--blue-w); }
  .eng { margin-top: 3mm; background: #eef3fb; border: 0.4mm solid var(--blue); border-radius: 1.5mm; padding: 2.2mm 3mm 2.4mm; font: 400 8.6pt/1.35 'Noto Sans', sans-serif; color: #1c2c4a; }
  .eng b { display: block; font: 700 7.6pt/1.2 'Noto Sans', sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: var(--blue); margin-bottom: 0.8mm; }

  /* evaluation */
  .eval .kicker { --k: var(--green); }
  .evs { flex: 1; min-height: 0; display: grid; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; gap: 3.4mm; margin-top: 5mm; }
  .ev { display: flex; flex-direction: column; justify-content: center; gap: 0.8mm; background: var(--green-w); border: 0.5mm solid var(--pencil); border-radius: var(--wobbly-md); padding: 2.6mm 3mm 2.8mm; box-shadow: 1mm 1mm 0 0 var(--pencil); }
  .ev b { font-family: var(--font-head); font-size: 27pt; line-height: 1; color: var(--green); }
  .ev strong { font-family: var(--font-head); font-size: 13pt; line-height: 1.1; display: block; } .ev span { font-size: 9.2pt; line-height: 1.2; display: block; color: var(--pencil-soft); }
  .eval .cap { margin-top: 4mm; text-align: center; }

  /* back */
  .back { align-items: center; justify-content: center; text-align: center; gap: 7mm; }
  .back .wordmark { font-size: 20pt; } .back h2 { font-size: 26pt; }
  .back .postit { width: 58mm; padding: 4mm; transform: rotate(-2deg); } .back .postit b { font-size: 16pt; margin-bottom: 2mm; }
  .back .made { font-family: var(--font-head); font-weight: 700; font-size: 13pt; }
  .back .who .team { display: inline-block; font: 700 8.6pt/1 'Noto Sans', sans-serif; letter-spacing: 0.1em; text-transform: uppercase; color: #fff; background: var(--red); padding: 1.6mm 2.6mm; border-radius: 1.4mm; margin-bottom: 2mm; }
  .back .who .mii { display: inline-flex; align-items: center; gap: 1.8mm; font-family: var(--font-head); font-weight: 700; font-size: 12pt; margin-top: 2mm; color: var(--pencil); }
  .back .who .mii .flag { height: 5mm; width: auto; }
  .back .cup-logo { height: 17mm; border-radius: 2.4mm; }
  .back .who b { font-family: var(--font-head); font-size: 15pt; display: block; } .back .who span { font-size: 10.5pt; color: var(--pencil-soft); }
  .fold { position: absolute; left: 50%; top: 0; height: 3mm; border-left: 0.2mm solid rgba(45, 45, 45, 0.5); } .fold.b { top: auto; bottom: 0; }`;
const doc = (PW, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Living Textbook brochure</title>${fonts}
<link rel="stylesheet" href="booth.css"><style>:root { --W: 297mm; --H: 210mm; } @page { size: ${PW}mm 210mm; margin: 0; } ${css}</style></head><body>${body}</body></html>`;

const side = (l, r) => `<div class="page a4">${panels[l - 1]}${panels[r - 1]}<span class="fold"></span><span class="fold b"></span></div>`;
const N = panels.length, sides = [];
for (let i = 0; i < N / 2; i += 2) { sides.push(side(N - i, i + 1)); sides.push(side(i + 2, N - i - 1)); }
export const sheets = () => [
  { name: 'brochure-A5-12-pages', W: 148.5, H: 210, pages: N, jpg: false, html: doc(148.5, panels.map((p) => `<div class="page a5">${p}</div>`).join('')) },
  { name: 'brochure-A4-booklet-print', W: 297, H: 210, pages: sides.length, jpg: false, html: doc(297, sides.join('')) },
];
