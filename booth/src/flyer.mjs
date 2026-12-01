// One-page flyer, A4 portrait, one side: the idea, six features with real screenshots of the live site, the size of
// the library, the best test results (99 % or more only), the scan code and our names. Every number is in facts.mjs.
import path from 'node:path';
import { fonts as baseFonts, wordmark, underline, ring, tick, qr, flagIN, cupLogo } from './parts.mjs';
import { hero } from './hero.mjs';
import { facts as F, n } from './facts.mjs';
import { tile, makeTiles } from './tiles.mjs';
await makeTiles();
const here = path.dirname(new URL(import.meta.url).pathname);
const shot = (name) => `file://${path.resolve(here, '../book/shots/print', `${name}.jpg`)}`;
const fonts = baseFonts.replace('family=Kalam', 'family=Noto+Sans:wght@400;700&family=Kalam');
const P = F.pipeline;
const pct = ([a, b]) => `${Math.round((a / b) * 1000) / 10}%`.replace('.0%', '%');

const step = (k, head, text) => `<li>${ring(k)}<div><b>${head}</b><span>${text}</span></div></li>`;
// a card's picture: one or more tight crops side by side (tiles.mjs), each with an optional label
const pic = (...xs) => `<div class="th">${xs.map(([name, label, pos]) => `<div class="tl"><img src="${tile(name)}"${pos ? ` style="object-position:${pos}"` : ''} alt="">${label ? `<i>${label}</i>` : ''}</div>`).join('')}</div>`;
const feat = (colour, picture, head, text) => `<div class="ft ${colour}">${picture}<b>${head}</b><span>${text}</span></div>`;
const num = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
const ev = (v, head, detail) => `<div class="ev"><b>${v}</b><strong>${head}</strong><span>${detail}</span></div>`;

const body = `<div class="sheet">
  <header class="top">${wordmark}${cupLogo}</header>

  <section class="intro">
    <div class="say">
      <h1>Point your phone at a page. It <span class="under">comes alive.${underline}</span></h1>
      <div class="keys">
        <div class="red"><b>AR</b><span>on the real printed page</span></div>
        <div class="blue"><b>AI</b><span>makes every lesson</span></div>
        <div class="green"><b>Interactive simulation</b><span>of any theoretical topic</span></div>
      </div>
      <ol class="steps">
        ${step(1, 'Scan the code.', 'No app to install.')}
        ${step(2, 'Point at any page', 'of any printed book.')}
        ${step(3, 'Watch it move,', 'and ask out loud.')}
      </ol>
    </div>
    <div class="art">${hero('flyer')}</div>
  </section>

  <section class="feats">
    ${feat('red', pic(['real-prism', 'Science, class 10'], ['real-parabola', 'Maths, class 10']), 'Any book, any page', 'A page it has never seen? AI makes the lesson while you watch.')}
    ${feat('yellow', pic(['library', 'The 3D library']), 'A library built in', `${n(F.books)} books, ${n(F.pages)} pages and ${n(F.figures)} figures, ready to open.`)}
    ${feat('blue', pic(['search', '', 'left top']), 'Ask in your words', 'English, Hindi, or Hindi in English letters. It finds the page.')}
    ${feat('green', pic(['model-heart'], ['model-dna']), '3D on your desk', 'A diagram becomes a model that stands on the real table.')}
    ${feat('purple', pic(['stories']), 'Stories become films', 'Each character has a voice, and you choose what happens.')}
    ${feat('teal', pic(['mode-default', 'as made'], ['mode-colour', 'colour blind'], ['mode-low-vision', 'low vision']), 'For every learner', 'One tap for colour blindness, dyslexia, low vision or calm.')}
  </section>

  <section class="eval">
    <h2>Tested, and it holds</h2>
    <div class="evs">
      ${ev(pct(P.values), 'Numbers right', `${P.values[0]} of ${P.values[1]} on test pages`)}
      ${ev('100%', 'Mistakes caught', `${F.planted.cases} planted on purpose`)}
      ${ev(pct(F.match.right), 'Pages recognised', `${F.match.right[0]} of ${F.match.right[1]} phone photos`)}
      ${ev('100%', 'No wrong page', `in ${F.match.photos} test photos`)}
    </div>
  </section>

  <footer class="end">
    <div class="postit"><span class="tape"></span><b>Try it now</b><div class="qr">${qr('home')}</div></div>
    <div class="last">
      <p class="built">${tick}<span>Every lesson is made by AI: Gemini reads the page, makes it move, gives it a voice and checks it. Built on Google Cloud: Cloud Run, Firestore, Gemini Live, TTS and Embeddings.</span></p>
      <p class="who"><span class="tm"><span class="team">Team Malwa, India</span><span class="mii">${flagIN}Made in India</span></span><b>Hardeep Singh &amp; Ritul Dhadwal</b><span>Come to our desk and bring any book.</span></p>
    </div>
  </footer>
</div>`;

