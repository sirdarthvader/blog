// The frame around every page: skip link, the narrow or wide column,
// the site mark (on every page but the home page), JSON-LD and analytics.
import { baseStructuredData, type PageMeta } from '@/lib/site';
import Analytics from './Analytics';
import SiteMark from './SiteMark';

type Props = {
  page: PageMeta;
  wide?: boolean;
  structuredData?: Record<string, unknown>[];
  children: React.ReactNode;
};

export default function Shell({ page, wide = false, structuredData = [], children }: Props) {
  const isHome = page.path === '/';

  return (
    <>
      <a className="skip-link" href="#content">
        Skip to content
      </a>
      <main id="content" className={wide ? 'site-shell site-shell-wide' : 'site-shell'}>
        {!isHome && (
          <nav className="site-nav" aria-label="Primary navigation">
            <a className="site-mark" href="/" aria-label="Ashish Nandan Singh home">
              <SiteMark />
            </a>
          </nav>
        )}
        {children}
      </main>
      {baseStructuredData(page, structuredData).map((item, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(item) }} />
      ))}
      <Analytics path={page.path} />
    </>
  );
}
