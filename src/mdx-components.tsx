import type { MDXComponents } from 'mdx/types';

// Next.js needs this file to render MDX. Components listed here work in every post
// without an import; posts import anything else themselves.
export function useMDXComponents(): MDXComponents {
  return {};
}
