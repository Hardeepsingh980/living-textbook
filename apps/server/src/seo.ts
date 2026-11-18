// What search engines and link previews see: a title, a description and a share card for each address, a sitemap and
// robots.txt. The web app is one HTML file drawn in the browser, so the server writes these tags into that file's
// <head> before sending it.
//
//   GET /robots.txt, GET /sitemap.xml (and its parts), GET /og/...   mounted by mountSeo
//   pageHtml(path, html, origin)                                     called for every page the server sends
//
// Placeholder until the SEO work lands: pages go out unchanged.
import type { Hono } from 'hono';

export function mountSeo(_app: Hono) {
  // routes are added by the SEO work
}

/** The app's HTML with the tags for this address in its <head>, and any headers to send with it. */
export async function pageHtml(_path: string, html: string, _origin: string): Promise<{ html: string; headers?: Record<string, string> }> {
  return { html };
}
