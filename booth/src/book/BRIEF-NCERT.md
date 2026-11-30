# How to write a lesson for a page of a real book

Read `booth/src/book/BRIEF.md` first. Everything it says about the lesson (the scene), the renderer's rules, the bar, the steps, the commands and what not to do applies here too. This note covers only what is different.

Here you do not draw the page. The page is a scan of a real school book that is in the app's library. The owner carries the real printed book to a competition. A judge points a phone at the real page, the app recognises it, and your lesson plays on top of the printed figure. The lesson must sit exactly on the print.

## The file

One file per page: `booth/src/book/ncert/<pageId>.mjs`, where `<pageId>` is the library's id of the page, such as `jesc1-11-005`.

```js
export const id = 'jesc1-11-005';
export const image = 'data/library/books/jesc1/ch11/p005.jpg';   // the scan, from the repository root
export const where = { book: 'Science, class 10', printedPage: 175, figure: 'Figure 11.2', what: "the circuit for studying Ohm's law" };
export const scene = { ... };   // the lesson; no `v`, no `page`
```

The page is 1000 units wide. Its height depends on the scan; the tool prints it (about 1290 to 1370).

## Reading coordinates off the page

```bash
node booth/src/book/tool.mjs grid <pageId>                         # the whole page with a grid: lines every 50, numbers every 100
node booth/src/book/tool.mjs grid <pageId> --box 500,560,920,860   # that part, enlarged: lines every 10, numbers every 50
```

The pictures land in `booth/book/pages/`. Open them with the Read tool. Use the enlarged grid for every figure you animate, and read each point you need to within 2 or 3 units: the ends of each wire, the centre of each circle, the tip of each arrow. Put these numbers in constants at the top of your file with a comment that says what each one is. Do not guess a coordinate from the whole-page picture.

Also read the page's text: `data/library/books/<book>/chNN/pNNN.txt`. Every number and fact that your lesson says or shows must be on this page (or follow from what is on it). Use the page's own words for the things it names.

## What is different about a real page

- **The print cannot change.** Everything on the page stays where it is. You only add.
- **Stay on the figure.** Moving parts go on the printed figure. Notes go on the empty parts of the figure's own area, or in a margin, never on the page's body text. A reader must still be able to read the paragraph beside the figure.
- **Cut-outs work on scans.** A printed thing with clear paper round it (a bulb, an arrow, a bob, a ray's arrowhead, a label) can be cut out with a `crop` asset and moved; the app covers its printed place with a paper patch. Many figures sit on a tinted box (pale blue, pale green): the patch takes the tint of the box, so it still works. A thing that is joined to other lines cannot be cut out cleanly; draw a shape on top of it and move that instead.
- **The scan has a faint diagonal watermark** ("not to be republished"). It is not on the real paper. Do not build anything on it, and avoid cut-out boxes that are mostly watermark.
- **Many pages have several figures.** Pick the one or two that carry the idea and make them alive. If you animate two figures, a step should make clear which one the voice is talking about (a soft highlight box helps).
- **Sizes are small.** A printed figure is often only 300 to 400 units wide. Use thinner strokes (4 to 6), smaller notes (size 18 to 24) and smaller glows than on our own pages. Check in the preview that a note does not hide the figure.
- **The title** of the scene is the heading or the figure's subject in the page's own words. A 3D model is offered automatically when the page's words match one; you do not need to arrange it.

## The loop

The same as in the brief, with the page id:

```bash
node booth/src/book/tool.mjs check <pageId>
node booth/src/book/tool.mjs preview <pageId>     # booth/book/preview/<pageId>.jpg
```

Look hardest at registration: in the preview, is each moving part exactly on its printed line? A flow of charge that runs 6 units beside the printed wire looks broken on a real page. If it is off, go back to the enlarged grid and read the points again.

## Your report

For each page: the file, the printed page number and figure, the idea of the animation in two sentences, what `check` prints, how well the parts sit on the print, and what you are not happy with.
