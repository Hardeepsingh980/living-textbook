# Desk kit for the AI Builder Cup finale

Print files are in `print/`. The sources are in `src/`. No file plays sound, and no file carries an email address.

## What to give the print shop

| Piece | File | Size | How to print |
| --- | --- | --- | --- |
| Standee | `standee-914x1829mm.pdf` | 3 ft x 6 ft (914 x 1829 mm) | Roll-up standee, matte media. The bottom 15 cm has no text, so the base can hide it. |
| Flex | `flex-1829x914mm.pdf` | 6 ft x 3 ft (1829 x 914 mm) | Flex banner with eyelets. Any 2:1 size prints from the same file, for example 4 ft x 2 ft. |
| Demo book | `demo-book-A4.pdf` | A4, 23 pages | ONE SIDE only, 130 to 170 gsm matte paper, wire binding on the left so the book lies flat. Matte matters: a glossy page shines under a lamp and the camera loses it. |
| Brochure | `brochure-A4-booklet-print.pdf` | 2 sheets of A4 | Both sides, flip on the SHORT edge, 130 to 170 gsm matte paper. Fold the two sheets together and staple in the fold. It becomes an A5 booklet of 8 pages. |
| Brochure, page by page | `brochure-A5-8-pages.pdf` | A5, 8 pages | The same booklet in reading order, for a shop that makes booklets itself, or to read on a screen. |
| Table card | `table-card-A4-fold-in-half.pdf` | A4, one side | 250 to 300 gsm card, folded in half. It stands like a tent. |

Each PDF keeps its text as text, with the fonts inside. The colors are RGB. Ask the shop for one proof of the red and the yellow before the full print. Print the book and the brochure at 100 % size ("actual size"), not "fit to page".

`desk-plan-A3.pdf` is the plan of the desk with the packing list. `desk-mock.jpg` is a picture from Gemini's image model of the dressed desk. It is a sketch, so its small text is wrong in places.

## The demo book and the brochure are alive

The 20 pages of the demo book are in the live library as the book "The demo book". Each page has a lesson that we wrote by hand, stored on the live site. A phone that scans a page gets that lesson at once. The brochure carries four of those pages at half size (solar system, volcano, Pythagoras, mixing light): they open the same lessons.

- The pages and their lessons: `src/book/pages/NN-<id>.mjs`. The rules for writing one: `src/book/BRIEF.md`.
- To look at a lesson while you change it: `node booth/src/book/tool.mjs preview <id>` (needs the `book-preview` server from `.claude/launch.json`).
- To put a changed page live again: `node booth/src/book/go-live.mjs book`, then `node booth/src/book/go-live.mjs lessons <id>`, then `node booth/src/book/go-live.mjs check <id>`.
- To build the print files again: `node booth/src/book/make-book.mjs pdf` and `node booth/src/build.mjs` (add `standee`, `flex`, `brochure` or `desk` to build one piece).

If you change the PRINT of a page after the book is printed, the paper and the stored page no longer match. Change only the lesson then.

## Before you print

1. Print ONE copy of the demo book and of the brochure on an office printer. Open the scanner on a phone and try at least five pages of each under a lamp. Nobody has tested the real paper under a real phone camera yet.
2. Ask the organiser for the real sizes of the standee space and the banner space. The flex size is a guess.
3. Add the names of the team to the back of the brochure (`src/brochure.mjs`, page 8), if you want them there.
