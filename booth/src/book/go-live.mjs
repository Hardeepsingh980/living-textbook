// Puts the demo book live, page by page, and checks each one.
//   node booth/src/book/go-live.mjs book            pictures of every page, the library files on disk, the page vectors, the upload
//   node booth/src/book/go-live.mjs lessons [ids]   store the hand-written lesson of each page on the live site (all pages, or the ids given)
//   node booth/src/book/go-live.mjs check [ids]     for each page: a stand-in phone photo must be recognised as that page, and its lesson must open at once
// Needs a working `gcloud` sign-in. Nothing here plays sound.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const root = path.resolve(here, '../../..');
const LIVE = process.env.LIVE_URL || 'https://living-book-945707801757.asia-south1.run.app', BUCKET = 'gs://cheerio-app-living-book/library', LIB = path.join(root, 'data/library');
const BOOK = 'living-textbook-demo';
const [cmd, ...ids] = process.argv.slice(2);
const run = (bin, args, opts = {}) => execFileSync(bin, args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20, ...opts });
const server = (args, env) => run('pnpm', ['exec', 'tsx', ...args], { cwd: path.join(root, 'apps/server'), env: { ...process.env, LB_USE_GCLOUD_TOKEN: '1', QUIZ_WARM: '0', SPEND_LEDGER: path.join(root, 'data/spend/ledger.jsonl'), SPEND_WHO: 'booth', ...env } });
const manifest = () => JSON.parse(fs.readFileSync(path.join(root, 'booth/book/library.json'), 'utf8'));
const pageId = (n) => `${BOOK}-01-${String(n).padStart(3, '0')}`;
const state = path.join(root, 'booth/book/live.json');
const live = fs.existsSync(state) ? JSON.parse(fs.readFileSync(state, 'utf8')) : {};
const save = () => fs.writeFileSync(state, JSON.stringify(live, null, 1));

