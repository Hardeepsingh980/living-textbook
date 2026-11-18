// Adds an open book (one PDF from any source, under CC BY, CC BY-SA, CC0 or the public domain) to the library.
// The manifest says what the book is, where its PDF is, its chapters, and why we may host it (see
// src/library/ingest/manifest.ts and the manifests in src/library/open/). Resumable like the NCERT run: run it again
// and it does only what is not done. Progress: _work/books/<id>/status.json; log: _work/open.log.
//
//   cd apps/server && LIBRARY_DIR=<library> SPEND_LEDGER=<ledger> SPEND_WHO=open LB_USE_GCLOUD_TOKEN=1 \
//     LB_ENV_FILE=<main>/apps/server/.env.local pnpm exec tsx scripts/library/ingest-open.mts <manifest.json> \
//     [--check] [--dry] [--chapters 1,2] [--chapter-par 3] [--redo] [--keep-unpacked]
//
//   --check   only checks the manifest (no PDF, no model)
//   --dry     finds the PDF and the chapters, prints them and what the run would cost, and stops (the chapter search
//             may ask the quick model once, for a PDF without a usable outline)
//
// Spends from SPEND_WHO=open, capped at USD 20 (OPEN_CAP_USD). Never runs against the bucket.
import fs from 'node:fs';
import path from 'node:path';
import { checkBudget, useBudget } from '../../src/library/ingest/ai.js';
import { checkManifest } from '../../src/library/ingest/manifest.js';
import { findChapters, processOpenBook, sourcePdf } from '../../src/library/ingest/open.js';
import { WORK } from '../../src/library/ingest/paths.js';
import { pdfInfo } from '../../src/library/ingest/pdf.js';
import { readScope } from '../../src/library/ingest/scope.js';
import { log, setLogFile } from '../../src/library/ingest/status.js';
import { spentUsd } from '../../src/spend.js';

const WHO = 'open', CAP = Number(process.env.OPEN_CAP_USD || 20);
/** measured on the NCERT run: about USD 0.007 a page */
const USD_PER_PAGE = 0.007;

const args = process.argv.slice(2);
const opt = (name: string) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
const has = (name: string) => args.includes(name);
const file = args.find((a, i) => !a.startsWith('--') && !['--chapters', '--chapter-par'].includes(args[i - 1] ?? ''));
if (!file) { console.error('give the manifest: ingest-open.mts <manifest.json>'); process.exit(1); }

const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
const checked = checkManifest(raw);
if (!checked.ok) { console.error(`the manifest cannot be used:\n  ${checked.errors.join('\n  ')}`); process.exit(1); }
const m = checked.manifest;
let ncert: string[] = [];
try { ncert = readScope().map((b) => b.id); } catch { /* a library without the NCERT list */ }
if (ncert.includes(m.id)) { console.error(`${m.id} is an NCERT book id: choose another id`); process.exit(1); }
if (has('--check')) { console.log(`${m.id}: the manifest is fine (${m.licence}, ${m.chapters === 'auto' ? 'chapters found automatically' : `${m.chapters.length} chapters`})`); process.exit(0); }

if (process.env.SPEND_WHO !== WHO) { console.error(`set SPEND_WHO=${WHO}`); process.exit(1); }
useBudget(WHO, CAP);
setLogFile(path.join(WORK, 'open.log'));
checkBudget(true);

// one open run at a time (the NCERT run has its own lock and its own books)
const lock = path.join(WORK, 'open-run.pid');
fs.mkdirSync(WORK, { recursive: true });
try {
  const other = Number(fs.readFileSync(lock, 'utf8'));
  if (other && other !== process.pid) { try { process.kill(other, 0); console.error(`another open run is going (pid ${other})`); process.exit(1); } catch { /* stale */ } }
} catch { /* no lock */ }
fs.writeFileSync(lock, String(process.pid));
const finish = (code: number) => { try { fs.rmSync(lock); } catch { /* */ } process.exit(code); };
process.on('SIGTERM', () => { log('STOPPED by SIGTERM; start again to go on'); finish(143); });
process.on('SIGINT', () => { log('STOPPED by Ctrl-C; start again to go on'); finish(130); });

try {
  const manifestDir = path.dirname(path.resolve(file));
  if (has('--dry')) {
    const pdf = await sourcePdf(m, manifestDir);
    const info = await pdfInfo(pdf);
    const { chapters, how } = await findChapters(m, pdf, info, () => {});
    const pages = chapters.filter((c) => !opt('--chapters') || opt('--chapters')!.split(',').map(Number).includes(c.n)).reduce((s, c) => s + c.to - c.from + 1, 0);
    for (const c of chapters) console.log(`  ${String(c.n).padStart(2)}  pages ${String(c.from).padStart(4)}-${String(c.to).padEnd(4)} ${c.title ?? ''}`);
    console.log(`${m.id}: ${info.pages} PDF pages, ${chapters.length} chapters (${how}); ${pages} pages to process, about $${(pages * USD_PER_PAGE).toFixed(2)}; ${WHO} has spent $${spentUsd(WHO).toFixed(2)} of $${CAP}`);
    finish(0);
  }
  log(`START open book ${m.id} (pid ${process.pid}); ${WHO} has spent $${spentUsd(WHO).toFixed(2)} of $${CAP}`);
  const st = await processOpenBook(m, {
    manifestDir, chapters: opt('--chapters')?.split(',').map(Number), chapterPar: Number(opt('--chapter-par') ?? 3),
    redo: has('--redo'), keepUnpacked: has('--keep-unpacked'),
  });
  log(`END ${m.id}: ${st.state}, ${st.pages} pages, ${st.figures} figures, $${st.usd.toFixed(2)}; ${WHO} spent $${spentUsd(WHO).toFixed(2)} of $${CAP}`);
  finish(st.state === 'done' ? 0 : 2);
} catch (e: any) {
  log(`STOPPED: ${e?.name ?? 'Error'}: ${String(e?.message || e).slice(0, 300)}`);
  finish(2);
}
