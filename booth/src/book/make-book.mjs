// The demo book as a whole.
//   node booth/src/book/make-book.mjs library   booth/book/library.json + cover.jpg, for apps/server/scripts/library/add-own-book.mts
//   node booth/src/book/make-book.mjs pdf       booth/print/demo-book-A4.pdf (cover, how to use it, every page, back)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { fonts as boothFonts, wordmark, underline, ring, qr, asset } from '../parts.mjs';
import { SUBJECTS } from './frame.mjs';
import { STORIES, storyImage } from './stories.mjs';
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(here, '../../..');
const require = createRequire(path.join(root, 'apps/server/package.json'));
const { chromium } = require('playwright');
const sharp = require('sharp');
const out = path.join(root, 'booth/book'), pagesOut = path.join(out, 'pages');
export const BOOK_ID = 'living-textbook-demo';

const files = fs.readdirSync(path.join(here, 'pages')).filter((f) => /^\d+-.*\.mjs$/.test(f)).sort();
export const pages = [];
for (const f of files) { try { pages.push({ file: f, ...(await import(path.join(here, 'pages', f))) }); } catch (e) { console.log(`${f}: cannot be loaded: ${String(e?.message || e).split('\n')[0]}`); } }
pages.sort((a, b) => a.head.n - b.head.n);

