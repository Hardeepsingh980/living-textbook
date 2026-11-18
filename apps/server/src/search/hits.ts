// From a document of the index to what the app shows: a hit with its title, where it comes from and where it opens.
// URLs follow section 5.2 of docs/V2_PLAN.md.
import { pageIdOf, parsePageId, type LibFigureKind, type LibSource, type LibSubject, type SearchHit } from '@living-book/scene';
import type { IxBook, IxFigure } from './ixfile.js';
import type { SearchIndex } from './memory.js';

export const urls = {
  book: (bookId: string) => `/books/${bookId}`,
  /** a chapter opens in the reader only when its pages are there; otherwise the book's own page lists it */
  chapter: (b: IxBook | undefined, bookId: string, ch: number) => (b?.ready && (b.chapters.find((c) => c.n === ch)?.pageCount ?? 0) > 0 ? `/books/${bookId}/${ch}` : `/books/${bookId}`),
  page: (bookId: string, ch: number, n: number) => `/books/${bookId}/${ch}/${n}`,
  /** starts the lesson of a page at once: the lesson itself when it is already made */
  alive: (bookId: string, ch: number, n: number, lessonId?: string) => (lessonId ? `/x/${lessonId}` : `/books/${bookId}/${ch}/${n}?alive=1`),
  figure: (id: string) => `/diagrams/${id}`,
  search: (q: string) => `/search?q=${encodeURIComponent(q)}`,
};

export type Place = { bookId: string; bookTitle: string; classLevel: number; subject: LibSubject; chapter: number; chapterTitle: string; url: string };
/** A hit with the extra fields the search screens use. Everything beyond SearchHit is optional. */
export type RichHit = SearchHit & {
  aliveUrl?: string;      // starts the lesson: /x/<lessonId> or the page with ?alive=1
  pageUrl?: string;       // the page in the reader
  imageUrl?: string;      // a larger picture than thumbUrl
  w?: number; h?: number; // the picture's size, so the layout does not jump while it loads
  label?: string;         // a figure's printed label ("Fig. 11.2")
  source?: LibSource;
  series?: string;
  ready?: boolean;        // the book's pages can be read here
  credit?: string;
  places?: Place[];       // a concept: where it is taught
  pages?: number;         // a chapter: how many pages
  figures?: number;       // a concept or page: how many figures
  matched?: string;       // the other name that matched ("hawa" for Wind)
};

export const bookTitle = (b: IxBook) => (b.series ? `${b.series} ${b.title}` : b.title);
const chapterTitle = (b: IxBook | undefined, ch: number) => b?.chapters.find((c) => c.n === ch)?.title;

export function placesOf(ix: SearchIndex, doc: number, max = 4): Place[] {
  const d = ix.docs[doc]!;
  if (d.t !== 'concept') return [];
  const out: Place[] = [];
  for (const [bookId, ch, n] of d.occ) {
    const b = ix.books.get(bookId);
    if (!b) continue;
    out.push({ bookId, bookTitle: bookTitle(b), classLevel: b.classLevel, subject: b.subject, chapter: ch, chapterTitle: chapterTitle(b, ch) ?? `Chapter ${ch}`, url: n > 0 && b.ready ? urls.page(bookId, ch, n) : urls.chapter(b, bookId, ch) });
    if (out.length >= max) break;
  }
  return out;
}

