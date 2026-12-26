'use client';
// A small page that is really hydrated by React, inside the post. Only the network delay is made up.
// The server HTML is what Fluffy 0.3.0 sent for this page, and the choices are its ?fluffy= switches.
import { useEffect, useRef, useState } from 'react';
import { createRoot, hydrateRoot, type Root } from 'react-dom/client';
import s from './demos.module.css';

const SERVER_PAGE = '<article><h2>hello</h2><button>Like (<!-- -->0<!-- -->)</button></article>';

const LOADS = {
  normal: { label: 'Normal', query: '', html: SERVER_PAGE, delay: 1000 },
  slow: { label: 'Slow script', query: '?fluffy=slow-js', html: SERVER_PAGE, delay: 3000 },
  noScript: { label: 'No script', query: '?fluffy=no-hydrate', html: SERVER_PAGE, delay: null },
  noHtml: { label: 'No server HTML', query: '?fluffy=no-ssr', html: '', delay: 1000 },
  mismatch: {
    label: 'Different text',
    query: '?fluffy=mismatch',
    html: `<p>Rendered on the server</p>${SERVER_PAGE}`,
    delay: 1000,
  },
};
type LoadName = keyof typeof LOADS;
type Phase = 'waiting' | 'ready' | 'recovered';

/** The page. The browser renders it again and expects to find the server's HTML. */
function Post({ line, onReady }: { line?: string; onReady: () => void }) {
  const [likes, setLikes] = useState(0);
  useEffect(onReady, [onReady]);
  return (
    <>
      {line && <p>{line}</p>}
      <article>
        <h2>hello</h2>
        <button onClick={() => setLikes(likes + 1)}>Like ({likes})</button>
      </article>
    </>
  );
}

function message(load: LoadName | null, phase: Phase) {
  if (!load) return 'This is the HTML the server sent, with no script. Click Like, then load the page.';
  if (phase === 'recovered') {
    return (
      <>
        The two versions didn’t match, so React reported{' '}
        <a href="https://react.dev/errors/418" target="_blank" rel="noopener noreferrer">
          error 418
        </a>
        , threw away the server’s HTML and rendered the page again.
      </>
    );
  }
  if (load === 'noScript') return 'No script was sent. The page looks finished, but the button will never work.';
  if (load === 'noHtml') {
    return phase === 'ready'
      ? 'The script arrived, and React built the page from nothing.'
      : 'The server sent an empty #root, so there is nothing to see until the script arrives.';
  }
  return phase === 'ready'
    ? 'Hydrated. It looks the same, but now the button counts.'
    : 'The HTML is here. The script is still on its way, so the button does nothing.';
}

export default function HydrationDemo() {
  const host = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});
  const hydrated = useRef(false);
  const [load, setLoad] = useState<LoadName | null>(null);
  const [phase, setPhase] = useState<Phase>('waiting');
  const [lostClicks, setLostClicks] = useState(0);

  useEffect(() => () => stop.current(), []);

  // The page inside belongs to its own React root, so its clicks are watched from outside.
  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const onClick = (event: MouseEvent) => {
      if (!hydrated.current && (event.target as Element).closest('button')) setLostClicks((count) => count + 1);
    };
    node.addEventListener('click', onClick);
    return () => node.removeEventListener('click', onClick);
  }, []);

  function start(name: LoadName) {
    const { html, delay } = LOADS[name];
    stop.current();
    hydrated.current = false;
    setLoad(name);
    setPhase('waiting');
    setLostClicks(0);

    const container = document.createElement('div');
    container.innerHTML = html;
    host.current?.replaceChildren(container);
    if (delay === null) {
      stop.current = () => {};
      return;
    }

    let root: Root | undefined;
    let recovered = false;
    let stopped = false;
    const onReady = () => {
      if (stopped) return;
      hydrated.current = true;
      setPhase(recovered ? 'recovered' : 'ready');
    };
    const timer = setTimeout(() => {
      const page = <Post line={name === 'mismatch' ? 'Rendered in the browser' : undefined} onReady={onReady} />;
      if (name === 'noHtml') {
        root = createRoot(container);
        root.render(page);
      } else {
        root = hydrateRoot(container, page, {
          onRecoverableError: () => {
            recovered = true;
            if (hydrated.current && !stopped) setPhase('recovered');
          },
        });
      }
    }, delay);

    stop.current = () => {
      stopped = true;
      clearTimeout(timer);
      // Not during a render of this component, which React would warn about.
      setTimeout(() => root?.unmount());
    };
  }

  return (
    <figure className={s.demo} aria-label="Watch a page hydrate">
      <p className={s.label} id="load-the-page">
        Load the page
      </p>
      <div className={s.loads} role="group" aria-labelledby="load-the-page">
        {(Object.keys(LOADS) as LoadName[]).map((name) => (
          <button key={name} type="button" aria-pressed={name === load} onClick={() => start(name)}>
            {LOADS[name].label}
          </button>
        ))}
      </div>
      <div className={s.browser}>
        <p className={s.address}>localhost:3000/blog/hello{load && LOADS[load].query}</p>
        <div ref={host} className={s.page} dangerouslySetInnerHTML={{ __html: SERVER_PAGE }} />
      </div>
      <div className={s.status} role="status">
        <p>{message(load, phase)}</p>
        {lostClicks > 0 && (
          <p className={s.lost}>
            {lostClicks} {lostClicks === 1 ? 'click' : 'clicks'} did nothing.
          </p>
        )}
      </div>
    </figure>
  );
}
