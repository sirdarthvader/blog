'use client';
// A Mermaid diagram in a post. Mermaid loads from a CDN the first time a page needs it.
import { useEffect, useRef } from 'react';

type MermaidApi = {
  initialize: (config: Record<string, unknown>) => void;
  run: (options: { nodes: HTMLElement[] }) => Promise<void>;
};

let loadMermaid: Promise<MermaidApi> | undefined;

function getMermaid() {
  const url = 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
  loadMermaid ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ url).then(({ default: mermaid }: { default: MermaidApi }) => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'default',
      fontFamily: '"STIX Two Text", Georgia, serif',
    });
    return mermaid;
  });
  return loadMermaid;
}

export default function Mermaid({ chart, title }: { chart: string; title?: string }) {
  const diagram = useRef<HTMLPreElement>(null);

  useEffect(() => {
    const node = diagram.current;
    if (!node) return;
    getMermaid()
      .then((mermaid) => mermaid.run({ nodes: [node] }))
      .catch(() => {
        node.dataset.mermaidFailed = 'true';
      });
  }, []);

  return (
    <figure className="mermaid-figure">
      {title && <figcaption>{title}</figcaption>}
      <pre ref={diagram} className="mermaid" suppressHydrationWarning>
        {chart.trim()}
      </pre>
    </figure>
  );
}
