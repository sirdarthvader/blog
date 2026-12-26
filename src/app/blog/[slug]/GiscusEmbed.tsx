'use client';
// Adds the Giscus script once React has hydrated the page. Giscus fills the .giscus
// element itself; if it runs before hydration, React sees a mismatch and wipes the comments.
import { useEffect, useRef } from 'react';

export default function GiscusEmbed({ config }: { config: Record<string, string> }) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = container.current;
    if (!node || node.querySelector('script')) return;

    const script = document.createElement('script');
    script.src = 'https://giscus.app/client.js';
    script.async = true;
    script.crossOrigin = 'anonymous';
    for (const [name, value] of Object.entries(config)) script.setAttribute(`data-${name}`, value);
    node.appendChild(script);
  }, [config]);

  // Giscus puts its iframe in the .giscus element.
  return (
    <div ref={container}>
      <div className="giscus" />
    </div>
  );
}
