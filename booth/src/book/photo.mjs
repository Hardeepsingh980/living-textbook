// A stand-in for a phone photo of a printed page: the page lies on a desk, a little turned, seen at an angle, in
// warm uneven light and slightly soft. Used to test that the app recognises the page.
//   node booth/src/book/photo.mjs <page.jpg> <out.jpg> [turn degrees]
import { createRequire } from 'node:module';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
const require = createRequire(path.resolve(here, '../../../apps/server/package.json'));
const sharp = require('sharp');
const [src, out, turn = '4'] = process.argv.slice(2);
const page = await sharp(src).resize({ width: 900 }).modulate({ brightness: 0.93, saturation: 0.9 }).tint({ r: 255, g: 247, b: 232 }).toBuffer();
const turned = await sharp(page).rotate(Number(turn), { background: '#8a6a4a' }).affine([[1, 0.035], [0.02, 0.97]], { background: '#8a6a4a' }).toBuffer();
const meta = await sharp(turned).metadata();
const W = meta.width + 240, H = meta.height + 300;
const light = Buffer.from(`<svg width="${W}" height="${H}"><defs><radialGradient id="g" cx="0.3" cy="0.25" r="0.9"><stop offset="0" stop-color="#fff" stop-opacity="0.10"/><stop offset="1" stop-color="#000" stop-opacity="0.22"/></radialGradient></defs><rect width="100%" height="100%" fill="url(#g)"/></svg>`);
await sharp({ create: { width: W, height: H, channels: 3, background: '#8a6a4a' } }).composite([{ input: turned, left: 120, top: 140 }, { input: light, left: 0, top: 0 }]).blur(0.7).jpeg({ quality: 78 }).toFile(out);
console.log(out);
