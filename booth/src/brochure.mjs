// Brochure: a small book of 16 pages, A5. Four A4 sheets, printed on both sides, folded once and stapled in the fold.
// Pages 3 to 6 are pages of the demo book at half size: the app knows them, and each one opens a lesson that is
// already stored. Pages 7 to 11 are a tour of the product with real screenshots of the live site (booth/src/shots.mjs).
// Pages 12 to 15 say how it is built and how we check it; every number comes from booth/src/facts.mjs.
// Two files come out:
//   brochure-A5-16-pages.pdf         the pages one by one, in reading order
//   brochure-A4-booklet-print.pdf    the same pages placed for a booklet: print both sides, flip on the SHORT edge,
//                                    fold, staple. Sides: [16|1] [2|15] [14|3] [4|13] [12|5] [6|11] [10|7] [8|9].
// White background on purpose: a shop printer leaves a white edge, so the paper itself is the background.
import fs from 'node:fs';
import path from 'node:path';
import { fonts as baseFonts, wordmark, underline, ring, tick, qr, asset } from './parts.mjs';
import { facts as F, n, of } from './facts.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const shot = (name) => `file://${path.resolve(here, '../book/shots/print', `${name}.jpg`)}`;
const pic = (name, cap, cls = '') => `<figure class="shot ${cls}"><img src="${shot(name)}" alt=""><figcaption>${cap}</figcaption></figure>`;
const eng = (html) => `<div class="eng"><b>For engineers</b>${html}</div>`;
const nums = (...xs) => `<div class="nums">${xs.map(([v, l]) => `<div><b>${v}</b><span>${l}</span></div>`).join('')}</div>`;

/** The four demo book pages inside the brochure, in order. Change the ids to change the pages. */
export const LIVE = ['solar-system', 'volcano', 'pythagoras', 'daffodils'];
const files = fs.readdirSync(path.join(here, 'book/pages')).filter((f) => f.endsWith('.mjs'));
const livePages = [];
for (const id of LIVE) { const f = files.find((x) => x.replace(/^\d+-/, '').replace(/\.mjs$/, '') === id); if (f) livePages.push(await import(path.join(here, 'book/pages', f))); }
const fonts = baseFonts.replace('family=Kalam', 'family=Noto+Sans:wght@400;700&family=Kalam');
const step = (n, head, text) => `<li>${ring(n)}<div><b>${head}</b><p>${text}</p></div></li>`;

const p1 = `<section class="cover">
  ${wordmark}
  <h1>A very small textbook.</h1>
  <p class="sub">Four of its pages <span class="under">come alive.${underline}</span><br>Try them with your phone.</p>
  <div class="pic"><div><span class="tape"></span><img src="file://${asset('model-volcano.png')}" alt=""></div></div>
  <div class="label">This book belongs to<span class="line"></span></div>
</section>`;

const p2 = `<section class="panel">
  <h2>Try it now</h2>
  <ol class="steps">
    ${step(1, 'Scan this code.', 'It opens the camera of Living Textbook in your browser. There is no app to install.')}
    ${step(2, 'Turn the page. Point the phone at it.', 'Keep the whole page in view, and hold still for a moment.')}
    ${step(3, 'The page comes alive.', 'The drawing moves on the paper, and a voice explains it. Drag the slider. Ask a question out loud.')}
  </ol>
  <div class="scan"><div class="postit"><span class="tape"></span><b>Start here</b><div class="qr">${qr('scan')}</div></div>
    <p>Look for <b>On my desk</b> on the screen. Press it, and a 3D model stands on the table in front of you.</p></div>
  <p class="foot">The next four pages are ordinary paper. They are the same pages as in our demo book, at half size.</p>
</section>`;

const live = (p) => `<section class="live">${p.svg.replace('<svg ', '<svg class="lesson" ')}</section>`;

