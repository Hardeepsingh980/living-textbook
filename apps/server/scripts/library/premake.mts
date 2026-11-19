// Makes the shared lesson of the library pages that have the best figures, ahead of time, so a reader who opens one
// of them (from the shelves, the search or a scan) gets it at once. It uses the same one-lesson-per-page code as the
// app, so a page that already has its lesson costs nothing and the run can be stopped and started again.
//
//   cd apps/server && STORE=cloud LB_USE_GCLOUD_TOKEN=1 LIBRARY_DIR=<repo>/data/library \
//     SPEND_LEDGER=<repo>/data/spend/ledger.jsonl SPEND_WHO=premade \
//     pnpm exec tsx scripts/library/premake.mts --max 1500 --per-book 14 --par 3 [--dry]
//
// STORE=cloud writes the lessons where the live site reads them. Without it they stay on this machine.
import fs from 'node:fs';
import path from 'node:path';
import type { LibBook, LibCatalog, LibChapter } from '@living-book/scene';
import { libFiles } from '../../src/library/files.js';
import { pageLessons } from '../../src/library/routes.js';
import { assertBudget, spentUsd } from '../../src/spend.js';

const arg = (name: string, d: number) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? Number(process.argv[i + 1]) || d : d; };
const MAX = arg('max', 1500), PER_BOOK = arg('per-book', 14), PAR = arg('par', 3), MIN_SIM = arg('min-sim', 3), CAP = arg('cap', 110);
const DRY = process.argv.includes('--dry');
const WHO = process.env.SPEND_WHO || 'premade';
const logFile = path.resolve(process.env.LIBRARY_DIR || '.', '_work/premake.log');
const say = (line: string) => { const l = `${new Date().toISOString().slice(0, 19)} ${line}`; console.log(l); try { fs.appendFileSync(logFile, l + '\n'); } catch { /* the log is a convenience */ } };

type Pick = { id: string; bookId: string; chapter: number; n: number; score: number };

/** The pages worth a lesson in one book: those whose best figure moves well, best first. */
async function picksOf(book: LibBook): Promise<Pick[]> {
  const out: Pick[] = [];
  for (const ref of book.chapters) {
    const ch = await libFiles.readJson<LibChapter>(`books/${book.id}/ch${String(ref.n).padStart(2, '0')}.json`).catch(() => null);
    for (const p of ch?.pages ?? []) {
      if (p.kind !== 'content' && p.kind !== 'activity') continue;
      const best = Math.max(0, ...p.figures.map((f) => f.simScore));
      if (best < MIN_SIM) continue;
      out.push({ id: p.id, bookId: book.id, chapter: p.chapter, n: p.n, score: best + Math.min(0.3, 0.1 * p.figures.length) });
    }
  }
  return out.sort((a, b) => b.score - a.score).slice(0, PER_BOOK);
}

const catalogs = [await libFiles.readJson<LibCatalog>('catalog.json'), ...(await Promise.all((await libFiles.list('catalogs').catch(() => [])).map((f) => libFiles.readJson<LibCatalog>(f).catch(() => null))))];
const books = catalogs.flatMap((c) => c?.books ?? []).filter((b) => b.ready);
const perBook = await Promise.all(books.map(picksOf));
// one page from each book in turn, so a stop half-way still leaves every book with some lessons
const picks: Pick[] = [];
for (let round = 0; picks.length < MAX && perBook.some((l) => l.length > round); round++) for (const l of perBook) if (l[round] && picks.length < MAX) picks.push(l[round]!);
say(`${books.length} books, ${picks.length} pages chosen (at most ${PER_BOOK} a book, figures that score ${MIN_SIM} or more); ${WHO} has spent $${spentUsd(WHO).toFixed(2)} of $${CAP}`);
if (DRY) { for (const p of picks.slice(0, 20)) console.log(' ', p.id, p.score.toFixed(1)); process.exit(0); }

let next = 0, made = 0, had = 0, failed = 0, stopped = '';
async function worker() {
  for (;;) {
    const p = picks[next++];
    if (!p || stopped) return;
    try {
      assertBudget(CAP, WHO);
      const opened = await pageLessons.open(p, { charge: async () => null });
      if (opened.kind === 'ready') { had++; continue; }
      if (opened.kind === 'flight') {
        await opened.flight.done;
        if (opened.flight.ok) made++; else failed++;
        say(`${opened.flight.ok ? 'made  ' : 'FAILED'} ${p.id} -> ${opened.flight.lessonId} (${made} made, ${had} already there, ${failed} failed, $${spentUsd(WHO).toFixed(2)})`);
      } else if (opened.kind === 'elsewhere') { const id = await pageLessons.waitFor(p.id, { timeoutMs: 120_000 }); if (id) had++; else failed++; }
      else failed++;
    } catch (e: any) {
      const msg = String(e?.message || e);
      if (/budget/i.test(msg)) { stopped = msg; return; }
      failed++; say(`FAILED ${p.id}: ${msg.slice(0, 140)}`);
    }
  }
}
await Promise.all(Array.from({ length: PAR }, worker));
// lessons write their quiz a moment after they are saved: give the last ones time to finish
await new Promise((r) => setTimeout(r, 15_000));
say(`END ${made} made, ${had} already there, ${failed} failed${stopped ? `; stopped: ${stopped}` : ''}; ${WHO} spent $${spentUsd(WHO).toFixed(2)}`);
process.exit(0);
