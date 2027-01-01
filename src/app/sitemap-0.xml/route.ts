import { OPENINGS } from '@/lib/chess/openings';
import { getCollection } from '@/lib/content';
import { absolute } from '@/lib/site';

export const dynamic = 'force-static';

// Every indexable page. Tag pages are thin lists and stay out of search results.
export function GET() {
  const paths = [
    '/',
    '/blog/',
    '/chess/',
    ...OPENINGS.map(({ id }) => `/chess/openings/${id}/`),
    '/library/',
    '/map/',
    '/music/',
    ...getCollection('blog').map((post) => `/blog/${post.id}/`),
    '/notes/',
    ...getCollection('notes').map((note) => `/notes/${note.id}/`),
    '/projects/',
    ...getCollection('projects').map((project) => `/projects/${project.id}/`),
  ].sort();

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map((path) => `<url><loc>${absolute(path)}</loc></url>`).join('') +
    '</urlset>';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
