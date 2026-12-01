// Tight crops of the screenshots for the flyer's six cards, so each picture shows one striking thing at a size that can
// be read, not a whole screen shrunk down. Box: [left, top, width, height] in the source picture's pixels.
// Writes booth/book/shots/print/tile-<name>.jpg (kept out of git like the screenshots).
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../apps/server/package.json'));
const sharp = require('sharp');
const shots = path.resolve(here, '../book/shots');

export const TILES = {
  // real class 10 pages, alive: the prism's rainbow, and the parabola with its zeroes ringed
  'real-prism': ['print/lesson-jesc1-10-007-34.jpg', [610, 110, 560, 360]],
  'real-parabola': ['print/lesson-jemh1-02-004-30.jpg', [540, 558, 584, 486]],
  // the 3D library room, class 8 in the middle
  library: ['library-3d-wide.jpg', [0, 330, 2880, 1200]],
  // a search typed in Hindi finds "Refraction of light"
  search: ['search-hindi.jpg', [350, 170, 1980, 830]],
  // two 3D models
  'model-heart': ['figure-3d-heart.jpg', [430, 720, 840, 700]],
  'model-dna': ['figure-3d-dna-phone.jpg', [100, 960, 600, 500]],
  // the shelf of story pages that become films
  stories: ['home-stories.jpg', [300, 790, 2280, 950]],
  // the same lesson for three learners: as made, colour blind, low vision
  'mode-default': ['lesson-default.jpg', [630, 440, 470, 560]],
  'mode-colour': ['lesson-colour.jpg', [630, 440, 470, 560]],
  'mode-low-vision': ['lesson-low-vision.jpg', [630, 440, 470, 560]],
};

export const tile = (name) => `file://${path.join(shots, 'print', `tile-${name}.jpg`)}`;

export async function makeTiles() {
  for (const [name, [src, [left, top, width, height]]] of Object.entries(TILES)) {
    const file = path.join(shots, src);
    if (!fs.existsSync(file)) throw new Error(`missing screenshot ${src}: run node booth/src/shots.mjs`);
    const meta = await sharp(file).metadata();
    const box = { left, top, width: Math.min(width, meta.width - left), height: Math.min(height, meta.height - top) };
    await sharp(file).extract(box).resize({ width: 1400, withoutEnlargement: true }).jpeg({ quality: 90 }).toFile(path.join(shots, 'print', `tile-${name}.jpg`));
  }
}