// ---- the tour, with screenshots
const t1 = `<section class="panel tour">
  <h2>Behind the camera, a whole library</h2>
  <p class="lede">School books for classes 1 to 12 and open textbooks, page by page. Open any page and bring it alive. Scan a page of one of these books, and the app knows the page and opens its lesson at once.</p>
  ${pic('library-3d', 'The library: real covers, and a shelf for every class')}
  <div class="pair">${pic('reader-figure', 'The reader finds every figure on a page', 'l')}${pic('book-page', 'A book, its chapters and its best figures', 'r')}</div>
  ${nums([n(F.books), 'books'], [n(F.pages), 'pages'], [n(F.figures), 'figures'], [n(F.lessonsReady), 'lessons ready'])}
  ${eng(`Each page is one picture vector (Gemini Embedding 2, 768 numbers). A photo is compared with ${n(F.pageVectors)} pages in a few milliseconds. Then the Decisions API confirms that it shows the same page.`)}
</section>`;
const t2 = `<section class="panel tour">
  <h2>Ask in your own words</h2>
  <p class="lede">Type “ohm ka niyam” and it finds Ohm's law. The search understands English, Hindi, and Hindi written in English letters. It also says what to learn first and what to learn next.</p>
  ${pic('search-hinglish', 'A question in Hindi, written in English letters')}
  <div class="pair">${pic('search-hindi', 'The same works in Hindi script', 'l')}${pic('diagrams', 'Every figure of every book, in one gallery', 'r')}</div>
  ${nums([n(F.concepts), 'ideas it knows'], [`${Math.round(F.search.recallAt5 * 100)}%`, `right answer in the top five (${F.search.questions} test questions)`], [`${F.search.p50} s`, 'for half of the searches'])}
  ${eng(`${n(F.searchDocs)} documents, ${n(F.searchVectors)} vectors. Names and vectors give a first order, then one Decisions API call ranks the best. Only a question the index does not know is rewritten by a model.`)}
</section>`;
const t3 = `<section class="panel tour">
  <h2>It stands on your desk</h2>
  <p class="lede">${F.models3d} ideas have a 3D model that we built part by part. On a phone the model stands on the real table. The tutor can turn it and point at its parts while it explains.</p>
  ${pic('figure-3d-solar', 'A figure from a book, and the same idea in 3D')}
  <p class="lede two">Story pages become short films. The picture in the book starts to move, each character has its own voice, and at the turning point you choose what happens next.</p>
  <div class="pair">${pic('story-cover', 'A story page, ready to play', 'l')}${pic('home-stories', 'Films made from five books', 'r')}</div>
  ${eng('Models: three.js, WebXR on Android, a USDZ file with the motion inside for iPhone. Films: Gemini 4 Argon plans the shots, Nano Banana draws them in the style of the book, Gemini Omni animates them, and Argon watches the film and asks for weak shots again.')}
</section>`;
const t4 = `<section class="panel tour">
  <h2>Made for every learner</h2>
  <p class="lede">About 1 boy in 20 cannot tell red from green, and many books use those two colours to say different things. Living Textbook draws the lesson again, so colour is never the only clue: shapes, patterns and words say it too.</p>
  ${pic('every-learner-colour', 'Left: the printed figure as a green-blind student sees it. Right: the same figure, drawn for that student')}
  <div class="pair">${pic('a11y-settings', '13 settings, in one place', 'l')}${pic('a11y-dyslexia', 'One tap for dyslexia: clear letters, more space, a ruler', 'r')}</div>
  <ul class="ticks"><li>${tick}<span>Five ready sets: colour blind, dyslexia, low vision, hard of hearing, calm.</span></li><li>${tick}<span>The tutor can speak slowly, use simple words and describe each picture.</span></li><li>${tick}<span>You can type every question instead of speaking.</span></li></ul>
</section>`;
const t5 = `<section class="panel tour">
  <h2>For teachers, and for other apps</h2>
  <p class="lede">A teacher gives it a chapter and gets a film for the class, with a voice that teaches each part. Or one page, and gets a short video. Every lesson has a quiz made from the page itself.</p>
  ${pic('home-teachers', 'A chapter becomes a class film')}
  <p class="lede two">Another learning app can add the scanner or a lesson with one script tag, or call the REST API from its own server.</p>
  <div class="pair">${pic('developers', 'The guide for developers', 'l')}${pic('developers-api', 'The REST API', 'r')}</div>
  <ul class="ticks"><li>${tick}<span>Safe for children: questions are checked before they reach the tutor.</span></li><li>${tick}<span>No advertisements, no public profiles, no chat with strangers.</span></li></ul>
</section>`;

