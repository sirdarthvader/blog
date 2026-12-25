import createMDX from '@next/mdx';

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Build the whole site as plain HTML files in out/. No server is needed to host it.
  output: 'export',
  // Pages are served as folders (/blog/), so links and canonicals always end in a slash.
  trailingSlash: true,
  // The share-image renderer is a native Node module; load it as is instead of bundling it.
  serverExternalPackages: ['@resvg/resvg-js'],
  turbopack: { root: import.meta.dirname },
};

// Markdown in posts: GitHub-flavoured Markdown,
// curly quotes, ids on headings, and code highlighted with the github-dark theme.
// Plugins are named as strings so Turbopack can load them.
const withMDX = createMDX({
  options: {
    remarkPlugins: ['remark-frontmatter', 'remark-gfm', 'remark-smartypants'],
    rehypePlugins: [
      'rehype-slug',
      ['@shikijs/rehype', { theme: 'github-dark', defaultLanguage: 'text', fallbackLanguage: 'text' }],
    ],
  },
});

export default withMDX(nextConfig);
