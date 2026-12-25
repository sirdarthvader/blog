import Shell from '@/components/Shell';
import { pageMetadata, type PageMeta } from '@/lib/site';

const page: PageMeta = {
  title: 'Page not found',
  description: 'This page does not exist.',
  path: '/404/',
  noindex: true,
};

export const metadata = pageMetadata(page);

export default function NotFound() {
  return (
    <Shell page={page}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 500, marginBottom: '1rem', color: 'var(--text-heading)' }}>
        Page not found
      </h1>
      <p style={{ marginBottom: '1.5rem', lineHeight: 1.75 }}>This page does not exist, or it has moved.</p>
      <p style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <a href="/">Home</a>
        <a href="/blog/">Writing</a>
        <a href="/notes/">Notes</a>
        <a href="/projects/">Projects</a>
      </p>
    </Shell>
  );
}
