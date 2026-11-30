# How to write a page of the demo book

The demo book is a printed textbook that we draw ourselves. A judge points a phone at a page. The app knows the page and plays a lesson that we wrote by hand for it. The lesson is drawn on top of the printed drawing, in the camera view. The judge must say "wow" in the first five seconds.

You write one file per page: `booth/src/book/pages/NN-<id>.mjs`. It holds two things that share one set of coordinates: the printed page (SVG) and the lesson (a LivingScene, as a plain object).

Read `booth/src/book/pages/01-solar-system.mjs` first. It is the model to follow. Then read `booth/src/book/frame.mjs`.

## The bar

The AI makes lessons with about 8 parts. Ours have 35 to 75 parts, and at least 20 of them move. That gap is the whole point.

1. The printed drawing itself comes alive. A printed thing is cut out of the page and moves (the planets do this), or a drawn part sits exactly on a printed line and moves along it. A box of notes beside a still picture is a failure.
2. Something moves in the first second, and something moves at every moment after that.
3. Each step changes the picture in a way that a person sees from one metre away.
4. The motion shows the idea. It is not decoration. If the page is about a pendulum, the bob swings with the right period.
5. One or two sliders let the reader change a number and see the result at once.
6. It is correct. A physics or maths teacher finds no mistake.

## The page (print)

Units: the page is 1000 wide and 1414 high. `frame(head, figure)` draws the shared parts:

- Header band from y 0 to 124 (subject, chapter, page number).
- Title, baseline at y 196. Keep it short: it must fit in 860 units at 50 px.
- Intro text from y 218, 860 wide, about 33 units per line. Write 2 to 4 lines, so it ends near y 350.
- Your figure: any SVG, placed by you. Use about y 360 to y 1150. Stay inside x 70 to 930.
- Caption at `captionY`, think box at `thinkY` (height `thinkH`, default 96). The footer line is at y 1340: nothing of yours goes below y 1320.

`head.subject` is one of `maths`, `physics`, `chemistry`, `colour`, `literature`, `life`. Use `SUBJECTS[subject].ink` and `.wash` for accents.

Rules for the print:

- It looks like a good, real textbook page: clean vector drawing, flat colours, thin dark outlines, labels in Noto Sans (`tag()`), text in Noto Serif (`para()`, `text()`). No handwriting fonts, no emoji, no QR code, no brand names, no "NCERT".
- The drawing is large: at least half of the page height.
- The camera follows the page by its details. Give the drawing many distinct parts and labels. Avoid large empty areas.
- The words are simple English, short sentences, and true. Every number that the lesson says or shows is printed on the page, or follows from printed numbers by a formula that is printed too. The lesson is checked against the page by a model.
- Labels of things that will move are not printed next to them (the label would stay behind). Print them in a key or a table instead, and let a lesson label travel with the thing.
- A printed thing that will be cut out needs clear paper round it: draw a white circle or gap under it so no line touches it (see the planets).
- Title wording matters: the app offers a 3D model "on my desk" when the page title contains a model's match words. The model list is in `apps/web/public/models/index.json`, and each model's match words are in `apps/web/src/desk/models/<id>.meta.ts`. Your task names the model to match. Make sure the title or the intro contains one of its match phrases, whole.

## The lesson (scene)

The types are in `packages/scene/src/schema.ts`. Expressions are in `packages/scene/src/expr.ts`. How a frame is worked out is in `packages/scene/src/runtime.ts`. How each part is drawn is in `apps/web/src/render/SceneRenderer.ts`. Read the first two in full.

Facts that are easy to get wrong:

