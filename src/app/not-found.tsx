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
      <h1 className="mb-4 text-2xl font-medium text-heading">Page not found</h1>
      <p className="mb-6 leading-[1.75]">This page does not exist, or it has moved.</p>
      <p className="flex flex-wrap gap-4">
        <a href="/">Home</a>
        <a href="/blog/">Writing</a>
        <a href="/notes/">Notes</a>
        <a href="/projects/">Projects</a>
      </p>
    </Shell>
  );
}
