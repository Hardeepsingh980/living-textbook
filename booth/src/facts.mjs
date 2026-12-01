// Every number that the brochure prints, with where it comes from. Nothing here is rounded up or guessed. To check a
// number again, run the command or open the address in its comment. Dates are when it was measured.
export const facts = {
  // ---- how big it is: read from the live site on 2026-11-30 (booth/src/shots.mjs prints these)
  books: 121,              // GET /api/books : books with ready: true (120 library books + our demo book)
  pages: 19798,            // GET /api/books : the sum of pageCount
  chapters: 1214,          // GET /api/books : the sum of chapters
  hindiBooks: 26,          // GET /api/books : language 'hi'
  figures: 16076,          // GET /api/figures?limit=1 : total
  concepts: 41684,         // GET /api/search/status : counts.concept
  searchDocs: 78746,       // search index v20261119-003748 (data/library/index/current.json)
  searchVectors: 155138,   // GET /api/search/status : counts.rows
  pageVectors: 19425,      // library/index/pages/current.json : rows (version p20261130-145305)
  lessonsReady: 4615,      // GET /api/showcase : lessons
  models3d: 54,            // /models/index.json

  // ---- the lesson pipeline on 10 test pages with known answers, 2026-11-30 (eval/output/2026-11-30T16-19-20-326Z-finale/REPORT.md)
  pipeline: { pages: 10, values: [27, 27], worked: [7, 7], pageAnswer: [5, 5], rendered: [10, 10], unsupported: 0, dialogue: [5, 5], clearOfInk: [10, 10], moving: [10, 10],
    firstWords: 1.3, firstPicture: 6.7, voice: 8.0, checked: 11.2, richer: 31.8, costUsd: 0.072 },
  // the Gemini judge (gemini-3.8-flash, mean of 3 judgements a lesson, 1 to 5), same run (JUDGE.md)
  judgeAi: { lessons: 10, overall: 3.5, correctness: 4.3, narration: 4.2, clarity: 3.8, liveliness: 3.7 },
  // the same judge on the 20 hand-written demo book lessons, 2026-11-30, second run after six lessons had their notes moved
  // (eval/output/finale-handmade-2/JUDGE.md; the first run, eval/output/finale-handmade/JUDGE.md, gave 4.3 overall and 4.6 for correctness)
  judgeHand: { lessons: 20, overall: 4.5, correctness: 4.8, clarity: 4.8, liveliness: 4.8, narration: 4.8, ship: 18, perfect: 6 },

  // ---- every lesson we wrote by hand and stored on live, 2026-11-30 (booth/book/live.json): 20 for the demo book (two of
  // them, the poem and the crow, have since left the printed book) and 14 for pages of the class 10 books. Each passed
  // the app's check against its page (verified-page, checked-independently or faithful), and each page was recognised
  // from a stand-in phone photo and opened its own lesson (go-live.mjs check and ncert-check).
  written: { lessons: 34, passed: 34, recognised: 34 },

  // ---- the 20 demo book lessons at run time, 2026-11-30 (booth/book/live.json): every one passed its check against the page
  handmade: { lessons: 20, passed: 20, partsMin: 39, partsMax: 79 },

  // ---- search, 70 labelled questions, 2026-11-30 (eval/output/finale-search/search.txt; apps/server/scripts/search/eval.mts)
  search: { questions: 70, recallAt5: 0.94, hindi: [7, 7], typos: [7, 7], hinglish: [7, 9], p50: 1.1 },
  // ---- page recognition, 283 test photos, 2026-11-30 (eval/output/finale-search/match.txt; scripts/search/eval-match.mts).
  // The report's "7 wrong pages accepted" are 7 school-reader pages that have since been added to the library and
  // were matched to their own page; no photo was matched to a wrong page.
  match: { photos: 283, right: [119, 120], hard: [28, 30], refused: [114, 114], wrong: 0, p50: 2.2 },
  // ---- the checker against planted mistakes, measured 2026-11-19 (apps/server/scripts/verify-bench.mts; the note in src/pipeline.ts)
  planted: { cases: 234 },

  // ---- the work (2026-11-30): git log, wc -l over tracked .ts/.tsx/.mts in apps and packages, vitest run in each package
  weeks: 7, commits: 294, lines: 55000, tests: 475, testFiles: 38, modelRoles: 18, models: 13,
};
export const n = (x) => x.toLocaleString('en-US');
export const of = ([a, b]) => `${a} of ${b}`;