export function toHit(ix: SearchIndex, doc: number, score: number, matched?: string): RichHit {
  const d = ix.docs[doc]!;
  const round = Math.round(Math.max(0, Math.min(1, score)) * 1000) / 1000;
  if (d.t === 'concept') {
    const places = placesOf(ix, doc);
    const first = d.occ[0];
    const b = first ? ix.books.get(first[0]) : undefined;
    const page = first && first[2] > 0 ? ix.docs[ix.byId.get(pageIdOf(first[0], first[1], first[2])) ?? -1] : undefined;
    const p = places[0];
    const more = d.occ.length - 1;
    return {
      type: 'concept', id: d.id, score: round, title: d.title, url: p?.url ?? urls.search(d.title),
      snippet: p ? `Taught in ${p.bookTitle}, Class ${p.classLevel}: ${p.chapterTitle}${more > 0 ? `, and ${more} more ${more === 1 ? 'place' : 'places'}` : ''}` : undefined,
      thumbUrl: page?.t === 'page' ? page.th : undefined, bookId: first?.[0], bookTitle: b ? bookTitle(b) : undefined, classLevel: b?.classLevel, subject: b?.subject, chapter: first?.[1], chapterTitle: p?.chapterTitle,
      pageId: page?.t === 'page' ? page.id : undefined, lessonId: page?.t === 'page' ? page.les : undefined,
      aliveUrl: page?.t === 'page' && first ? urls.alive(first[0], first[1], first[2], page.les) : undefined, places, figures: d.figs, source: b?.source, ready: b?.ready, matched,
    };
  }
  const b = ix.books.get(d.b);
  const base = { id: d.id, score: round, title: d.title, bookId: d.b, bookTitle: b ? bookTitle(b) : undefined, classLevel: b?.classLevel, subject: b?.subject, source: b?.source, series: b?.series, ready: b?.ready, credit: b?.credit };
  if (d.t === 'book') return { ...base, type: 'book', url: urls.book(d.b), snippet: b ? `${b.subjectLabel}, Class ${b.classLevel} · ${b.source === 'ncert' ? 'NCERT' : b.publisher}` : d.snip, thumbUrl: b?.coverUrl, pages: b?.chapters.length };
  if (d.t === 'chapter') return { ...base, type: 'chapter', url: urls.chapter(b, d.b, d.ch), snippet: d.snip, chapter: d.ch, chapterTitle: d.title, pages: d.pages };
  const at = parsePageId(d.t === 'page' ? d.id : d.pg);
  const n = at?.n ?? 1;
  const common = { ...base, chapter: d.ch, chapterTitle: chapterTitle(b, d.ch), lessonId: d.les, pageUrl: urls.page(d.b, d.ch, n), aliveUrl: urls.alive(d.b, d.ch, n, d.les) };
  if (d.t === 'page') return { ...common, type: 'page', url: urls.page(d.b, d.ch, n), snippet: d.snip, thumbUrl: d.th, imageUrl: d.img, pageId: d.id, figures: d.figs };
  return { ...common, type: 'figure', url: urls.figure(d.id), snippet: d.caption && d.shows ? d.shows : undefined, thumbUrl: d.th ?? d.img, imageUrl: d.img, w: d.w, h: d.h, pageId: d.pg, figureKind: d.kind, simScore: d.sim, label: d.label };
}

/** What the gallery and a figure's own page show about a figure. */
export type FigureCard = {
  id: string; title: string; kind: LibFigureKind; simScore: number; label?: string; thumbUrl: string; imageUrl: string; w: number; h: number;
  bookId: string; bookTitle?: string; classLevel?: number; subject?: LibSubject; chapter: number; chapterTitle?: string; pageId: string; lessonId?: string;
  url: string; aliveUrl: string; pageUrl: string;
};
export function toFigureCard(ix: SearchIndex, d: IxFigure): FigureCard {
  const b = ix.books.get(d.b);
  const n = parsePageId(d.pg)?.n ?? 1;
  return {
    id: d.id, title: d.title, kind: d.kind, simScore: d.sim, label: d.label, thumbUrl: d.th ?? d.img, imageUrl: d.img, w: d.w, h: d.h, bookId: d.b, bookTitle: b ? bookTitle(b) : undefined, classLevel: b?.classLevel, subject: b?.subject,
    chapter: d.ch, chapterTitle: chapterTitle(b, d.ch), pageId: d.pg, lessonId: d.les, url: urls.figure(d.id), aliveUrl: urls.alive(d.b, d.ch, n, d.les), pageUrl: urls.page(d.b, d.ch, n),
  };
}