- Do not write `v` or `page`. The tool adds them.
- **Time.** The name `t` in an expression is the seconds since the lesson began. It never stops. Do not declare a variable with role `time`. For a loop use `mod(t, 4)/4`. For something that happens once after a step begins, give the part `hidden: true`, show it in the step, and give it an `anim` (an `anim` starts again each time its part is shown).
- **Numbers or expressions.** `x, y, w, h, opacity, scale, visible, rate, speed` and every point of `points` can be an expression string over `t`, your `vars` and your `derived`. Colours cannot. To change a colour, stack parts and switch them with `visible` or `opacity` expressions.
- **Never use `rot`** on a shape or a path: it turns the part round the top left corner of the page. Turn things by writing their points with `cos` and `sin`.
- **Shapes.** `rect`, `circle`, `ellipse`: `x, y` is the top left of the box, `w` is the width (the diameter of a circle). `line`, `arrow`, `polygon` use `points` (at most 64). `square` builds a square on `points[0]` to `points[1]`, on the side away from `away`. Lines are at least 3.5 thick and are drawn twice, like a pencil sketch. `fill` can be `rgba(...)`. `glow: true` blurs the part: good for light, heat and halos.
- **Labels** are handwriting on a paper card. `x, y` is the centre. `bg` is the card colour. `text` can show a value: `{years:0.1}` prints the variable or derived value `years` with one decimal, `{n:0}` with none. Sizes 20 to 30 read well.
- **Cut-outs.** An asset `{ id, type: 'crop', box: [x0, y0, x1, y1], tight: true }` copies that box of the printed page and removes the paper round the drawing. A `sprite` with that asset shows it: `x, y` is the top left, `w, h` the box. When the sprite moves away, the app covers the printed original with a patch of paper, so the reader sees one thing that moves. Never write `feather: 0` (it turns the keying off). A sprite with no `anim` bobs a little by itself; give it any `anim` to stop that.
- **Particles**: presets `sparkle, rain, snow, bubbles, smoke, confetti, fire, leaves, stars, dust, electrons`. Give a `region` box, or a `path` of points for a flow (current in a wire, blood in a vessel, light along a ray). `region` and `path` are plain numbers. `rate` and `speed` can be expressions.
- **Paths** (`type: 'path'`, at most 200 points) draw themselves when they are shown. **Plots** draw `fn` over `xdomain` inside the box `x, y, w, h`.
- **Steps.** 5 or 6 steps. Each has `id`, `title`, `narration`, and may `set` variables, `show` and `hide` parts. The narration is spoken aloud by a recorded voice, and the step lasts as long as the voice. 1 to 3 short sentences, at most 230 characters, simple English, no symbols that a voice cannot read. Then the next step begins. After the last step the lesson starts again from step 1, so step 1 must `hide` and `set` whatever the later steps changed.
- **Sliders**: `interactions: [{ type: 'slider', var: 'id', label: '...' }]`. The last step invites the reader to drag it.
- **Depth.** Labels, sprites and small solid circles float a little above the page with a soft shadow. Lines, paths, particles and see-through shapes stay flat on the paper.
- At most 80 parts, 12 variables, 24 derived values.
- `layer: 'under'` puts a part below the cut-outs. `z` orders parts.

Write the page and the scene from the same numbers: keep the geometry in constants at the top of the file and use them in both, as the solar system page does. Then the lesson cannot drift off the print.

## Your loop

Run these from the repository root. A preview server already runs on port 8092. Do not start or stop servers. Do not open the lesson in a visible browser. Nothing may play sound on this machine: the tool's browser is muted, and you must not run any other player.

```bash
node booth/src/book/tool.mjs page <id>      # booth/book/pages/<id>.jpg : look at the print alone
node booth/src/book/tool.mjs check <id>     # lists every mistake in the scene
node booth/src/book/tool.mjs preview <id>   # booth/book/preview/<id>.jpg : two pictures of every step
```

Open the JPG files with the Read tool and look at them hard. For each page, do at least three rounds of preview, look, fix. In each round ask:

- Does the print look like a page of a real, good textbook? Is any text cut off, overlapping, or outside the margins?
- Is every moving part exactly on its printed place? A part that is 10 units off looks broken.
- Do notes cover the drawing or each other? Do they leave the page?
- Does each step look different from the one before? Is the idea clear with no sound?
- Is it beautiful? Would you stop walking to look at it?

The preview shows each step for 6 seconds with no voice. The pictures are taken 2.2 and 5.2 seconds into each step.

## Do not

- Do not edit `tool.mjs`, `frame.mjs`, another page's file, or anything outside `booth/src/book/pages/`. If the frame or the tool blocks you, say so in your report and work around it.
- Do not call any AI service, and do not run `handmade.mts make`.
- Do not commit.

## Your report

For each page: the file, the idea of the animation in two sentences, the counts that `check` prints, what you are not happy with, and anything in the app's renderer that surprised you.
