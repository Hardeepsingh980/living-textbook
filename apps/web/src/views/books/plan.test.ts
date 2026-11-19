import { describe, expect, it } from 'vitest';
import type { Catalog, ShelfBook } from '../../lib/books';
import { addressOf, caseInnerWidth, colsFor, describeBook, homeOf, nearestClass, packShelves, placeFromAddress, planOf } from './plan';

const book = (id: string, over: Partial<ShelfBook> = {}): ShelfBook => ({
  id, source: 'ncert', title: `Book ${id}`, publisher: 'NCERT', classLevel: 10, subject: 'science', subjectLabel: 'Science', language: 'en',
  chapters: [{ n: 1, title: 'One', pageCount: 10 }], pageCount: 120, ready: true, coverUrl: `/api/lib/files/books/${id}/cover.jpg`, ...over,
});
const listed = (id: string, cls: number, over: Partial<ShelfBook> = {}): ShelfBook => book(id, { source: 'catalogue', collection: 'famous', classLevel: cls, subject: 'maths', subjectLabel: 'Mathematics', ready: false, pageCount: 0, coverUrl: undefined, series: 'RD Sharma', ...over });

const catalog: Catalog = {
  version: '1', updatedAt: '',
  collections: [
    { id: 'ncert', title: 'School books', blurb: '', kind: 'school', byClass: true, credit: '© NCERT' },
    { id: 'open-textbooks', title: 'Open textbooks', blurb: '', kind: 'open', byClass: false },
    { id: 'famous', title: 'Famous books', blurb: '', kind: 'listed', byClass: true },
  ],
  books: [
    book('sci10'), book('math10', { subject: 'maths', subjectLabel: 'Mathematics' }), book('eng10', { subject: 'english', subjectLabel: 'English', ready: false }),
    book('sci9', { classLevel: 9 }),
    book('phys-open', { source: 'open', collection: 'open-textbooks', classLevel: 0, level: 'College', subject: 'physics', subjectLabel: 'Physics', credit: '© OpenStax', licence: 'CC BY 4.0' }),
    listed('rd10', 10), listed('hcv', 11, { classLevels: [11, 12], subject: 'physics', subjectLabel: 'Physics', series: 'HC Verma' }),
  ],
};

describe('the floor plan of the library', () => {
  const wings = planOf(catalog);
  it('has one wing per collection that has books, in shelf order', () => {
    expect(wings.map((w) => w.id)).toEqual(['ncert', 'open-textbooks', 'famous']);
  });
  it('gives a by-class wing one bookcase per class that has books', () => {
    expect(wings[0]!.places.map((p) => p.key)).toEqual(['ncert:9', 'ncert:10']);
    expect(wings[2]!.places.map((p) => p.cls)).toEqual([10, 11, 12]); // a book used in two classes stands in both
  });
  it('puts a collection without classes in one bookcase', () => {
    expect(wings[1]!.places).toHaveLength(1);
    expect(wings[1]!.places[0]!.cls).toBeNull();
  });
  it('orders a bookcase by subject group, books that open first', () => {
    const p = wings[0]!.places.find((x) => x.key === 'ncert:10')!;
    expect(p.groups.map((g) => g.key)).toEqual(['maths', 'science', 'languages']);
    expect(p.books.map((b) => b.id)).toEqual(['math10', 'sci10', 'eng10']);
    expect(p.opens).toBe(2);
  });
  it('still finds wings when the catalogue does not list its collections', () => {
    const old = planOf({ ...catalog, collections: undefined, books: catalog.books.map(({ collection: _c, ...b }) => b) });
    expect(old.map((w) => w.id).sort()).toEqual(['famous', 'ncert', 'open-textbooks']);
  });

  it('keeps the old address for a class of the first wing, and names other wings', () => {
    const p10 = wings[0]!.places[1]!, f10 = wings[2]!.places[0]!, open = wings[1]!.places[0]!;
    expect(addressOf(wings, p10)).toBe('/books?class=10');
    expect(addressOf(wings, f10)).toBe('/books?wing=famous&class=10');
    expect(placeFromAddress(wings, '?class=10')?.key).toBe('ncert:10');
    expect(placeFromAddress(wings, '?wing=famous&class=10')?.key).toBe('famous:10');
    expect(placeFromAddress(wings, addressOf(wings, open).split('?')[1] ? `?${addressOf(wings, open).split('?')[1]}` : '')?.key).toBe(open.key);
    expect(placeFromAddress(wings, '')).toBeUndefined();
  });
  it('sends a class the wing does not have to the nearest one it has', () => {
    expect(nearestClass(wings[0]!, 3)?.key).toBe('ncert:9');
    expect(placeFromAddress(wings, '?wing=famous&class=6')?.key).toBe('famous:10');
  });
  it('knows the bookcase a book lives in', () => {
    expect(homeOf(wings, { id: 'hcv', classLevel: 11 })?.key).toBe('famous:11');
    expect(homeOf(wings, { id: 'hcv', classLevel: 11 }, 'famous:12')?.key).toBe('famous:12');
    expect(homeOf(wings, { id: 'nope', classLevel: 1 })).toBeUndefined();
  });
});

describe('putting books on shelves', () => {
  const many = Array.from({ length: 11 }, (_, i) => book(`b${i}`));
  const groups = [{ key: 'science', label: 'Science', books: many }, { key: 'maths', label: 'Maths', books: [book('m1'), book('m2')] }];
  it('never lets anything stick out of the bookcase, and loses no book', () => {
    for (const cols of [3, 4, 6, 8]) {
      const inner = caseInnerWidth(cols), rows = packShelves(groups, inner);
      for (const row of rows) for (const s of row) expect(s.x + s.w).toBeLessThanOrEqual(inner + 1e-9);
      expect(rows.flat().filter((s) => s.kind === 'book')).toHaveLength(13);
      expect(rows.flat().filter((s) => s.kind === 'end')).toHaveLength(2);
    }
  });
  it('fits as many books in a row as the bookcase is wide, beside a bookend', () => {
    for (const cols of [3, 5, 8]) expect(packShelves(groups, caseInnerWidth(cols))[0]!.filter((s) => s.kind === 'book')).toHaveLength(cols);
  });
  it('never leaves a bookend alone at the end of a shelf', () => {
    for (const cols of [3, 4, 5, 6, 7, 8]) for (const row of packShelves(groups, caseInnerWidth(cols))) expect(row[row.length - 1]!.kind).toBe('book');
  });
  it('gives a small class a narrow bookcase with more than one shelf', () => {
    const few = [{ key: 'science', label: 'Science', books: many.slice(0, 3) }];
    expect(colsFor(few, 8)).toBe(3);
    expect(colsFor(groups, 8)).toBeGreaterThan(3);
  });
});

describe('what a book says about itself', () => {
  it('says its state in words, never by colour alone', () => {
    expect(describeBook(book('a'))).toBe('Book a, Science, class 10.');
    expect(describeBook(book('a', { ready: false }))).toMatch(/Coming soon\.$/);
    expect(describeBook(listed('r', 10))).toBe('Book r, RD Sharma, Mathematics, class 10.'); // no "listed" mark: none are shown
    expect(describeBook(book('o', { classLevel: 0, level: 'College' }))).toBe('Book o, Science, College.');
  });
});
