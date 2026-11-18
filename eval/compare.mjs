#!/usr/bin/env node
// Compare two judge rounds: node eval/compare.mjs eval/output/<a>/shots/judgements.json eval/output/<b>/shots/judgements.json
// Rows are matched by page file when the judgements have one (rounds judged from a run folder), else by title.
import fs from 'node:fs/promises';
const [a, b] = process.argv.slice(2);
if (!a || !b) { console.error('usage: compare.mjs <judgements A> <judgements B>'); process.exit(1); }
const A = JSON.parse(await fs.readFile(a, 'utf8')), B = JSON.parse(await fs.readFile(b, 'utf8'));
const keys = ['concept_clarity', 'placement', 'readability', 'liveliness', 'correctness', 'narration', 'overall'];
const keyOf = (r) => r.file ?? r.title;
const byKey = (rows) => Object.fromEntries(rows.map((r) => [keyOf(r), r]));
const ba = byKey(A), bb = byKey(B);
const names = [...new Set([...Object.keys(ba), ...Object.keys(bb)])];
const avg = (rows, k) => { const v = rows.filter((r) => typeof r[k] === 'number').map((r) => r[k]); return v.length ? v.reduce((x, y) => x + y, 0) / v.length : NaN; };
console.log(`| Page | ${keys.map((k) => `${k} A→B`).join(' | ')} | verdict A→B |`);
console.log(`|---|${keys.map(() => '---').join('|')}|---|`);
for (const t of names) { const x = ba[t] ?? {}, y = bb[t] ?? {}; console.log(`| ${t} | ${keys.map((k) => `${x[k] ?? '–'}→${y[k] ?? '–'}`).join(' | ')} | ${x.verdict ?? '–'}→${y.verdict ?? '–'} |`); }
console.log(`| **Average** | ${keys.map((k) => `${avg(A, k).toFixed(2)}→${avg(B, k).toFixed(2)}`).join(' | ')} | |`);
// pages judged in both rounds only: the fair comparison when a page failed in one of them
const both = names.filter((t) => typeof ba[t]?.overall === 'number' && typeof bb[t]?.overall === 'number');
if (both.length && both.length < names.length) console.log(`| **Average of the ${both.length} pages in both** | ${keys.map((k) => `${avg(both.map((t) => ba[t]), k).toFixed(2)}→${avg(both.map((t) => bb[t]), k).toFixed(2)}`).join(' | ')} | |`);
const better = both.filter((t) => bb[t].overall > ba[t].overall + 0.25).length, worse = both.filter((t) => bb[t].overall < ba[t].overall - 0.25).length;
console.log(`\n${both.length} pages in both rounds: B is better on ${better}, worse on ${worse}, about the same on ${both.length - better - worse} (a quarter of a point or less apart).`);