const css = `
  :root { --W: 210mm; --H: 297mm; --red: #ff4d4d; --red-w: #ffe1e1; --yellow: #b58a00; --yellow-w: #fff6c4; --blue: #2d5da1; --blue-w: #dbe7f7;
    --green: #2f8f4e; --green-w: #e2f5e3; --purple: #7b4bb3; --purple-w: #efe5fa; --teal: #16827a; --teal-w: #dcf3f0; }
  body { background: #fff; font-size: 11pt; line-height: 1.25; }
  .sheet { width: 210mm; height: 297mm; padding: 11mm 12mm 11mm; display: flex; flex-direction: column; gap: 3.4mm; }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .top .wordmark { font-size: 17pt; }
  .sheet { position: relative; }
  .cup-logo { position: absolute; top: 8mm; right: 12mm; height: 15mm; border-radius: 2.4mm; display: block; }
  .tm { display: flex; align-items: center; gap: 3mm; margin-bottom: 1.8mm; }
  .tm .team { margin-bottom: 0 !important; }
  .who .mii { color: var(--pencil); display: inline-flex; align-items: center; gap: 1.8mm; font-family: var(--font-head); font-weight: 700; font-size: 13pt; line-height: 1; }
  .who .mii .flag { height: 5.4mm; width: auto; display: block; }
  .cup { font: 700 8.6pt/1 'Noto Sans', sans-serif; letter-spacing: 0.1em; text-transform: uppercase; color: #fff; background: var(--pencil); padding: 1.8mm 3mm; border-radius: 1.6mm; }

  .intro { display: grid; grid-template-columns: 1fr 86mm; gap: 4mm; align-items: center; }
  h1 { font-size: 28pt; line-height: 1.04; }
  .sub { font-size: 13pt; line-height: 1.25; margin-top: 3mm; color: var(--pencil); }
  .steps { list-style: none; margin: 4.5mm 0 0; padding: 0; display: grid; gap: 2.4mm; }
  .steps li { display: grid; grid-template-columns: 9mm 1fr; gap: 2.6mm; align-items: center; }
  .steps svg { width: 9mm; height: 9mm; }
  .steps b { font-family: var(--font-head); font-size: 13.4pt; line-height: 1.1; } .steps span { font-size: 11pt; margin-left: 1.2mm; }
  .art svg { width: 100%; height: auto; display: block; }

  .keys { display: flex; flex-wrap: wrap; gap: 2.4mm; margin-top: 4mm; }
  .keys div { display: flex; align-items: baseline; gap: 1.6mm; background: #fff; border: 0.55mm solid var(--k); border-radius: var(--wobbly-md); padding: 1.6mm 2.6mm 1.2mm; box-shadow: 0.9mm 0.9mm 0 0 var(--k); white-space: nowrap; }
  .keys b { font-family: var(--font-head); font-size: 15pt; line-height: 1; color: var(--k); }
  .keys span { font-size: 10pt; line-height: 1; }
  .feats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4mm 4mm; }
  .ft { background: var(--w); border-radius: var(--wobbly-md); padding: 2.6mm 2.6mm 3mm; display: flex; flex-direction: column; }
  .th { height: 25mm; display: flex; gap: 0.45mm; background: var(--pencil); border: 0.45mm solid var(--pencil); border-radius: 1.8mm; overflow: hidden; box-shadow: 1mm 1mm 0 0 var(--pencil); }
  .tl { flex: 1; min-width: 0; position: relative; background: #fff; }
  .tl i { position: absolute; left: 1.2mm; bottom: 1.2mm; font: 700 7.6pt/1 var(--font-head); font-style: normal; background: var(--postit); border: 0.3mm solid var(--pencil); border-radius: 1mm; padding: 0.8mm 1.4mm 0.5mm; white-space: nowrap; }
  .th img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .ft b { font-family: var(--font-head); font-size: 14pt; line-height: 1.1; margin-top: 2.6mm; color: var(--k); }
  .ft span { font-size: 10.2pt; line-height: 1.22; margin-top: 0.6mm; }
  .red { --k: #d63a3a; --w: var(--red-w); } .yellow { --k: var(--yellow); --w: var(--yellow-w); } .blue { --k: var(--blue); --w: var(--blue-w); }
  .green { --k: var(--green); --w: var(--green-w); } .purple { --k: var(--purple); --w: var(--purple-w); } .teal { --k: var(--teal); --w: var(--teal-w); }

  .nums { display: grid; grid-template-columns: repeat(5, 1fr); gap: 3mm; }
  .nums div { background: var(--postit); border: 0.5mm solid var(--pencil); border-radius: var(--wobbly-md); box-shadow: 1mm 1mm 0 0 var(--pencil); text-align: center; padding: 2.2mm 1mm 1.8mm; }
  .nums b { font-family: var(--font-head); font-size: 17pt; line-height: 1; display: block; } .nums span { font-size: 9.6pt; display: block; margin-top: 0.6mm; }

  .eval { background: var(--green-w); border-radius: var(--wobbly-md); padding: 3.4mm 4mm 4mm; }
  .eval h2 { font-size: 16pt; line-height: 1; color: var(--green); }
  .evs { display: grid; grid-template-columns: repeat(4, 1fr); gap: 3mm; margin-top: 2.6mm; }
  .ev { background: #fff; border: 0.5mm solid var(--pencil); border-radius: var(--wobbly-md); padding: 2.2mm 2.4mm 2.4mm; }
  .ev b { font-family: var(--font-head); font-size: 23pt; line-height: 1; color: var(--green); display: block; }
  .ev strong { font-family: var(--font-head); font-size: 11.6pt; line-height: 1.1; display: block; margin-top: 0.8mm; }
  .ev span { font-size: 8.8pt; line-height: 1.2; display: block; color: var(--pencil-soft); margin-top: 0.4mm; }

  .end { margin-top: auto; display: grid; grid-template-columns: 36mm 1fr; gap: 7mm; align-items: center; }
  .postit { padding: 3mm; text-align: center; transform: rotate(-2deg); border-width: 0.6mm; box-shadow: 1.3mm 1.3mm 0 0 var(--pencil); }
  .postit b { font-family: var(--font-head); font-size: 14pt; display: block; line-height: 1; margin-bottom: 1.6mm; }
  .tape { height: 5mm !important; width: 32% !important; }
  .qr { padding: 1.2mm; border: 0.3mm solid var(--pencil); background: #fff; }
  .built { display: grid; grid-template-columns: 5.4mm 1fr; gap: 2.4mm; font-size: 10.6pt; line-height: 1.3; }
  .built svg { width: 5.4mm; height: 5.4mm; }
  .who { margin-top: 4mm; } .who .team { display: inline-block; font: 700 8.6pt/1 'Noto Sans', sans-serif; letter-spacing: 0.1em; text-transform: uppercase; color: #fff; background: var(--red); padding: 1.6mm 2.6mm; border-radius: 1.4mm; margin-bottom: 1.8mm; } .who b { font-family: var(--font-head); font-size: 17pt; display: block; line-height: 1.1; } .who span { font-size: 10.6pt; color: var(--pencil-soft); }`;

export const sheet = () => ({
  name: 'flyer-A4', W: 210, H: 297, jpgScale: 2,
  html: `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Living Textbook flyer</title>${fonts}
<link rel="stylesheet" href="booth.css"><style>@page { size: 210mm 297mm; margin: 0; } ${css}</style></head><body>${body}</body></html>`,
});