const fonts = boothFonts.replace('family=Kalam', 'family=Noto+Sans:wght@400;700&family=Kalam');
const css = fs.readFileSync(path.join(here, '../booth.css'), 'utf8');
const plain = (s) => String(s ?? '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// ---- cover and the pages round the lessons: 210 x 297 mm each ----
const card = (id, w, rot) => `<figure class="pic" style="width:${w}mm;transform:rotate(${rot}deg)"><span class="tape"></span><img src="file://${asset(`model-${id}.png`)}" alt=""></figure>`;
const cover = `<section class="pg"><div class="cover">
  ${wordmark}
  <h1>The demo book</h1>
  <p class="sub">Every page in this book <span class="under">comes alive.${underline}</span><br>Point your phone at one.</p>
  <div class="pics">${card('solar-system', 70, -3)}${card('heart', 47, 3)}${card('volcano', 50, 2)}${card('atom', 45, -2)}</div>
  <div class="label">This book belongs to<span class="line"></span></div>
</div></section>`;
const bySubject = [...Object.keys(SUBJECTS).map((k) => ({ k, name: SUBJECTS[k].name, ink: SUBJECTS[k].ink, list: pages.filter((p) => p.head.subject === k) })), { k: 'stories', name: 'Stories that become films', ink: SUBJECTS.literature.ink, list: STORIES.map((x) => ({ head: { n: x.n, title: x.title } })) }].filter((g) => g.list.length);
const howto = `<section class="pg plain">
  <h2>How to use this book</h2>
  <ol class="steps">
    <li>${ring(1)}<div><b>Scan this code.</b><p>It opens the camera of Living Textbook in your browser. There is no app to install.</p></div></li>
    <li>${ring(2)}<div><b>Point the phone at any page.</b><p>Keep the whole page in view. Hold still for a moment.</p></div></li>
    <li>${ring(3)}<div><b>The page comes alive.</b><p>The drawing moves on the paper, and a voice explains it. Stop it and ask a question out loud. Drag the slider to change a number.</p></div></li>
  </ol>
  <div class="scan"><div class="postit"><span class="tape"></span><b>Start here</b><div class="qr">${qr('scan')}</div></div>
  <p class="note">Many pages also have a 3D model. Press <b>On my desk</b>, and the model stands on the table in front of you.</p></div>
  <h2 class="gap">In this book</h2>
  <div class="toc">${bySubject.map((g) => `<div><b style="color:${g.ink}">${g.name}</b>${g.list.map((p) => `<span><i>${p.head.n}</i>${p.head.title}</span>`).join('')}</div>`).join('')}</div>
</section>`;
const back = `<section class="pg plain backpg">
  <h2>These pages are ordinary paper.</h2>
  <p class="big">The lesson is made by Gemini from what the camera sees. For this book we wrote the lessons by hand, to show how far a printed page can go. For any other book, the app makes the lesson while you watch.</p>
  <div class="scan"><div class="postit"><span class="tape"></span><b>Try your own book</b><div class="qr">${qr('home')}</div></div></div>
  <div class="by">${wordmark}<span>Made with Gemini on Google Cloud</span></div>
</section>`;
const bookCss = `${css}
  :root { --W: 210mm; --H: 297mm; }
  @page { size: 210mm 297mm; margin: 0; }
  body { height: auto; overflow: visible; background: #fff; font-size: 15pt; line-height: 1.3; }
  .pg { width: 210mm; height: 297mm; position: relative; overflow: hidden; break-after: page; background: #fff; }
  .pg svg.lesson { width: 210mm; height: 297mm; display: block; }
  .plain { padding: 20mm 20mm 16mm; display: flex; flex-direction: column; }
  h2 { font-size: 30pt; line-height: 1.1; } .gap { margin-top: 8mm; }
  .cover { position: absolute; inset: 12mm; padding: 14mm 14mm 12mm; background: var(--postit); border: 1.4mm solid var(--pencil); border-radius: 4mm 12mm 12mm 4mm; box-shadow: 3mm 3mm 0 0 var(--pencil); display: flex; flex-direction: column; }
  .cover::before { content: ''; position: absolute; left: 8mm; top: 0; bottom: 0; border-left: 0.6mm dashed rgba(45, 45, 45, 0.35); }
  .cover .wordmark { font-size: 22pt; align-self: flex-start; margin-left: 6mm; }
  .cover h1 { font-size: 66pt; line-height: 1.02; margin: 12mm 0 0 6mm; }
  .cover .sub { font-size: 23pt; line-height: 1.22; margin: 6mm 0 0 6mm; }
  .pics { flex: 1; min-height: 0; margin: 7mm 0 4mm 6mm; display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 7mm 9mm; }
  .pic { margin: 0; background: #fff; border: 0.8mm solid var(--pencil); border-radius: var(--wobbly-md); box-shadow: 1.6mm 1.6mm 0 0 var(--pencil); padding: 3mm; position: relative; }
  .pic img { width: 100%; display: block; } .pic .tape, .postit .tape { height: 6mm; width: 32%; }
  .label { margin-left: 6mm; background: #fff; border: 0.7mm solid var(--pencil); border-radius: 2.5mm; padding: 4mm 5mm 5mm; font-size: 15pt; }
  .label .line { display: block; border-bottom: 0.5mm solid var(--pencil-faint); height: 11mm; }
  .steps { list-style: none; margin: 5mm 0 0; padding: 0; display: grid; gap: 3.6mm; }
  .steps li { display: grid; grid-template-columns: 13mm 1fr; gap: 5mm; align-items: start; }
  .steps svg { width: 13mm; height: 13mm; } .steps b { font-family: var(--font-head); font-size: 18pt; display: block; line-height: 1.15; }
  .scan { display: flex; align-items: center; gap: 10mm; margin-top: 6mm; }
  .scan .postit { width: 52mm; padding: 3.5mm; text-align: center; transform: rotate(-2deg); border-width: 0.8mm; box-shadow: 1.8mm 1.8mm 0 0 var(--pencil); flex: none; }
  .scan .postit b { font-family: var(--font-head); font-size: 16pt; display: block; margin-bottom: 2mm; line-height: 1; }
  .scan .qr { padding: 1.8mm; border: 0.4mm solid var(--pencil); }
  .note { font-size: 15pt; } .note b { font-family: var(--font-head); }
  .toc { margin-top: 4mm; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 4mm 7mm; font-size: 11.4pt; line-height: 1.24; }
  .toc b { font-family: var(--font-head); font-size: 13pt; display: block; margin-bottom: 0.5mm; }
  .toc span { display: grid; grid-template-columns: 8mm 1fr; } .toc i { font-style: normal; color: var(--pencil-soft); }
  .story { display: flex; justify-content: center; align-items: flex-start; padding-top: 6mm; }
  .story img { height: 274mm; max-width: 194mm; object-fit: contain; display: block; }
  .sfoot { position: absolute; left: 10mm; right: 10mm; bottom: 5mm; display: flex; justify-content: space-between; align-items: baseline; gap: 6mm; font: 400 8.4pt/1.3 'Noto Sans', sans-serif; color: #555; border-top: 0.3mm solid #ccc; padding-top: 1.4mm; }
  .sfoot b { color: #6a3d12; } .sfoot .pn { font: 700 10pt 'Noto Serif', serif; color: #6a3d12; }
  .backpg { justify-content: center; } .big { font-size: 19pt; line-height: 1.32; margin-top: 7mm; max-width: 150mm; }
  .by { margin-top: 18mm; display: flex; align-items: baseline; gap: 8mm; font-size: 13pt; color: var(--pencil-soft); } .by .wordmark { font-size: 20pt; color: var(--pencil); }`;
const doc = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Living Textbook: the demo book</title>${fonts}<style>${bookCss}</style></head><body>${body}</body></html>`;
const lessonPage = (p) => `<section class="pg">${p.svg.replace('<svg ', '<svg class="lesson" ')}</section>`;
// a page of a real book, printed as the app knows it, with one line under it: where it comes from, and our page number
const storyPage = (x) => `<section class="pg story"><img src="file://${storyImage(x)}" alt=""><div class="sfoot"><span><b>Story.</b> ${x.title}, from ${x.from}. ${x.credit}. Point your phone at the page: the story becomes a film.</span><span class="pn">${x.n}</span></div></section>`;

const [cmd] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--mute-audio'] });
const tmp = path.join(here, '..', '.html'); fs.mkdirSync(tmp, { recursive: true });
const open = async (html, name, w = 794, h = 1123, scale = 1) => { const f = path.join(tmp, `${name}.html`); fs.writeFileSync(f, html); const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale }); const page = await ctx.newPage(); await page.goto(`file://${f}`, { waitUntil: 'networkidle' }); await page.evaluate(() => document.fonts.ready); return { ctx, page }; };

if (cmd === 'library') {
  const { ctx, page } = await open(doc(cover), 'book-cover', 794, 1123, 1400 / 794);
  await sharp(await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 794, height: 1123 } })).jpeg({ quality: 90 }).toFile(path.join(out, 'cover.jpg'));
  await ctx.close();
  const missing = pages.filter((p) => !fs.existsSync(path.join(pagesOut, `${p.id}.jpg`)));
  if (missing.length) console.log(`no picture yet for: ${missing.map((p) => p.id).join(', ')} (run tool.mjs page)`);
  const manifest = {
    book: { id: BOOK_ID, title: 'The demo book', spineTitle: 'Living Textbook: the demo book', publisher: 'Living Textbook', subject: 'science', subjectLabel: 'Science and maths', level: 'General',
      credit: '© Living Textbook. Pages drawn for our demo book.', chapterTitle: 'Pages that come alive', summary: 'Eighteen pages of physics, chemistry, maths, light and colour, and life science. Each page has a drawing that moves when a phone looks at it.', topics: pages.map((p) => p.head.title) },
    cover: 'cover.jpg',
    pages: pages.filter((p) => !missing.includes(p)).map((p) => { const fb = p.figBox ?? [70, 350, 930, (p.head.captionY ?? 1160) - 26]; return {
      n: p.head.n, lesson: p.id, title: p.head.title, summary: plain(p.head.intro).split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.'), concepts: p.concepts ?? [p.head.title.toLowerCase()],
      text: [p.head.title, plain(p.head.intro), p.words ?? '', p.head.caption ? `Figure ${p.head.n}.1 ${p.head.caption}` : '', p.head.think ? `Think. ${plain(p.head.think)}` : ''].filter(Boolean).join('\n'),
      image: `pages/${p.id}.jpg`,
      figure: { box: { x: fb[0] / 1000, y: fb[1] / 1414, w: (fb[2] - fb[0]) / 1000, h: (fb[3] - fb[1]) / 1414 }, caption: p.head.caption ?? p.head.title, shows: plain(p.head.caption ?? p.head.title), kind: 'diagram', simIdea: p.scene.steps[p.scene.steps.length - 1]?.narration },
    }; }),
  };
  fs.writeFileSync(path.join(out, 'library.json'), JSON.stringify(manifest, null, 1));
  console.log(`booth/book/library.json: ${manifest.pages.length} pages; cover.jpg written`);
} else if (cmd === 'pdf') {
  const html = doc(cover + howto + pages.map(lessonPage).join('') + STORIES.map(storyPage).join('') + back);
  const { ctx, page } = await open(html, 'demo-book');
  const pdf = path.join(root, 'booth/print/demo-book-A4.pdf');
  await page.pdf({ path: pdf, width: '210mm', height: '297mm', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
  for (const [i, name] of [[0, 'cover'], [1, 'how-to']]) await sharp(await page.screenshot({ type: 'png', fullPage: true, clip: { x: 0, y: 1123 * i, width: 794, height: 1123 } })).toFile(path.join(root, `booth/print/preview-demo-book-${name}.png`));
  await ctx.close();
  console.log(`booth/print/demo-book-A4.pdf: ${pages.length + STORIES.length + 3} pages`);
} else console.log('usage: make-book.mjs library|pdf');
await browser.close();
