// A model reads a page's text when the PDF's own text cannot be used (legacy Hindi fonts, scans).
// The quick model is enough for this: it copies what it sees, it does not need to reason, and its output tokens cost
// a fifth of Hydrogen's.
import sharp from 'sharp';
import type { LibLanguage } from '@living-book/scene';
import { generateJson, imagePart, type Usage } from '../../gemini.js';
import { aiCall } from './ai.js';

const SYSTEM = `You copy the text of one printed page of a school textbook, exactly as printed, in reading order.
- Keep the language and script of the page (Hindi in Devanagari, English in Latin letters). Do not translate.
- Columns: read the left column to the end, then the right one. Put a blank line between paragraphs.
- Leave out the running header and footer, page numbers, "Reprint" lines and the watermark.
- Words inside figures only when they are labels a reader needs; skip them otherwise.
- When the page has no text, answer an empty string.
Answer with JSON: {"text": "..."}`;

export async function readPageText(jpeg: Buffer, lang: LibLanguage, label: string): Promise<{ text: string; usage: Usage }> {
  const img = await sharp(jpeg).resize({ width: 1200, withoutEnlargement: true }).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
  const r = await aiCall(() => generateJson<{ text: string }>({
    model: 'quick', label: 'ingest-ocr', system: SYSTEM, thinking: 'minimal', temperature: 0, maxTokens: 6000,
    schema: { type: 'object', properties: { text: { type: 'string' } }, required: ['text'] },
    parts: [imagePart(img), { text: `This page is written in ${lang === 'hi' ? 'Hindi' : 'English'}.` }],
  }).then((res) => { if (typeof res.json?.text !== 'string') throw new Error('bad answer: no text'); return res; }), { label });
  return { text: r.json.text.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim(), usage: r.usage };
}
