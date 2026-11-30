// Brochure: a small book of 8 pages, A5. Two A4 sheets, printed on both sides, folded once and stapled in the fold.
// Pages 3 to 6 are pages of the demo book at half size: the app knows them, and each one opens a lesson that is
// already stored. Two files come out:
//   brochure-A5-8-pages.pdf          the pages one by one, in reading order (to read on a screen, or for a print shop
//                                    that makes the booklet itself)
//   brochure-A4-booklet-print.pdf    the same pages placed for a booklet: print both sides, flip on the SHORT edge,
//                                    fold, staple. Sides: [8|1], [2|7], [6|3], [4|5].
// White background on purpose: a shop printer leaves a white edge, so the paper itself is the background.
import fs from 'node:fs';
import path from 'node:path';
import { fonts as baseFonts, wordmark, underline, ring, qr, asset } from './parts.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);

/** The four demo book pages inside the brochure, in order. Change the ids to change the pages. */
export const LIVE = ['solar-system', 'volcano', 'pythagoras', 'colour-mixing'];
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

const p7 = `<section class="panel">
  <h2>What happens with your own book</h2>
  <p class="small">For these four pages we wrote the lessons by hand, to show how far a printed page can go. For any other page, the lesson is made while you watch:</p>
  <ol class="steps tight">
    ${step(1, 'Gemini reads the page.', 'It finds the drawing, the numbers and the text.')}
    ${step(2, 'It builds a lesson.', 'Moving parts are drawn on top of the print. A voice explains each step.')}
    ${step(3, 'It checks its own work.', 'Every number in the lesson is checked against the page.')}
    ${step(4, 'You talk to it.', 'Stop the tutor and ask a question out loud. Gemini Live answers.')}
  </ol>
  <div class="strip">
    <figure><img src="file://${asset('model-dna.png')}" alt=""><figcaption>DNA</figcaption></figure>
    <figure><img src="file://${asset('model-heart.png')}" alt=""><figcaption>the heart</figcaption></figure>
    <figure><img src="file://${asset('model-atom.png')}" alt=""><figcaption>an atom</figcaption></figure>
  </div>
  <div class="postit facts"><b>About 15 seconds for a new page</b><p>A page of a book in our library opens at once. 120 books are there already, and 54 diagrams, like the three above, stand up in 3D on your desk.</p></div>
</section>`;

const p8 = `<section class="panel back">
  <h2>Why we made it</h2>
  <p>Most children learn from printed books. A drawing on paper cannot move. A book cannot answer a question.</p>
  <p>A phone can do both. The child keeps the book. The phone makes the page move and talk.</p>
  <h2 class="gap h3">What does the work</h2>
  <ul class="work">
    <li><b>Gemini</b><span>reads the page, builds the lesson and checks it.</span></li>
    <li><b>Gemini Live</b><span>is the tutor you talk to.</span></li>
    <li><b>Cloud Run</b><span>runs the whole app.</span></li>
    <li><b>Firestore</b><span>keeps every lesson for the next reader.</span></li>
    <li><b>Firebase</b><span>signs you in.</span></li>
  </ul>
  <div class="contact">
    <div class="postit"><b>Open the app</b><div class="qr">${qr('home')}</div></div>
    <div class="who">${wordmark}<b>Hardeep Singh</b><span class="small">Google Cloud AI Builder Cup 2026</span></div>
  </div>
</section>`;

const panels = [p1, p2, ...livePages.map(live), p7, p8];
while (panels.length < 8) panels.splice(panels.length - 2, 0, '<section class="panel"></section>'); // a page that is not written yet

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
  .fold { position: absolute; left: 50%; top: 0; height: 3mm; border-left: 0.2mm solid rgba(45, 45, 45, 0.5); } .fold.b { top: auto; bottom: 0; }`;
const doc = (PW, body, W = 297) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Living Textbook brochure</title>${fonts}
<link rel="stylesheet" href="booth.css"><style>:root { --W: ${W}mm; --H: 210mm; } @page { size: ${PW}mm 210mm; margin: 0; } ${css}</style></head><body>${body}</body></html>`;

const side = (l, r) => `<div class="page a4">${panels[l - 1]}${panels[r - 1]}<span class="fold"></span><span class="fold b"></span></div>`;
export const sheets = () => [
  { name: 'brochure-A5-8-pages', W: 148.5, H: 210, pages: 8, jpg: false, html: doc(148.5, panels.map((p) => `<div class="page a5">${p}</div>`).join('')) },
  { name: 'brochure-A4-booklet-print', W: 297, H: 210, pages: 4, jpg: false, html: doc(297, side(8, 1) + side(2, 7) + side(6, 3) + side(4, 5)) },
];
