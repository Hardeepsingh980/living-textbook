// The book library: shelves by class and subject, a book that opens, a reader for its pages.
// Everything under /books is routed here (the sub-routes are this file's own business):
//   /books                              the shelves
//   /books/<bookId>                     one book, opened: cover and chapters
//   /books/<bookId>/<chapter>           the reader at the chapter's first page
//   /books/<bookId>/<chapter>/<page>    the reader at one page
// Placeholder until the library work lands.
import { SiteShell } from '../../components/SiteShell';

export function BooksApp({ path }: { path: string }) {
  return (
    <SiteShell place="books">
      <div className="site-page">
        <h1>Books</h1>
        <p className="note">The library is being built. ({path})</p>
      </div>
    </SiteShell>
  );
}
