import { getCollection } from '@/lib/content';
import { getAllStories } from '@/lib/contentGraph';
import { absolute } from '@/lib/site';

export const dynamic = 'force-static';

// Every indexable page. Tag pages are thin lists and stay out of search results.
// The stories index joins once a story is published; story pages join with it.
export function GET() {
  const posts = getCollection('blog');
  const stories = getAllStories(posts);
  const paths = [
    '/',
    '/about/',
    '/blog/',
    '/library/',
    ...posts.map((post) => `/blog/${post.id}/`),
    '/notes/',
    ...getCollection('notes').map((note) => `/notes/${note.id}/`),
    '/projects/',
    ...getCollection('projects').map((project) => `/projects/${project.id}/`),
    ...(stories.length > 0 ? ['/stories/', ...stories.map((story) => story.href)] : []),
  ].sort();

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map((path) => `<url><loc>${absolute(path)}</loc></url>`).join('') +
    '</urlset>';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
