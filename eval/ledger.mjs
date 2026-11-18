// The evaluation scripts call Gemini themselves (the visual judge), so they write their cost to the same shared
// ledger as the server (apps/server/src/spend.ts): one JSON line per call, in the file named by SPEND_LEDGER.
import fs from 'node:fs';
import path from 'node:path';

// USD per 1M tokens, in / out (standard paid tier, read from the pricing page on 2026-11-18)
export const PRICES = {
  'gemini-3.1-flash-lite': [0.25, 1.5], 'gemini-3.6-flash': [0.75, 3.75], 'gemini-3.8-flash': [0.75, 3.75],
  'gemini-4-hydrogen': [1.5, 7.5], 'gemini-4-argon': [2, 10], 'gemini-4-carbon': [2, 10],
};

/** Cost of one call from its usage metadata (thinking tokens are billed as output). */
export function costOf(model, usage) {
  const p = PRICES[model];
  if (!p || !usage) return 0;
  return ((usage.promptTokenCount ?? 0) * p[0] + ((usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0)) * p[1]) / 1e6;
}

export function recordSpend(purpose, model, usage) {
  const usd = costOf(model, usage);
  const f = process.env.SPEND_LEDGER;
  if (f && usd > 0) {
    try {
      fs.mkdirSync(path.dirname(f), { recursive: true });
      fs.appendFileSync(f, JSON.stringify({ ts: new Date().toISOString(), who: process.env.SPEND_WHO || 'unknown', purpose, model, inTokens: usage.promptTokenCount ?? 0, outTokens: (usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0), usd: Math.round(usd * 1e6) / 1e6 }) + '\n');
    } catch { /* the ledger must never break a run */ }
  }
  return usd;
}
