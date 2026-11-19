// Loading pictures for textures: a few at a time, the most wanted first, made small while they are decoded (a cover
// that is 1,400 pixels wide is never held at that size), and remembered so nothing is fetched twice.
// No three.js in this file.

export type Picture = (ImageBitmap | HTMLImageElement) & { width: number; height: number };
type Job = { url: string; maxW: number; priority: number; resolve: (p: Picture) => void; reject: (e: unknown) => void; gone?: boolean };

export class PictureLoader {
  private queue: Job[] = [];
  private running = 0;
  private done = new Map<string, Promise<Picture>>();
  constructor(private atOnce = 4) {}

  /** A picture at most `maxW` pixels wide. Lower `priority` numbers load first. A failure is not remembered. */
  load(url: string, maxW: number, priority = 0): Promise<Picture> {
    const key = `${maxW}|${url}`;
    let p = this.done.get(key);
    if (!p) {
      p = new Promise<Picture>((resolve, reject) => { this.queue.push({ url, maxW, priority, resolve, reject }); this.pump(); });
      this.done.set(key, p);
      p.catch(() => this.done.delete(key));
    }
    return p;
  }
  /** Pictures still waiting that match `drop` are given up (the reader moved on). */
  forget(drop: (url: string) => boolean) {
    this.queue = this.queue.filter((j) => { if (!drop(j.url)) return true; j.gone = true; j.reject(new Error('not needed any more')); return false; });
  }
  /** Let go of what was loaded (bitmaps hold memory until they are closed). */
  dispose() {
    for (const p of this.done.values()) void p.then((pic) => { if ('close' in pic) pic.close(); }, () => {});
    this.done.clear(); this.queue = [];
  }

  private pump() {
    while (this.running < this.atOnce && this.queue.length) {
      this.queue.sort((a, b) => a.priority - b.priority);
      const job = this.queue.shift()!;
      this.running++;
      fetchPicture(job.url, job.maxW).then(job.resolve, job.reject).finally(() => { this.running--; this.pump(); });
    }
  }
}

async function fetchPicture(url: string, maxW: number): Promise<Picture> {
  if (typeof createImageBitmap === 'function') {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`picture ${res.status}`);
      const blob = await res.blob();
      // made small when it is larger than wanted, never larger than it is (an enlarged picture is only a blurred one)
      const full = await createImageBitmap(blob);
      if (full.width <= maxW) return full;
      try { const small = await createImageBitmap(full, { resizeWidth: maxW, resizeHeight: Math.round((full.height * maxW) / full.width), resizeQuality: 'high' }); full.close(); return small; } catch { return full; }
    } catch { /* an old browser, or a picture it cannot read this way: the <img> way below */ }
  }
  const img = new Image();
  img.decoding = 'async'; img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve, reject) => { img.onload = () => resolve(); img.onerror = () => reject(new Error('picture did not load')); img.src = url; });
  return img;
}

/** The main colour of a picture, with a dark and a light of the same hue: for a spine when the server sent no
 *  colours. Looks at a tiny copy; paper-white and near-grey pixels do not vote. */
export function colorsOf(pic: CanvasImageSource): { main: string; dark: string; light: string } | null {
  try {
    const c = document.createElement('canvas'); c.width = 24; c.height = 32;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(pic, 0, 0, 24, 32);
    const d = ctx.getImageData(0, 0, 24, 32).data;
    const bins = new Map<number, { n: number; r: number; g: number; b: number }>();
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i]!, g = d[i + 1]!, b = d[i + 2]!, max = Math.max(r, g, b), min = Math.min(r, g, b);
      if (max - min < 36 || max < 40) continue; // grey, white or black
      const hue = hueOf(r, g, b), key = Math.round(hue / 30) % 12;
      const bin = bins.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
      const weight = (max - min) / 255; // the more colourful a pixel, the more it counts
      bin.n += weight; bin.r += r * weight; bin.g += g * weight; bin.b += b * weight;
      bins.set(key, bin);
    }
    const best = [...bins.values()].sort((a, b) => b.n - a.n)[0];
    if (!best || best.n < 4) return null;
    const r = best.r / best.n, g = best.g / best.n, b = best.b / best.n;
    const hex = (x: number, y: number, z: number) => `#${[x, y, z].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
    return { main: hex(r, g, b), dark: hex(r * 0.42, g * 0.42, b * 0.42), light: hex(255 - (255 - r) * 0.14, 255 - (255 - g) * 0.14, 255 - (255 - b) * 0.14) };
  } catch { return null; }
}
function hueOf(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min || 1;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}
