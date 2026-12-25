import { absolute } from '@/lib/site';

// Served at /sitemap-index.xml because robots.txt and Search Console point there.
export const dynamic = 'force-static';

export function GET() {
  const xml =
    '<?xml version="1.0" encoding="UTF-8"?><sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    `<sitemap><loc>${absolute('/sitemap-0.xml')}</loc></sitemap></sitemapindex>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
