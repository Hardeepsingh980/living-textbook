// The search results and the gallery of diagrams, graphs and charts. Routed here:
//   /search?q=...              results for a query
//   /diagrams                  the gallery (filters in the query string)
//   /diagrams/<figureId>       one diagram
// Placeholder until the search work lands.
import { SiteShell } from '../../components/SiteShell';

export function SearchApp({ path }: { path: string }) {
  const q = new URLSearchParams(location.search).get('q') ?? '';
  const gallery = path.startsWith('/diagrams');
  return (
    <SiteShell place={gallery ? 'diagrams' : 'search'} searchText={q}>
      <div className="site-page">
        <h1>{gallery ? 'Diagrams, graphs and charts' : q ? `Results for "${q}"` : 'Search'}</h1>
        <p className="note">The search is being built.</p>
      </div>
    </SiteShell>
  );
}
