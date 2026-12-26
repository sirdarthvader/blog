'use client';
// One real request to a Fluffy 0.3.0 app, stage by stage. The values were recorded from its dev server.
import { useState, type ReactNode } from 'react';
import s from './demos.module.css';

type Step = { name: string; does: string; has: string; result: ReactNode };

const Handed = ({ children }: { children: ReactNode }) => <span className={s.handed}>{children}</span>;

const STEPS: Step[] = [
  {
    name: 'Discover',
    does: 'Fluffy lists the files in src/pages and turns each one into a route.',
    has: 'nothing yet',
    result: (
      <>
        {'/            index.tsx\n/about       about.tsx\n'}
        <Handed>/blog/:slug  blog/[slug].tsx</Handed>
      </>
    ),
  },
  {
    name: 'Match',
    does: 'It tries /blog/hello against each route and stops at the first one that fits.',
    has: 'nothing yet',
    result: (
      <>
        {'route   /blog/:slug\n'}
        <Handed>{'file    blog/[slug].tsx\nparams  { slug: "hello" }'}</Handed>
      </>
    ),
  },
  {
    name: 'Render',
    does: 'The server runs the page component with those params, and React turns it into a string.',
    has: 'nothing yet',
    result: (
      <Handed>
        {'<article><h2>hello</h2><button>Like (<!-- -->0<!-- -->)</button></article>'}
      </Handed>
    ),
  },
  {
    name: 'Document',
    does: 'That string goes inside #root, next to one script tag, and the response is sent.',
    has: 'a picture of the page: it looks finished, but the button does nothing',
    result: (
      <>
        {'<body>\n  <div id="root"><article>…</article></div>\n  '}
        <Handed>{'<script type="module" src="/@fluffy-ts/client-entry"></script>'}</Handed>
        {'\n</body>'}
      </>
    ),
  },
  {
    name: 'Hydrate',
    does: 'The script finds the same page, renders it again, and attaches the click handler to the HTML that is already there.',
    has: 'a working page',
    result: '<button>Like (0)</button>  onClick is attached',
  },
];

export default function RequestSteps() {
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const last = index === STEPS.length - 1;

  return (
    <figure className={s.demo} aria-label="One request, step by step">
      <p className={s.request}>GET /blog/hello</p>
      <ol className={s.steps}>
        {STEPS.map(({ name }, at) => (
          <li key={name}>
            <button type="button" aria-current={at === index ? 'step' : undefined} onClick={() => setIndex(at)}>
              {name}
            </button>
          </li>
        ))}
      </ol>
      <div className={s.step} aria-live="polite">
        <p>{step.does}</p>
        <pre>
          <code>{step.result}</code>
        </pre>
        <p className={s.quiet}>The browser has {step.has}.</p>
      </div>
      <div className={s.actions}>
        <button type="button" onClick={() => setIndex(last ? 0 : index + 1)}>
          {last ? 'Start again' : `Next: ${STEPS[index + 1].name}`}
        </button>
        {!last && (
          <span className={s.quiet}>
            <span className={s.handed}>Yellow</span> is what the next step picks up.
          </span>
        )}
      </div>
    </figure>
  );
}
