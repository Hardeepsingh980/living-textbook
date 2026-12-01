# Desk kit for the AI Builder Cup finale

Print files are in `print/`. The sources are in `src/`. No file plays sound, and no file carries an email address.

## What to give the print shop

| Piece | File | Size | How to print |
| --- | --- | --- | --- |
| Standee | `standee-914x1829mm.pdf` | 3 ft x 6 ft (914 x 1829 mm) | NOT for the finale: we cannot take a standee there. Kept for later events. |
| Flex for the table front | `flex-1829x762mm.pdf` | 6 ft x 2.5 ft (1829 x 762 mm) | THE ONE FOR THE FINALE. The table is ROUND: clip the flex to the table edge facing the walkway, top to floor; it bends with the curve. Ask the shop for eyelets on the top edge and a soft, thin flex that bends. |
| Flex, wall size | `flex-1829x914mm.pdf` | 6 ft x 3 ft (1829 x 914 mm) | For a wall or a counter. Any 2:1 size prints from the same file. |
| Demo book | `demo-book-A4.pdf` | A4, 25 pages | ONE SIDE only, 130 to 170 gsm matte paper, wire binding on the left so the book lies flat. Matte matters: a glossy page shines under a lamp and the camera loses it. |
| Brochure | `brochure-A4-booklet-print.pdf` | 3 sheets of A4 | Both sides, flip on the SHORT edge, 130 to 170 gsm matte paper. Put the three sheets together in order, fold them once and staple in the fold. It becomes an A5 booklet of 12 pages. |
| Brochure, page by page | `brochure-A5-12-pages.pdf` | A5, 12 pages | The same booklet in reading order, for a shop that makes booklets itself, or to read on a screen. |
| Flyer | `flyer-A4.pdf` | A4, one side | 130 to 170 gsm matte paper, or any office printer. To hand out. `flyer-A4.jpg` is the same page for WhatsApp or email. |
| Poster on the table | `flyer-A4.pdf` printed at A3 | A3, one side | The flyer, printed at A3 ("fit to page"), on 170 to 250 gsm matte paper or card. It stands on a small tabletop easel at the back of the table. |
| Place cards | `place-cards-A4.pdf` | 2 sheets of A4 | 250 gsm card. Cut on the dashed lines into 8 cards and fold each across the middle: a small tent that reads from both sides. One stands at the judge's place and names a page to scan. |
| Chair sign | `chair-sign-A4.pdf` | A4, one side | Taped to the back of the chair in front of the table: "Take a seat. You are the student." |
| Table card | `table-card-A4-fold-in-half.pdf` | A4, one side | 250 to 300 gsm card, folded in half. It stands like a tent. |

Each PDF keeps its text as text, with the fonts inside. The colors are RGB. Ask the shop for one proof of the red and the yellow before the full print. Print the book and the brochure at 100 % size ("actual size"), not "fit to page".

`desk-plan-A3.pdf` is the plan of the table (a ROUND event table with chairs round it; no standee, no screen; set like a dinner table where every plate is a book) with the packing list. `table-mock.jpg` is a picture from Gemini's image model of the dressed table. It is a sketch, so its small text is wrong in places.

## How we talk about it

The app works with ANY printed book, not only the books in its library or the pages in our demo book, and every lesson is made by AI. Every printed piece says this. The demo book's lessons and the 14 class 10 lessons were also made by AI, ahead of time, and saved so they open at once; say so if a judge asks. A page the app has never seen gets a new lesson while the judge watches (about 7 s to the first moving drawing, 11 s to a checked lesson).

## The demo book is alive

The demo book has 22 pages that come alive. Pages 1 to 18 are pages we drew; each has a lesson made by AI ahead of time and stored on the live site, and the book is in the live library as "The demo book". Pages 19 to 22 are pages of real books (one page each of four stories that already have their film in the app: `src/book/stories.mjs`). Scanning one of them plays the film. The brochure carries no demo pages: it shows one feature a page.

- The pages and their lessons: `src/book/pages/NN-<id>.mjs`. The rules for writing one: `src/book/BRIEF.md`.
- To look at a lesson while you change it: `node booth/src/book/tool.mjs preview <id>`.
- To put a changed lesson live again: `node booth/src/book/tool.mjs page <id>`, then `node booth/src/book/go-live.mjs lessons <id>`, then `node booth/src/book/go-live.mjs check <id>`.
- To build the print files again: `node booth/src/book/make-book.mjs pdf` and `node booth/src/build.mjs` (add `standee`, `flex`, `brochure`, `flyer` or `desk` to build one piece).

If you change the PRINT of a page after the book is printed, the paper and the stored page no longer match. Change only the lesson then.

## The class 10 books

14 pages of the real class 10 Science and Mathematics books also have a lesson made by AI ahead of time, stored on the live site in place of the lesson the app had made. The files are `src/book/ncert/<pageId>.mjs`; the rules are in `src/book/BRIEF-NCERT.md`. To store one again: `node booth/src/book/go-live.mjs ncert-lessons <pageId>`, then `ncert-check <pageId>`.

Put a flag on these pages (edition "Reprint 2026-27"; in an older copy, go by the figure number):

| Book | Page | Figure | What comes alive |
| --- | --- | --- | --- |
| Science | 92 | Fig. 5.10, 5.11 | The heart: blood runs through the chambers |
| Science | 140 | Fig. 9.7 | Concave mirror: light runs along the rays |
| Science | 154 | Fig. 9.14 to 9.16 | Convex lens: rays bend and meet |
| Science | 163 | Fig. 10.2, 10.3 | Short and long sight, corrected by a lens |
| Science | 167 | Fig. 10.5, 10.6, 10.8 | The prism and the rainbow |
| Science | 175 | Fig. 11.2 | Ohm's law circuit, 1 to 4 cells |
| Science | 181 | Fig. 11.6 | Resistors in series |
| Science | 199 | Fig. 12.6 | Magnetic field round a wire |
| Mathematics | 13 | Fig. 2.2 | The parabola and its zeroes |
| Mathematics | 27 | Fig. 3.1 | Two lines and their meeting point |
| Mathematics | 76 | Fig. 6.4 | Bulb, cardboard and shadow |
| Mathematics | 133 | Fig. 9.1 | The minar and the angle of elevation |
| Mathematics | 148 | Fig. 10.6 | Tangents from a point |
| Mathematics | 155 | Fig. 11.3, 11.4 | Sector and segment |

## The numbers in the brochure

Every number is in `src/facts.mjs`, with the file or the address it comes from and the date it was measured. The screenshots come from the live site: `node booth/src/shots.mjs` takes them again (sound muted; they are kept out of git because some show pages of books).

## Before you print

1. Print ONE copy of the demo book and of the brochure on an office printer. Open the scanner on a phone and try at least five pages of each under a lamp. Nobody has tested the real paper under a real phone camera yet.
2. Ask the organiser how big the round table is, whether it has a cloth, and whether we may clip a banner to its edge and stand a small easel on it.
