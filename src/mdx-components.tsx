import type { MDXComponents } from 'mdx/types';
import Mermaid from '@/components/Mermaid';

// Components MDX files can use without importing them.
const components: MDXComponents = { Mermaid };

export function useMDXComponents(): MDXComponents {
  return components;
}