// ---- how it works, how it is built, how we check it
const P = F.pipeline;
const w1 = `<section class="panel">
  <h2>What happens with your own book</h2>
  <p class="small">For the four pages in this booklet we wrote the lessons by hand, to show how far a printed page can go. For any other page, the lesson is made while you watch:</p>
  <ol class="steps tight">
    ${step(1, 'Gemini reads the page.', 'It finds the drawing, the numbers and the text.')}
    ${step(2, 'It builds a lesson.', 'Moving parts are drawn on top of the print. A voice explains each step.')}
    ${step(3, 'It checks its own work.', 'Every number in the lesson is checked against the page.')}
    ${step(4, 'You talk to it.', 'Stop the tutor and ask a question out loud. Gemini Live answers and can change the picture.')}
  </ol>
  <figure class="shot journey"><img src="file://${path.resolve(here, '../book/show/journey-strip.jpg')}" alt=""><figcaption>The scanner reads a page. Then the lesson plays on it: here the unit squares fly into the big square</figcaption></figure>
  <div class="eng wide"><b>For engineers: one page, measured on ${P.pages} test pages (middle value)</b>
    <table>
      <tr><td>${P.firstWords} s</td><td>First words about the page</td><td>Gemini 3.1 Flash-Lite, streamed</td></tr>
      <tr><td>${P.firstPicture} s</td><td>First moving picture</td><td>Flash-Lite writes the scene as data, not as video</td></tr>
      <tr><td>${P.voice.toFixed(1)} s</td><td>The voice starts</td><td>Gemini 3.8 TTS, one clip a step</td></tr>
      <tr><td>${P.checked} s</td><td>Checked and complete</td><td>Gemini 3.6 Flash reads with care, 3.8 Flash checks</td></tr>
      <tr><td>${Math.round(P.richer)} s</td><td>A richer version takes its place</td><td>Gemini 4 Hydrogen, checked again</td></tr>
    </table>
    <p>In the same seconds the server finds dozens of points on the page for the camera to hold on to, so the lesson stays on the paper when the phone moves.</p>
  </div>
</section>`;
const box = (cls, head, lines) => `<div class="bx ${cls}"><b>${head}</b>${lines.map((l) => `<span>${l}</span>`).join('')}</div>`;
const w2 = `<section class="panel">
  <h2>How it is built</h2>
  <p class="small">One service on Cloud Run does all of it. The lesson is not a video: it is a small description of shapes, paths and rules, which the phone draws on the page, frame by frame.</p>
  <div class="arch">
    ${box('phone', 'The phone, in the browser', ['Camera and page tracking', 'The lesson drawn on the page (PixiJS)', '3D models (three.js, WebXR, USDZ)', 'No app to install'])}
    <div class="arrows"><span>photo &darr;</span><span>&uarr; lesson, as a stream</span><span>&harr; voice, both ways</span></div>
    ${box('run', 'Cloud Run: one service', ['Reads, builds, voices and checks the lesson', 'Recognises pages of library books', 'Search, the reader, the quiz, the tutor', 'Story films and class films as jobs'])}
    <div class="row3">
      ${box('ai', 'Gemini', ['3.1 Flash-Lite, 3.6 and 3.8 Flash', '4 Hydrogen, Argon, Carbon', 'Live, TTS, Embedding 2', 'Decisions API', 'Nano Banana, Omni'])}
      ${box('data', 'Firestore', ['Lessons and films', 'Which page has which lesson', 'Progress of each reader'])}
      ${box('data', 'Cloud Storage', ['Pages of the books', 'Voice clips, pictures, films', 'The search index'])}
    </div>
  </div>
  <div class="code"><b>One part of a lesson: the printed Earth, cut out of the page and sent round its orbit</b>
<pre>{ "type": "sprite", "asset": "cut_earth",
  "x": "500 + 128*cos(0.5236 + 0.7854*t*fast) - 16",
  "y": "668 + 89.6*sin(0.5236 + 0.7854*t*fast) - 16" }</pre>
    <span>t is the time in seconds. fast is the slider. The checker runs the same rules on the server.</span></div>
  ${eng(`${F.modelRoles} jobs are shared between ${F.models} Google models, each with a second model to fall back on. Firebase signs readers in, BigQuery keeps the learning data, Cloud Tasks runs the long jobs. The lesson format has 8 kinds of parts and its own small language for motion, shared by the server (to check) and the phone (to draw).`)}
</section>`;
const J = F.judgeHand;
const row = (big, head, text) => `<li><b class="big">${big}</b><div><b>${head}</b><p>${text}</p></div></li>`;
const w3 = `<section class="panel">
  <h2>How we know it is right</h2>
  <p class="small">A lesson that looks good and says something wrong is worse than no lesson. So we measure, with tests that anyone can run again. These are the results of 30 November 2026.</p>
  <ul class="results">
    ${row(`${P.values[0]}/${P.values[1]}`, 'Numbers read from the page', `On ${P.pages} test pages with known answers: every key number found, ${of(P.worked)} worked answers right, ${P.unsupported} claims that the page does not support.`)}
    ${row(`${F.handmade.passed}/${F.handmade.lessons}`, 'Lessons that pass their own check', 'Each lesson is checked against its page before it is shown: the numbers are worked out again from the page.')}
    ${row(`${F.planted.cases}`, 'Planted mistakes, all caught', 'We put wrong numbers and false sentences into lessons on purpose. The checker found every one.')}
    ${row(`${F.match.right[0]}/${F.match.right[1]}`, 'Printed pages recognised', `Photos of library pages, turned, dark or blurred. Of ${F.match.refused[1]} photos of pages that are not in the library, all were refused. Wrong page named: ${F.match.wrong} times in ${F.match.photos} photos.`)}
    ${row(`${Math.round(F.search.recallAt5 * 100)}%`, 'Search finds it in the top five', `${F.search.questions} labelled questions: Hindi ${of(F.search.hindi)}, misspelled ${of(F.search.typos)}, Hindi in English letters ${of(F.search.hinglish)}.`)}
    ${J ? row(`${J.overall}/5`, 'A Gemini judge looks at the pictures', `It rates screenshots of each lesson from 1 to 5, three times. The ${J.lessons} lessons of our demo book: ${J.overall} overall, ${J.correctness} for correctness. Lessons made in seconds: ${F.judgeAi.overall} overall, ${F.judgeAi.correctness} for correctness.`) : row(`${F.judgeAi.correctness}/5`, 'A Gemini judge looks at the pictures', `It rates screenshots of each lesson from 1 to 5, three times. Lessons made in seconds get ${F.judgeAi.correctness} for correctness and ${F.judgeAi.overall} overall.`)}
  </ul>
  ${eng(`${F.tests} automated tests run on every change. Each release is first deployed without traffic and checked there. Accessibility is tested by machine on every main screen.`)}
</section>`;
const w4 = `<section class="panel">
  <h2>The work, in numbers</h2>
  <div class="grid">
    <div><b>${F.weeks}</b><span>weeks of work</span></div><div><b>${F.commits}</b><span>saved changes to the code</span></div>
    <div><b>${n(F.lines)}</b><span>lines of TypeScript</span></div><div><b>${F.tests}</b><span>automated tests</span></div>
    <div><b>${F.models}</b><span>Google AI models, in ${F.modelRoles} jobs</span></div><div><b>${n(F.lessonsReady)}</b><span>lessons ready to open</span></div>
    <div><b>${n(F.pageVectors)}</b><span>pages it can recognise</span></div><div><b>${F.models3d}</b><span>3D models built by hand</span></div>
  </div>
  <h2 class="gap h3">Why we made it</h2>
  <p>Most children learn from printed books. A drawing on paper cannot move. A book cannot answer a question.</p>
  <p class="p2">A phone can do both. The child keeps the book. The phone makes the page move and talk.</p>
  <p class="p2">This is not a plan. It is live today, and the code in this booklet opens it.</p>
  <div class="postit facts"><b>The lessons in this booklet</b><p>We wrote ${F.handmade.lessons} lessons by hand for our demo book, with ${F.handmade.partsMin} to ${F.handmade.partsMax} parts each, to show what the lesson format can draw. A lesson that the app makes in seconds has about 8 parts today.</p></div>
</section>`;
const back = `<section class="panel backcover">
  <div class="mid">
    ${wordmark}
    <h2>Point your phone at a page.<br>It <span class="under">comes alive.${underline}</span></h2>
    <div class="postit"><span class="tape"></span><b>Open the app</b><div class="qr">${qr('home')}</div></div>
    <p class="made">Made with Gemini on Google Cloud</p>
    <p class="who"><b>Hardeep Singh &amp; Ritul Dhadwal</b><span>Google Cloud AI Builder Cup 2026</span></p>
  </div>
</section>`;

