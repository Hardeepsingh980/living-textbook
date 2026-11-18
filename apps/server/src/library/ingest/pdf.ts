// Thin wrappers over poppler (pdfinfo, pdftoppm, pdftotext). The PDFs are untrusted data: they are only ever passed
// as arguments to these three programs, never executed and never opened by anything that runs code from them.
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { promisify } from 'node:util';

const execFileP = promisify(execFile);
const run = (cmd: string, args: string[], timeoutMs = 120_000) => execFileP(cmd, args, { timeout: timeoutMs, maxBuffer: 256 * 1024 * 1024 });

export type PageBox = { n: number; rot: number; media: [number, number, number, number]; crop: [number, number, number, number] };
export type PdfInfo = { pages: number; encrypted: boolean; boxes: PageBox[] };

/** Page count and the media and crop box of every page (points, origin bottom left as in the PDF). */
export async function pdfInfo(file: string): Promise<PdfInfo> {
  const head = (await run('pdfinfo', [file])).stdout;
  const pages = Number(/^Pages:\s+(\d+)/m.exec(head)?.[1] ?? 0);
  if (!pages) throw new Error(`pdfinfo: no pages in ${path.basename(file)}`);
  const encrypted = /^Encrypted:\s+yes/m.test(head);
  const out = (await run('pdfinfo', ['-box', '-f', '1', '-l', String(pages), file])).stdout;
  const boxes: PageBox[] = [];
  const num4 = (s: string) => s.trim().split(/\s+/).map(Number) as [number, number, number, number];
  for (let n = 1; n <= pages; n++) {
    const media = new RegExp(`^Page\\s+${n}\\s+MediaBox:\\s+(.+)$`, 'm').exec(out)?.[1];
    const crop = new RegExp(`^Page\\s+${n}\\s+CropBox:\\s+(.+)$`, 'm').exec(out)?.[1];
    const rot = Number(new RegExp(`^Page\\s+${n}\\s+rot:\\s+(\\d+)`, 'm').exec(out)?.[1] ?? 0);
    if (!media) throw new Error(`pdfinfo: no MediaBox for page ${n} of ${path.basename(file)}`);
    boxes.push({ n, rot, media: num4(media), crop: num4(crop ?? media) });
  }
  return { pages, encrypted, boxes };
}

export type RawImage = { data: Buffer; width: number; height: number };

/** Reads the PPM (P6) files that pdftoppm writes: a short text header, then plain RGB bytes. */
export function readPpm(file: string): RawImage {
  const b = fs.readFileSync(file);
  let pos = 0;
  const isSpace = (c: number | undefined) => c === 10 || c === 32 || c === 13 || c === 9;
  const token = (): string => {
    while (isSpace(b[pos])) pos++;
    if (b[pos] === 35) { while (pos < b.length && b[pos] !== 10) pos++; return token(); } // a comment line
    const start = pos;
    while (pos < b.length && !isSpace(b[pos])) pos++;
    return b.toString('latin1', start, pos);
  };
  const magic = token(), width = Number(token()), height = Number(token()), max = Number(token());
  pos++; // one whitespace byte ends the header
  if (magic !== 'P6' || max !== 255 || !(width > 0) || !(height > 0)) throw new Error(`not a PPM picture: ${path.basename(file)}`);
  const data = b.subarray(pos, pos + width * height * 3);
  if (data.length !== width * height * 3) throw new Error(`short PPM picture: ${path.basename(file)}`);
  return { data, width, height };
}

/** Draws pages first..last at `width` pixels wide (the visible page: the crop box) into outDir as PPM files.
 *  Returns the file of each page. */
export async function renderPages(file: string, first: number, last: number, width: number, outDir: string): Promise<Map<number, string>> {
  await fs.promises.mkdir(outDir, { recursive: true });
  const root = path.join(outDir, 'pg');
  await run('pdftoppm', ['-cropbox', '-scale-to-x', String(width), '-scale-to-y', '-1', '-f', String(first), '-l', String(last), file, root], 60_000 + 30_000 * (last - first + 1));
  const out = new Map<number, string>();
  for (const name of await fs.promises.readdir(outDir)) {
    const m = /^pg-(\d+)\.ppm$/.exec(name);
    if (m) out.set(Number(m[1]), path.join(outDir, name));
  }
  for (let n = first; n <= last; n++) if (!out.has(n)) throw new Error(`pdftoppm made no picture for page ${n} of ${path.basename(file)}`);
  return out;
}

/** Pages first..last of a PDF as a PDF of their own (a chapter of a book that is one file). pdfseparate writes one
 *  file per page into tmpDir, pdfunite joins them. Nothing in the PDF is run. */
export async function extractPages(file: string, first: number, last: number, out: string, tmpDir: string): Promise<void> {
  await fs.promises.rm(tmpDir, { recursive: true, force: true });
  await fs.promises.mkdir(tmpDir, { recursive: true });
  await run('pdfseparate', ['-f', String(first), '-l', String(last), file, path.join(tmpDir, 'p-%d.pdf')], 60_000 + 2_000 * (last - first + 1));
  const parts = Array.from({ length: last - first + 1 }, (_, i) => path.join(tmpDir, `p-${first + i}.pdf`));
  for (const p of parts) if (!fs.existsSync(p)) throw new Error(`pdfseparate made no page ${path.basename(p)}`);
  await fs.promises.mkdir(path.dirname(out), { recursive: true });
  if (parts.length === 1) await fs.promises.copyFile(parts[0]!, out);
  else await run('pdfunite', [...parts, out], 60_000 + 1_000 * parts.length);
  await fs.promises.rm(tmpDir, { recursive: true, force: true });
}

/** The text of every page, in reading order, limited to the visible page (the crop box). Printer's notes outside the
 *  crop box (file name, date stamps) are left out this way. One string per page. */
export async function pageTexts(file: string, info: PdfInfo): Promise<string[]> {
  const texts: string[] = new Array(info.pages).fill('');
  // pages that share the same boxes are read in one go
  let i = 0;
  while (i < info.boxes.length) {
    let j = i;
    const key = (b: PageBox) => `${b.rot}|${b.media.join(',')}|${b.crop.join(',')}`;
    while (j + 1 < info.boxes.length && key(info.boxes[j + 1]!) === key(info.boxes[i]!)) j++;
    const b = info.boxes[i]!;
    const args = ['-enc', 'UTF-8', '-f', String(b.n), '-l', String(info.boxes[j]!.n)];
    if (b.rot === 0) {
      // pdftotext measures the window from the top left of the media box, in points
      const x = Math.floor(b.crop[0] - b.media[0]), y = Math.floor(b.media[3] - b.crop[3]);
      const w = Math.ceil(b.crop[2] - b.crop[0]) + 1, h = Math.ceil(b.crop[3] - b.crop[1]) + 1;
      args.push('-x', String(Math.max(0, x)), '-y', String(Math.max(0, y)), '-W', String(w), '-H', String(h));
    }
    const { stdout } = await run('pdftotext', [...args, file, '-']);
    const parts = stdout.split('\f');
    for (let k = i; k <= j; k++) texts[k] = parts[k - i] ?? '';
    i = j + 1;
  }
  return texts;
}