if (cmd === 'book') {
  console.log(run('node', ['booth/src/book/tool.mjs', 'check']).trim());
  run('node', ['booth/src/book/tool.mjs', 'page']);
  console.log(run('node', ['booth/src/book/make-book.mjs', 'library']).trim());
  const out = server(['scripts/library/add-own-book.mts', path.join(root, 'booth/book/library.json')], { LIBRARY_DIR: LIB });
  console.log(out.split('\nTo put it live')[0].trim());
  const ptr = JSON.parse(fs.readFileSync(path.join(LIB, 'index/pages/current.json'), 'utf8'));
  run('gcloud', ['storage', 'rsync', '-r', path.join(LIB, 'books', BOOK), `${BUCKET}/books/${BOOK}`]);
  run('gcloud', ['storage', 'cp', path.join(LIB, 'catalogs/open-textbooks.json'), `${BUCKET}/catalogs/open-textbooks.json`]);
  run('gcloud', ['storage', 'cp', path.join(LIB, 'index', ptr.vectors), path.join(LIB, 'index', ptr.meta), `${BUCKET}/index/pages/`]);
  run('gcloud', ['storage', 'cp', path.join(LIB, 'index/pages/current.json'), `${BUCKET}/index/pages/current.json`]);
  console.log(`uploaded: the book and page vectors ${ptr.version} (${ptr.rows} rows). The live site reads them within about 90 seconds.`);
} else if (cmd === 'lessons') {
  for (const p of manifest().pages.filter((p) => !ids.length || ids.includes(p.lesson))) {
    const img = path.join(root, 'booth/book/pages', `${p.lesson}.jpg`), scene = path.join(root, 'booth/book/pages', `${p.lesson}.scene.json`);
    try {
      const out = server(['scripts/handmade.mts', 'make', '--image', img, '--scene', scene, '--page', pageId(p.n), '--book', BOOK, '--chapter', '1'], { STORE: 'cloud', PUBLIC_BASE: '' });
      const last = JSON.parse(out.trim().split('\n').filter((l) => l.startsWith('{"lessonId"')).pop());
      const verify = out.split('\n').find((l) => l.startsWith('verification ')) ?? '';
      live[p.lesson] = { n: p.n, pageId: pageId(p.n), lessonId: last.lessonId, verification: last.verification, clips: last.clips, tracking: last.tracking, costUsd: last.costUsd, madeAt: new Date().toISOString() };
      save();
      console.log(`${String(p.n).padStart(2)} ${p.lesson}: ${last.lessonId} ${last.verification}, ${last.clips} clips${/FAIL/.test(verify) ? `\n   ${verify.slice(0, 700)}` : ''}`);
    } catch (e) { console.log(`${String(p.n).padStart(2)} ${p.lesson}: FAILED\n${String(e.stdout || '').split('\n').filter((l) => /ERROR|FAILED|problem|verification/.test(l)).join('\n').slice(0, 900)}\n${String(e.stderr || e.message).split('\n').filter((l) => /FAILED|Error|problem/.test(l)).slice(0, 6).join('\n')}`); }
  }
} else if (cmd === 'check') {
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'demo-book-'));
  let bad = 0;
  for (const p of manifest().pages.filter((p) => !ids.length || ids.includes(p.lesson))) {
    const photo = path.join(tmp, `${p.lesson}.jpg`);
    run('node', ['booth/src/book/photo.mjs', path.join(root, 'booth/book/pages', `${p.lesson}.jpg`), photo, String(3 + (p.n % 4))]);
    const m = await (await fetch(`${LIVE}/api/books/match`, { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: fs.readFileSync(photo) })).json().catch(() => ({}));
    const t0 = Date.now();
    const l = await (await fetch(`${LIVE}/api/books/pages/${pageId(p.n)}/lesson`, { method: 'POST' })).json().catch(() => ({}));
    const ok = m.match?.pageId === pageId(p.n) && !!l.lessonId && l.lessonId === live[p.lesson]?.lessonId;
    if (!ok) bad++;
    console.log(`${ok ? 'ok  ' : 'BAD '}${String(p.n).padStart(2)} ${p.lesson}: seen as ${m.match?.pageId ?? 'nothing'}${m.match ? ` (score ${m.match.score}, yes ${m.match.yes}, ${m.ms} ms)` : ''}; lesson ${l.lessonId ?? JSON.stringify(l).slice(0, 80)} in ${Date.now() - t0} ms`);
  }
  console.log(bad ? `${bad} page(s) need a look` : 'every page is recognised and opens its stored lesson');
  process.exit(bad ? 1 : 0);
} else if (cmd === 'ncert-lessons' || cmd === 'ncert-check') {
  // pages of real books that are already in the library (booth/src/book/ncert/<pageId>.mjs): their hand-written
  // lesson takes the place of the page's stored lesson; nothing in the library or the page vectors changes
  const dir = path.join(here, 'ncert');
  const all = fs.readdirSync(dir).filter((f) => f.endsWith('.mjs')).map((f) => f.replace(/\.mjs$/, '')).filter((id) => !ids.length || ids.includes(id));
  const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'ncert-'));
  let bad = 0;
  for (const id of all) {
    const at = /^(.+)-(\d{2})-(\d{3})$/.exec(id);
    const scan = path.join(LIB, 'books', at[1], `ch${at[2]}`, `p${at[3]}.jpg`);
    if (cmd === 'ncert-lessons') {
      try {
        run('node', ['booth/src/book/tool.mjs', 'check', id]);
        const scene = path.join(root, 'booth/book/pages', `${id}.scene.json`);
        const out = server(['scripts/handmade.mts', 'make', '--image', scan, '--scene', scene, '--page', id, '--book', at[1], '--chapter', String(Number(at[2]))], { STORE: 'cloud', PUBLIC_BASE: '' });
        const last = JSON.parse(out.trim().split('\n').filter((l) => l.startsWith('{"lessonId"')).pop());
        const verify = out.split('\n').find((l) => l.startsWith('verification ')) ?? '';
        live[id] = { pageId: id, lessonId: last.lessonId, verification: last.verification, clips: last.clips, tracking: last.tracking, costUsd: last.costUsd, madeAt: new Date().toISOString() };
        save();
        console.log(`${id}: ${last.lessonId} ${last.verification}, ${last.clips} clips${/FAIL/.test(verify) ? `\n   ${verify.slice(0, 700)}` : ''}`);
      } catch (e) { bad++; console.log(`${id}: FAILED\n${String(e.stdout || '').split('\n').filter((l) => /ERROR|FAILED|problem|verification/.test(l)).join('\n').slice(0, 900)}\n${String(e.stderr || e.message).split('\n').filter((l) => /FAILED|Error|problem/.test(l)).slice(0, 6).join('\n')}`); }
    } else {
      const photo = path.join(tmp, `${id}.jpg`);
      run('node', ['booth/src/book/photo.mjs', scan, photo, '4']);
      const m = await (await fetch(`${LIVE}/api/books/match`, { method: 'POST', headers: { 'content-type': 'image/jpeg' }, body: fs.readFileSync(photo) })).json().catch(() => ({}));
      const l = await (await fetch(`${LIVE}/api/books/pages/${id}/lesson`, { method: 'POST' })).json().catch(() => ({}));
      const ok = m.match?.pageId === id && !!l.lessonId && l.lessonId === live[id]?.lessonId;
      if (!ok) bad++;
      console.log(`${ok ? 'ok  ' : 'BAD '}${id}: seen as ${m.match?.pageId ?? 'nothing'}${m.match ? ` (score ${m.match.score}, yes ${m.match.yes}, ${m.ms} ms)` : ''}; lesson ${l.lessonId ?? JSON.stringify(l).slice(0, 80)}${l.lessonId && l.lessonId !== live[id]?.lessonId ? ' (NOT ours)' : ''}`);
    }
  }
  process.exit(bad ? 1 : 0);
} else console.log('usage: go-live.mjs book|lessons|check|ncert-lessons|ncert-check [page ids]');
