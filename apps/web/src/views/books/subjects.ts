// What the shelves know about subjects and books without asking a browser for anything: which subjects share a
// shelf, how each subject looks (a paper colour and a pattern, never colour alone, and a glyph), on which class
// shelves a book stands, and a small number that stays the same for a book. Offered again from lib/books.ts.
import type { LibBook, LibSubject } from '@living-book/scene';

type Classed = Pick<LibBook, 'classLevel'> & { classLevels?: number[] };

/** A book stands on the shelf of its own class and, for a few, of other classes too. */
export const onShelfOf = (b: Classed, cls: number) => b.classLevel === cls || !!b.classLevels?.includes(cls);

// ---- how a subject looks: a shelf it stands on, a paper colour and a pattern (never colour alone), a glyph

export type ShelfGroup = { key: string; label: string; subjects: LibSubject[] };
export const SHELF_GROUPS: ShelfGroup[] = [
  { key: 'maths', label: 'Maths', subjects: ['maths'] },
  { key: 'science', label: 'Science', subjects: ['evs', 'science', 'physics', 'chemistry', 'biology'] },
  { key: 'social', label: 'Social science', subjects: ['social-science', 'history', 'geography', 'civics', 'economics'] },
  { key: 'languages', label: 'Languages', subjects: ['english', 'hindi'] },
];

/** `look` picks the colour and pattern in books.css; `glyph` is a small icon drawn at the top of the spine. */
export const SUBJECT_LOOK: Record<LibSubject, { look: string; glyph: string; short: string }> = {
  maths: { look: 'grid', glyph: 'M4 7c2-1.5 4-2 16-1M9 6.5c0 5-1 9.5-3 13M15 6.5c-.5 5 0 9.5 2.5 12.5', short: 'Maths' },
  science: { look: 'bands', glyph: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 15h9', short: 'Science' },
  physics: { look: 'bands', glyph: 'M13 3L5 14h6l-1 7 8-11h-6z', short: 'Physics' },
  chemistry: { look: 'bubbles', glyph: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3', short: 'Chem.' },
  biology: { look: 'leaf', glyph: 'M5 19C5 10 10 5 19 5c0 9-5 14-14 14zM5 19l8-8', short: 'Bio.' },
  evs: { look: 'leaf', glyph: 'M5 19C5 10 10 5 19 5c0 9-5 14-14 14zM5 19l8-8', short: 'EVS' },
  'social-science': { look: 'stripes', glyph: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z', short: 'Soc. Sci.' },
  history: { look: 'stripes', glyph: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', short: 'History' },
  geography: { look: 'stripes', glyph: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', short: 'Geo.' },
  civics: { look: 'stripes', glyph: 'M4 10h16M6 10v8M10 10v8M14 10v8M18 10v8M3 20h18M12 4l9 5H3z', short: 'Civics' },
  economics: { look: 'stripes', glyph: 'M5 19V10M12 19V5M19 19v-6M3 19h18', short: 'Econ.' },
  english: { look: 'dots', glyph: 'M5 6V4h14v2M12 4v16M9 20h6', short: 'English' },
  hindi: { look: 'waves', glyph: 'M4 6h16M8 6v4a3 3 0 0 0 6 0M14 6v14', short: 'Hindi' },
};

/** A small number that stays the same for a book, so its height and lean do not change between visits. */
export function bookHash(id: string, salt = 0): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 1000) / 1000;
}
