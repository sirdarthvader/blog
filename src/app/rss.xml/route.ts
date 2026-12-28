import { getCollection } from '@/lib/content';
import { absolute } from '@/lib/site';

export const dynamic = 'force-static';

const escape = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export function GET() {
  const posts = getCollection('blog')
    .filter((post) => !post.data.draft)
    .sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());

  const items = posts
    .map((post) => {
      const link = absolute(`/blog/${post.id}/`);
      return (
        `<item><title>${escape(post.data.title)}</title><link>${link}</link>` +
        `<guid isPermaLink="true">${link}</guid><description>${escape(post.data.description)}</description>` +
        `<pubDate>${post.data.publishedAt.toUTCString()}</pubDate></item>`
      );
    })
    .join('');

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel>' +
    '<title>Ashish Nandan Singh — Writing</title>' +
    '<description>Short posts about how web frameworks work, mostly from building one.</description>' +
    `<link>${absolute('/')}</link><language>en-us</language>${items}</channel></rss>`;

  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
