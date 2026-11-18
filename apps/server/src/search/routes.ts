// The search engine's API. Public and read-only.
//
//   GET /api/search?q=&class=&subject=&kind=&limit=   SearchResponse: concepts, diagrams, pages, chapters, books
//   GET /api/search/suggest?q=                        { suggestions: SearchSuggestion[] } while the reader types
//   GET /api/figures?kind=&class=&subject=&cursor=    the gallery of diagrams, graphs and charts
//
// Types are in packages/scene/src/library.ts.
import type { Hono } from 'hono';

export function mountSearch(app: Hono) {
  // Placeholders until the search work lands.
  const soon = (c: any) => c.json({ error: 'The search is being built.', code: 'not-ready' }, 501);
  app.get('/api/search', soon);
  app.get('/api/search/suggest', soon);
  app.get('/api/figures', soon);
}
