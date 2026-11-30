// Real screenshots of the live site for the brochure. Sound is muted, no lesson opens the live voice tutor (every
// lesson is opened with ?review), and nothing is made or changed on the site.
//   node booth/src/shots.mjs [name ...]        pictures in booth/book/shots/<name>.jpg (kept out of git: some show book pages)
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(here, '../..');
const require = createRequire(path.join(root, 'apps/server/package.json'));
const { chromium } = require('playwright');
const sharp = require('sharp');
const BASE = process.env.LIVE_URL || 'https://living-book-945707801757.asia-south1.run.app';
const out = path.join(root, 'booth/book/shots'); fs.mkdirSync(out, { recursive: true });
const D = { width: 1440, height: 900 }, P = { width: 390, height: 844 };
const live = JSON.parse(fs.readFileSync(path.join(root, 'booth/book/live.json'), 'utf8'));
const lesson = (id) => live[id].lessonId;
const A11Y = { colour: '{"colourVision":"deuteranopia","patterns":true}', dyslexia: '{"font":"dyslexia","spacing":"wide","readingRuler":true,"wordHighlight":true,"captions":true}', low: '{"contrast":"high","textScale":1.3,"font":"legible"}' };
const scrollHome = (id) => async (page) => { await page.evaluate((i) => { const m = document.querySelector('main.hm'), el = document.getElementById(i); if (m && el) m.scrollTop = el.offsetTop; else el?.scrollIntoView(); }, id); };
const clickText = (sel, text) => async (page) => { await page.locator(sel, { hasText: text }).first().click({ timeout: 8000 }); };

