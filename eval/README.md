# Evaluation set and harness

`eval/pages/*.jpg` are page photos; `eval/truth/<same name>.json` holds ground truth: page kind, language, key numeric values
(`values`), printed worked answers (`worked`), characters and dialogue for stories, and `mustNotClaim` strings that must not
appear in labels, narration or lines. Synthetic pages are drawn programmatically; real photos (Android phone, iPad) are added
as they are captured. Pages under `eval/pages/private/` are ignored by git (books that are not openly licensed).

Run against a server (local or deployed):

```bash
node eval/run.mjs --server http://localhost:8080 --runs 1
```

Writes `eval/output/<timestamp>/` with every event stream and `eval/REPORT.md` with: per-page kind/language accuracy,
key-value recall (Q-1), worked-answer match within 2 % (Q-2), render success (scene validates, Q-3), unsupported claims
(Q-4), verification status, cost, and p50/p90 latency per stage (L-1…L-4).

A fixed page set (`--set eval/sets/models-2026-11.txt`, which mixes these pages with textbook pages kept outside git)
and a name (`--name baseline`) make runs comparable; each run folder then has its own `REPORT.md` (with a table of
every model call by step: first word, total, tokens, cost) and `stages.json`. Then `node eval/shoot.mjs --from <run>
--out <run>/shots` and `node eval/judge.mjs --shots <run>/shots --repeat 3 --report <run>/JUDGE.md` (the mean of three
judgements; one moves by about a point), and `node eval/compare.mjs <runA>/shots/judgements.json
<runB>/shots/judgements.json`. Single steps are compared with `apps/server/scripts/model-bench.mts`, the checker with
`verify-bench.mts`; see `docs/research/models-2026-11.md`. With `SPEND_LEDGER` set, the judge's cost goes to the shared
ledger.
