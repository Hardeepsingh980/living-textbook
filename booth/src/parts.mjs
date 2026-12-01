// Small drawn parts that every sheet shares. Each is plain SVG, so it stays sharp at any print size.
import fs from 'node:fs';
import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname);
export const asset = (name) => path.join(here, 'assets', name);
export const qr = (name) => fs.readFileSync(asset(`qr-${name}.svg`), 'utf8');

export const fonts = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Kalam:wght@400;700&family=Patrick+Hand&family=Noto+Serif:ital,wght@0,400;0,700;1,400&display=block" />`;

/** the paper's dot grid, as a vector pattern */
export const dots = (step = 26, r = 1.15) => `<svg class="dots" aria-hidden="true"><defs><pattern id="dotp" width="${step}mm" height="${step}mm" patternUnits="userSpaceOnUse"><circle cx="${step / 2}mm" cy="${step / 2}mm" r="${r}mm" fill="#e5e0d8"/></pattern></defs><rect width="100%" height="100%" fill="url(#dotp)"/></svg>`;

/** the site's mark: a small yellow book with a hard shadow */
export const mark = `<svg viewBox="-12 -15 28 32" aria-hidden="true"><g transform="rotate(-4)"><path d="M-4 -10H3A8 8 0 0 1 11 -2V6A8 8 0 0 1 3 14H-4A3 3 0 0 1 -7 11V-7A3 3 0 0 1 -4 -10Z" fill="#2d2d2d"/><path d="M-6 -12H1A8 8 0 0 1 9 -4V4A8 8 0 0 1 1 12H-6A3 3 0 0 1 -9 9V-9A3 3 0 0 1 -6 -12Z" fill="#2d2d2d"/><path d="M-6 -9.5H1A5.5 5.5 0 0 1 6.5 -4V4A5.5 5.5 0 0 1 1 9.5H-6A0.5 0.5 0 0 1 -6.5 9V-9A0.5 0.5 0 0 1 -6 -9.5Z" fill="#fff9c4"/></g></svg>`;
export const wordmark = `<span class="wordmark">${mark}<span>Living Textbook</span></span>`;

/** a red marker line under a word, drawn twice like a real underline */
export const underline = `<svg viewBox="0 0 400 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 10 C 70 3, 150 16, 230 8 S 350 5, 396 11" fill="none" stroke="#ff4d4d" stroke-width="7" stroke-linecap="round"/><path d="M30 19 C 110 13, 220 22, 372 16" fill="none" stroke="#ff4d4d" stroke-width="5" stroke-linecap="round"/></svg>`;

/** a tick made with the red marker */
export const tick = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 22 C 9 25, 13 30, 16 35 C 21 22, 28 11, 37 4" fill="none" stroke="#ff4d4d" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

/** a number in a hand-drawn red ring */
export const ring = (n) => `<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M31 5 C 47 4, 56 17, 55 31 C 54 46, 43 56, 29 55 C 14 54, 4 43, 5 28 C 6 14, 17 5, 35 7" fill="#fff" stroke="#ff4d4d" stroke-width="4.5" stroke-linecap="round"/><text x="30" y="42" text-anchor="middle" font-family="Kalam" font-weight="700" font-size="34" fill="#2d2d2d">${n}</text></svg>`;

/** the tutor's spark: a four-point star */
export const spark = (fill = '#ff4d4d') => `<path d="M0 -14 C 2 -5, 5 -2, 14 0 C 5 2, 2 5, 0 14 C -2 5, -5 2, -14 0 C -5 -2, -2 -5, 0 -14Z" fill="${fill}"/>`;

/** A textbook's own drawing of a volcano: thin printed lines, flat. Drawn in a 300 x 220 box. */
export const flatVolcano = `
<g fill="none" stroke="#1d1d1d" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">
  <path d="M10 170 H290" />
  <path d="M10 196 H290" stroke-dasharray="5 4" stroke-width="1"/>
  <path d="M52 170 L136 52 L148 58 L160 52 L246 170 Z" fill="#f1ede4"/>
  <path d="M76 170 L138 84 L158 84 L222 170" /><path d="M100 170 L141 114 L155 114 L198 170" />
  <path d="M143 56 L143 190 M153 56 L153 190" fill="#fff"/>
  <ellipse cx="148" cy="200" rx="46" ry="13" fill="#e3ded3"/>
  <path d="M146 44 C 138 38, 140 28, 149 28 C 147 19, 158 14, 164 21 C 173 17, 180 27, 173 33 C 178 41, 166 47, 160 42 C 156 47, 148 48, 146 44Z" fill="#fff"/>
  <path d="M170 12 C 166 6, 173 0, 179 4 C 186 1, 191 9, 186 13 C 188 19, 179 22, 176 17 C 172 19, 168 16, 170 12Z" fill="#fff"/>
  <path d="M136 52 C 110 82, 86 118, 44 150 C 36 156, 30 160, 22 162" stroke-width="3"/>
  <g stroke-width="1"><path d="M96 40 L138 56"/><path d="M214 70 L176 30"/><path d="M228 118 L152 126"/><path d="M60 100 L84 112"/><path d="M236 206 L190 202"/></g>
</g>
<g font-family="Noto Serif" font-size="11" font-style="italic" fill="#1d1d1d">
  <text x="94" y="38" text-anchor="end">Crater</text><text x="216" y="74">Ash and gas</text><text x="230" y="122">Vent</text>
  <text x="58" y="98" text-anchor="end">Lava</text><text x="238" y="210">Magma</text>
</g>`;

/** the flag of India, 3:2, drawn as vectors: saffron, white and green bands, the Ashoka Chakra (24 spokes) in navy */
export const flagIN = (() => {
  const cx = 450, cy = 300, r = 75, spokes = [], dots = [];
  for (let i = 0; i < 24; i++) {
    const a = (i * 15 * Math.PI) / 180, b = ((i * 15 + 7.5) * Math.PI) / 180;
    spokes.push(`<path d="M${cx} ${cy} L${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}"/>`);
    dots.push(`<circle cx="${(cx + (r - 3) * Math.cos(b)).toFixed(1)}" cy="${(cy + (r - 3) * Math.sin(b)).toFixed(1)}" r="3.2"/>`);
  }
  return `<svg class="flag" viewBox="0 0 900 600" aria-label="Flag of India" role="img"><rect width="900" height="200" fill="#FF9933"/><rect y="200" width="900" height="200" fill="#FFFFFF"/><rect y="400" width="900" height="200" fill="#138808"/><g stroke="#000080" stroke-width="3.2" fill="none"><circle cx="${cx}" cy="${cy}" r="${r}" stroke-width="7"/>${spokes.join('')}</g><g fill="#000080">${dots.join('')}<circle cx="${cx}" cy="${cy}" r="13"/></g><rect x="1.5" y="1.5" width="897" height="597" fill="none" stroke="#2d2d2d" stroke-width="3"/></svg>`;
})();
export const cupLogo = `<img class="cup-logo" src="file://${asset('ai-builder-cup.png')}" alt="AI Builder Cup">`;
