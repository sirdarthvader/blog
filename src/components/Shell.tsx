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
      <a
        className="absolute -top-12 left-4 z-10 bg-heading px-3 py-2 text-page focus:top-4"
        href="#content"
      >
        Skip to content
      </a>
      <main id="content" className={`mx-auto w-full px-6 pt-8 pb-20 ${wide ? 'max-w-[82rem]' : 'max-w-xl'}`}>
        {!isHome && (
          <nav className="mb-12 flex items-center justify-between gap-4" aria-label="Primary navigation">
            <a
              className="inline-flex text-heading no-underline transition-[opacity,translate] duration-150 ease-[ease] hover:-translate-y-px hover:opacity-86"
              href="/"
              aria-label="Ashish Nandan Singh home"
            >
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