const panels = [p1, p2, ...livePages.map(live), t1, t2, t3, t4, t5, w1, w2, w3, w4, back];
while (panels.length < 16) panels.splice(panels.length - 1, 0, '<section class="panel"></section>'); // a page that is not written yet

const css = `
  body { height: auto; overflow: visible; background: #fff; font-size: 13.5pt; line-height: 1.28; }
  .page { position: relative; overflow: hidden; break-after: page; background: #fff; display: grid; }
  .a5 { width: 148.5mm; height: 210mm; grid-template-columns: 1fr; } .a4 { width: 297mm; height: 210mm; grid-template-columns: 1fr 1fr; }
  .page > section { width: 148.5mm; height: 210mm; position: relative; overflow: hidden; }
  .panel { padding: 12mm 11mm 10mm; display: flex; flex-direction: column; }
  .live svg.lesson { width: 148.5mm; height: 210mm; display: block; }
  h2 { font-size: 23pt; line-height: 1.08; } .h3 { font-size: 18pt; } .gap { margin-top: 6.5mm; }
  .small { font-size: 11pt; line-height: 1.25; color: var(--pencil-soft); margin-top: 1.5mm; }
  .cover { margin: 9mm; width: auto !important; height: auto !important; padding: 9mm 9mm 8mm; background: var(--postit); border: 1.1mm solid var(--pencil); border-radius: 3mm 9mm 9mm 3mm; box-shadow: 2.2mm 2.2mm 0 0 var(--pencil); display: flex; flex-direction: column; overflow: visible !important; }
  .cover::before { content: ''; position: absolute; left: 5.5mm; top: 0; bottom: 0; border-left: 0.5mm dashed rgba(45, 45, 45, 0.35); }
  .cover .wordmark { font-size: 15pt; align-self: flex-start; margin-left: 4mm; }
  .cover h1 { font-size: 38pt; line-height: 1.06; margin: 9mm 0 0 4mm; }
  .cover .sub { font-size: 17pt; margin: 4mm 0 0 4mm; line-height: 1.2; }
  .cover .pic { flex: 1; min-height: 0; display: flex; align-items: center; justify-content: center; margin: 3mm 0 3mm 4mm; }
  .cover .pic div { background: #fff; border: 0.7mm solid var(--pencil); border-radius: var(--wobbly-md); box-shadow: 1.4mm 1.4mm 0 0 var(--pencil); padding: 3mm; transform: rotate(-2.5deg); width: 62mm; position: relative; }
  .cover .pic img { width: 100%; display: block; }
  .tape { height: 5mm !important; width: 32% !important; }
  .label { margin-left: 4mm; background: #fff; border: 0.6mm solid var(--pencil); border-radius: 2mm; padding: 3mm 4mm 4mm; font-size: 12pt; }
  .label .line { display: block; border-bottom: 0.4mm solid var(--pencil-faint); height: 9mm; }
  .steps { list-style: none; margin: 5mm 0 0; padding: 0; display: grid; gap: 4.2mm; }
  .steps.tight { margin-top: 3.5mm; gap: 3mm; }
  .steps li { display: grid; grid-template-columns: 10mm 1fr; gap: 3.5mm; align-items: start; }
  .steps svg { width: 10mm; height: 10mm; }
  .steps b { font-family: var(--font-head); font-size: 15pt; line-height: 1.15; display: block; }
  .steps p { font-size: 13pt; line-height: 1.22; }
  .postit { border-width: 0.6mm; box-shadow: 1.3mm 1.3mm 0 0 var(--pencil); }
  .postit b { font-family: var(--font-head); display: block; line-height: 1; }
  .scan { display: flex; align-items: center; gap: 6mm; margin-top: 8mm; }
  .scan .postit { width: 46mm; padding: 3mm; text-align: center; transform: rotate(-2deg); flex: none; }
  .scan .postit b { font-size: 14pt; margin-bottom: 1.6mm; }
  .scan p b, .foot b { font-family: var(--font-head); }
  .qr { padding: 1.4mm; border: 0.3mm solid var(--pencil); }
  .foot { margin-top: auto; font-size: 12pt; color: var(--pencil-soft); border-top: 0.4mm dashed var(--pencil-faint); padding-top: 3mm; }
  .strip { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm; margin: 6mm 1mm 0; }
  .strip figure { margin: 0; background: #fff; border: 0.5mm solid var(--pencil); border-radius: var(--wobbly-md); box-shadow: 1.1mm 1.1mm 0 0 var(--pencil); padding: 2mm 2mm 1mm; text-align: center; }
  .strip figure:nth-child(1) { transform: rotate(-2deg); } .strip figure:nth-child(2) { transform: rotate(1.5deg); } .strip figure:nth-child(3) { transform: rotate(-1deg); }
  .strip img { width: 100%; height: 26mm; object-fit: contain; display: block; }
  .strip figcaption { font-family: var(--font-head); font-weight: 700; font-size: 10.5pt; line-height: 1.2; }
  .facts { margin-top: auto; padding: 3.2mm 4.5mm 3.4mm; transform: rotate(0.8deg); }
  .facts b { font-size: 13.5pt; margin-bottom: 0.8mm; } .facts p { font-size: 12pt; line-height: 1.25; }
  .back h2 { margin-bottom: 3mm; } .back p + p { margin-top: 2mm; }
  .work { list-style: none; padding: 0; margin: 2.5mm 0 0; display: grid; gap: 2.2mm; }
  .work li { display: grid; grid-template-columns: 29mm 1fr; gap: 3mm; align-items: baseline; }
  .work b { font-family: var(--font-head); font-size: 13pt; }
  .contact { margin-top: auto; display: flex; align-items: flex-end; gap: 6mm; }
  .contact .postit { width: 40mm; padding: 2.6mm; transform: rotate(-2deg); text-align: center; flex: none; }
  .contact .postit b { font-size: 12pt; margin-bottom: 1.4mm; }
  .who .wordmark { font-size: 13pt; margin-bottom: 2mm; } .who b { font-family: var(--font-head); font-size: 14pt; display: block; }
  .tour { padding: 10mm 10mm 8mm; }
  .tour h2 { font-size: 21pt; }
  .lede { font-size: 11.6pt; line-height: 1.24; margin-top: 1.6mm; } .lede.two { margin-top: 3mm; }
  .shot { margin: 3mm 0 0; position: relative; }
  .shot img { width: 100%; display: block; border: 0.45mm solid var(--pencil); border-radius: 1.6mm; box-shadow: 1mm 1mm 0 0 var(--pencil); }
  .shot figcaption { font-family: var(--font-head); font-weight: 700; font-size: 9.6pt; line-height: 1.15; margin-top: 1.5mm; color: var(--pen); }
  .pair { display: grid; grid-template-columns: 1fr 1fr; gap: 4mm; }
  .pair .l img { transform: rotate(-0.8deg); } .pair .r img { transform: rotate(0.7deg); }
  .nums { display: flex; gap: 3mm; margin-top: 3mm; }
  .nums div { flex: 1; background: var(--postit); border: 0.45mm solid var(--pencil); border-radius: var(--wobbly-md); padding: 1.2mm 2mm 1.4mm; text-align: center; }
  .nums b { font-family: var(--font-head); font-size: 15pt; line-height: 1.05; display: block; } .nums span { font-size: 8.6pt; line-height: 1.1; display: block; }
  .eng { margin-top: auto; background: #eef3fb; border: 0.4mm solid var(--pen); border-radius: 1.5mm; padding: 1.8mm 2.6mm 2mm; font: 400 8pt/1.32 'Noto Sans', sans-serif; color: #1c2c4a; }
  .eng b { display: block; font: 700 7.4pt/1.2 'Noto Sans', sans-serif; letter-spacing: 0.06em; text-transform: uppercase; color: var(--pen); margin-bottom: 0.6mm; }
  .eng.wide { margin-top: auto; } .eng table { border-collapse: collapse; width: 100%; margin: 1mm 0; }
  .eng td { padding: 0.7mm 1.5mm 0.7mm 0; vertical-align: top; border-top: 0.2mm solid rgba(45, 93, 161, 0.3); } .eng td:first-child { font-weight: 700; white-space: nowrap; width: 12mm; } .eng td:nth-child(2) { width: 38mm; }
  .eng p { margin-top: 1mm; }
  .ticks { list-style: none; margin: 3mm 0 0; padding: 0; display: grid; gap: 1.4mm; font-size: 11.4pt; line-height: 1.2; }
  .ticks li { display: grid; grid-template-columns: 5mm 1fr; gap: 2mm; } .ticks svg { width: 5mm; height: 5mm; }
  .arch { margin-top: 4mm; display: grid; gap: 1.6mm; }
  .bx { border: 0.5mm solid var(--pencil); border-radius: var(--wobbly-md); box-shadow: 1mm 1mm 0 0 var(--pencil); padding: 2mm 3mm 2.2mm; background: #fff; }
  .bx b { font-family: var(--font-head); font-size: 12.5pt; display: block; line-height: 1.15; } .bx span { display: block; font-size: 10.4pt; line-height: 1.18; }
  .bx.phone { background: var(--postit); } .bx.run { background: #e2f5e3; } .bx.ai { background: #ffe1e1; } .bx.data { background: #dbe7f7; }
  .arrows { display: flex; justify-content: space-around; font-family: var(--font-head); font-weight: 700; font-size: 10.5pt; color: var(--pen); padding: 0.6mm 0; }
  .row3 { display: grid; grid-template-columns: 1.15fr 1fr 1fr; gap: 2.4mm; margin-top: 1.6mm; } .row3 .bx span { font-size: 9.4pt; }
  .results { list-style: none; margin: 4mm 0 0; padding: 0; display: grid; gap: 3mm; }
  .results li { display: grid; grid-template-columns: 23mm 1fr; gap: 3mm; align-items: start; }
  .results .big { font-family: var(--font-head); font-size: 19pt; line-height: 1; text-align: center; background: var(--postit); border: 0.45mm solid var(--pencil); border-radius: var(--wobbly-md); padding: 1.6mm 0 1.4mm; box-shadow: 0.8mm 0.8mm 0 0 var(--pencil); }
  .results div b { font-family: var(--font-head); font-size: 12.6pt; line-height: 1.12; display: block; } .results p { font-size: 10.6pt; line-height: 1.2; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 3.4mm 4mm; margin-top: 5mm; }
  .grid div { display: grid; grid-template-columns: 27mm 1fr; align-items: baseline; gap: 2mm; border-bottom: 0.3mm dashed var(--pencil-faint); padding-bottom: 1mm; }
  .grid b { font-family: var(--font-head); font-size: 17pt; line-height: 1; text-align: right; } .grid span { font-size: 10.4pt; line-height: 1.12; }
  .p2 { margin-top: 2mm; }
  .journey { margin: 3mm auto 0; width: 78%; } .journey img { box-shadow: none; border: 0; border-radius: 0; } .journey figcaption { text-align: center; }
  .code { margin-top: 3.5mm; background: #fbfaf5; border: 0.4mm solid var(--pencil); border-radius: 1.5mm; padding: 2mm 2.6mm; }
  .code b { font-family: var(--font-head); font-size: 10.5pt; line-height: 1.15; display: block; }
  .code pre { margin: 1.2mm 0; font: 400 7.6pt/1.4 ui-monospace, Menlo, monospace; color: #232323; white-space: pre-wrap; }
  .code span { font-size: 9.4pt; line-height: 1.15; display: block; color: var(--pencil-soft); }
  .backcover { justify-content: center; } .backcover .mid { display: grid; justify-items: center; gap: 6mm; text-align: center; }
  .backcover .wordmark { font-size: 20pt; } .backcover h2 { font-size: 25pt; line-height: 1.12; }
  .backcover .postit { width: 56mm; padding: 4mm; transform: rotate(-2deg); } .backcover .postit b { font-size: 15pt; margin-bottom: 2mm; }
  .backcover .made { font-family: var(--font-head); font-weight: 700; font-size: 12.5pt; }
  .backcover .who b { font-family: var(--font-head); font-size: 14pt; display: block; } .backcover .who span { font-size: 10.5pt; color: var(--pencil-soft); }
  .fold { position: absolute; left: 50%; top: 0; height: 3mm; border-left: 0.2mm solid rgba(45, 45, 45, 0.5); } .fold.b { top: auto; bottom: 0; }`;
const doc = (PW, body, W = 297) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Living Textbook brochure</title>${fonts}
<link rel="stylesheet" href="booth.css"><style>:root { --W: ${W}mm; --H: 210mm; } @page { size: ${PW}mm 210mm; margin: 0; } ${css}</style></head><body>${body}</body></html>`;

const side = (l, r) => `<div class="page a4">${panels[l - 1]}${panels[r - 1]}<span class="fold"></span><span class="fold b"></span></div>`;
const N = panels.length, sides = [];
for (let i = 0; i < N / 2; i += 2) { sides.push(side(N - i, i + 1)); sides.push(side(i + 2, N - i - 1)); }
export const sheets = () => [
  { name: 'brochure-A5-16-pages', W: 148.5, H: 210, pages: N, jpg: false, html: doc(148.5, panels.map((p) => `<div class="page a5">${p}</div>`).join('')) },
  { name: 'brochure-A4-booklet-print', W: 297, H: 210, pages: sides.length, jpg: false, html: doc(297, sides.join('')) },
];