const SHOTS = [
  { name: 'home-hero', path: '/?home=full', wait: '#start h1', settle: 5000 },
  { name: 'home-library', path: '/?home=full#library', wait: '.hm-numbers b', settle: 4500 },
  { name: 'home-search', path: '/?home=full#search', wait: '.hm-search', settle: 6500 },
  { name: 'home-desk', path: '/?home=full', wait: '#start h1', settle: 3000, then: [scrollHome('on-your-desk')], after: 3500 },
  { name: 'library-3d', path: '/books?class=10&3d=full', store: { 'lb.books.view': '3d', 'lb.books.hint': '1', 'lb.books.class': '10' }, wait: '.bk-lib.is-3d.is-ready', settle: 5000 },
  { name: 'library-3d-wide', path: '/books?class=8&3d=full', store: { 'lb.books.view': '3d', 'lb.books.hint': '1' }, wait: '.bk-lib.is-3d.is-ready', settle: 4000, then: [clickText('.bk-tool', 'Look around')], after: 3500 },
  { name: 'library-shelves', path: '/books?class=10&3d=plain', store: { 'lb.books.view': 'simple' }, wait: '.bk-lib.is-simple .bk-slot', settle: 3500 },
  { name: 'library-phone', path: '/books?class=10&3d=plain', vp: P, store: { 'lb.books.view': 'simple' }, wait: '.bk-lib .bk-slot', settle: 3500 },
  { name: 'book-page', path: '/books/jesc1', wait: '.bk-book-page h1', settle: 3000 },
  { name: 'reader', path: '/books/jesc1/11/5', wait: '.rd-sheet.is-sharp', settle: 3000 },
  { name: 'reader-figure', path: '/books/jesc1/11/5?fig=jesc1-11-005-f2', wait: '.rd-figcard', settle: 3000 },
  { name: 'search-hinglish', path: '/search?q=ohm%20ka%20niyam', wait: '.sr-best', settle: 3000 },
  { name: 'search-hindi', path: `/search?q=${encodeURIComponent('प्रकाश का अपवर्तन')}`, wait: '.sr-best', settle: 3000 },
  { name: 'search-3d', path: '/search?q=seasons', wait: '.sr-best', settle: 3000 },
  { name: 'diagrams', path: '/diagrams', wait: '.sr-gallery .sr-tile', settle: 3500 },
  { name: 'diagrams-circuits', path: '/diagrams?kind=circuit&class=10', wait: '.sr-gallery .sr-tile', settle: 3500 },
  { name: 'figure-3d-solar', path: '/diagrams/fecu1-12-011-f1?3d=full', wait: '.desk.is-inline.ready', settle: 5000 },
  { name: 'figure-3d-heart', path: '/diagrams/jesc1-05-014-f2?3d=full', wait: '.desk.is-inline.ready', settle: 5000 },
  { name: 'figure-3d-dna-phone', path: '/diagrams/lebo1-05-004-f2?3d=full', vp: P, wait: '.desk.is-inline.ready', settle: 5000 },
  { name: 'a11y-settings', path: '/settings/accessibility', wait: '.a11y-settings', settle: 2500 },
  { name: 'a11y-dyslexia', path: '/settings/accessibility', wait: '.a11y-settings', settle: 2000, then: [clickText('.a11y-preset', 'Dyslexia')], after: 3000, reset: true },
  { name: 'every-learner', path: '/settings/every-learner', wait: '.every-learner .el-compare', settle: 2500 },
  { name: 'every-learner-colour', path: '/settings/every-learner', wait: '.every-learner .el-compare', settle: 2000, then: [clickText('.every-learner [role="radio"]', 'Colour blindness'), clickText('.el-see', '')], after: 2500 },
  { name: 'lesson-default', path: `/x/${lesson('circuit')}?review`, vp: { width: 620, height: 877 }, wait: 'html[data-assets-ready="1"]', settle: 9000 },
  { name: 'lesson-colour', path: `/x/${lesson('circuit')}?review`, vp: { width: 620, height: 877 }, store: { 'lt.a11y': A11Y.colour }, wait: 'html[data-assets-ready="1"]', settle: 9000 },
  { name: 'lesson-low-vision', path: `/x/${lesson('circuit')}?review`, vp: { width: 620, height: 877 }, store: { 'lt.a11y': A11Y.low }, wait: 'html[data-assets-ready="1"]', settle: 9000 },
  { name: 'reader-dyslexia', path: '/books/jesc1', store: { 'lt.a11y': A11Y.dyslexia }, wait: '.bk-book-page h1', settle: 3500 },
  { name: 'story-cover', path: '/story/1c80f669-d6ff-470f-8a9d-8843b57ad02c', wait: '.story-cover .cover-card', settle: 3000 },
  { name: 'home-stories', path: '/?home=full#stories', wait: '#stories', settle: 5000 },
  { name: 'home-teachers', path: '/?home=full#teachers', wait: '#teachers', settle: 4500 },
  { name: 'home-every-learner', path: '/?home=full#every-learner', wait: '#every-learner', settle: 4000 },
  { name: 'developers', path: '/developers', wait: '.doc-section', settle: 2500 },
  { name: 'developers-api', path: '/developers#api', wait: '.doc-section', settle: 2500 },
  { name: 'scanner-phone', path: '/scan?sim=0.3', vp: P, wait: '.capture-stage.on', settle: 3500 },
  { name: 'home-phone', path: '/?home=light', vp: P, wait: 'h1', settle: 4000 },
];

const want = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--mute-audio', '--enable-gpu', '--use-angle=metal', '--ignore-gpu-blocklist'] });
await fetch(`${BASE}/api/warm`).catch(() => {});
for (const s of SHOTS) {
  if (want.length && !want.includes(s.name)) continue;
  const vp = s.vp ?? D;
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 2, isMobile: vp.width < 500, hasTouch: vp.width < 500 });
  const store = { 'lb.mic': 'type', ...(s.store ?? {}) };
  await ctx.addInitScript((kv) => { try { for (const [k, v] of Object.entries(kv)) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); } catch {} }, store);
  const page = await ctx.newPage();
  try {
    await page.goto(BASE + s.path, { waitUntil: 'domcontentloaded', timeout: 45000 });
    if (s.wait) await page.waitForSelector(s.wait, { timeout: 40000 });
    await page.waitForTimeout(s.settle ?? 2000);
    for (const step of s.then ?? []) await step(page);
    if (s.after) await page.waitForTimeout(s.after);
    const png = await page.screenshot({ type: 'png' });
    await sharp(png).jpeg({ quality: 90 }).toFile(path.join(out, `${s.name}.jpg`));
    console.log(`ok   ${s.name}`);
  } catch (e) { console.log(`FAIL ${s.name}: ${String(e.message).split('\n')[0].slice(0, 140)}`); }
  await ctx.close();
}
await browser.close();
