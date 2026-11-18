// The book library's API. Everything here is public and read-only except making a lesson for a page.
//
//   GET  /api/lib/files/<path>              a file of the library (page image, thumbnail, figure crop)   [done]
//   GET  /api/books                         LibCatalog: every book on the shelves, with chapter titles
//   GET  /api/books/:bookId                 LibBook
//   GET  /api/books/:bookId/chapters/:n     LibChapter: the chapter's pages and figures
//   GET  /api/books/pages/:pageId           LibPage (with its figures)
//   POST /api/books/pages/:pageId/lesson    the shared lesson for this page: the one that exists, or it is made now
//
// Types are in packages/scene/src/library.ts; the file layout is in files.ts.
import type { Hono } from 'hono';
import { libFiles, mimeOf, safeRel } from './files.js';

export function mountLibrary(app: Hono) {
  // Only what a reader may see: books/ and nothing else (no raw downloads, no work files, no index).
  app.get('/api/lib/files/*', async (c) => {
    const rel = safeRel(decodeURIComponent(c.req.path.slice('/api/lib/files/'.length)));
    if (!rel || !rel.startsWith('books/') || !/\.(jpg|jpeg|png|webp)$/i.test(rel)) return c.text('not found', 404);
    const bytes = await libFiles.read(rel);
    if (!bytes) return c.text('not found', 404);
    return c.body(new Uint8Array(bytes), 200, { 'Content-Type': mimeOf(rel), 'Content-Length': String(bytes.length), 'Cache-Control': 'public, max-age=31536000, immutable' });
  });

  // The routes below are placeholders until the library work lands.
  const soon = (c: any) => c.json({ error: 'The library is being built.', code: 'not-ready' }, 501);
  app.get('/api/books', soon);
  app.get('/api/books/pages/:pageId', soon);
  app.post('/api/books/pages/:pageId/lesson', soon);
  app.get('/api/books/:bookId', soon);
  app.get('/api/books/:bookId/chapters/:n', soon);
}
