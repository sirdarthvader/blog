'use client';
// Edit a list of page files and a URL, and watch Fluffy's router pick a page.
import { useId, useState } from 'react';
import {
  convertToRoutePath,
  depthSort,
  isPageFile,
  matchRoute,
  specificSort,
  type RouteMatch,
  type Sort,
} from './routes';
import s from './demos.module.css';

const START_FILES = ['[id].tsx', 'about.tsx', 'blog/[slug].tsx', 'blog/index.tsx', 'docs/[...rest].tsx', 'index.tsx'];
const MAX_FILES = 20;

const SORTS = {
  phase1: { label: 'Phase 1 sort', sort: depthSort },
  today: { label: 'Sort today', sort: specificSort },
};
type SortName = keyof typeof SORTS;

/** Split the text into page files and lines this demo leaves out. */
function readFiles(text: string) {
  const lines = [...new Set(text.split('\n').map((line) => line.trim().replace(/^\/+/, '')).filter(Boolean))];
  const usable = lines.filter((line) => isPageFile(line) && /^[\w\-./[\]]{1,80}$/.test(line)).slice(0, MAX_FILES);
  // A folder listing comes back in name order, folder by folder.
  const files = [...usable].sort((a, b) => {
    const [x, y] = [a.split('/'), b.split('/')];
    const at = x.findIndex((part, index) => part !== y[index]);
    return (x[at] ?? '') < (y[at] ?? '') ? -1 : 1;
  });
  return { files, ignored: lines.filter((line) => !usable.includes(line)) };
}

function route(files: string[], sort: Sort, pathname: string) {
  const routes = files.map((file) => ({ file, path: convertToRoutePath(file) })).sort(sort);
  return { routes, match: matchRoute(pathname, routes) };
}

function describe(match: RouteMatch | null) {
  if (!match) return <>No route fits, so the response is a 404.</>;
  const params = Object.entries(match.params);
  return (
    <>
      <code>{match.route.file}</code> renders
      {params.length > 0 && (
        <>
          {' '}
          with <code>{params.map(([name, value]) => `${name} = "${value}"`).join(', ')}</code>
        </>
      )}
      .
    </>
  );
}

export default function RouteLab() {
  const id = useId();
  const [text, setText] = useState(START_FILES.join('\n'));
  const [url, setUrl] = useState('/about');
  const [sortName, setSortName] = useState<SortName>('phase1');

  const pathname = `/${url.trim().split(/[?#]/)[0].replace(/^\/+|\/+$/g, '')}`;
  const { files, ignored } = readFiles(text);
  const { routes, match } = route(files, SORTS[sortName].sort, pathname);
  const other: SortName = sortName === 'phase1' ? 'today' : 'phase1';
  const otherMatch = route(files, SORTS[other].sort, pathname).match;
  const matchIndex = match ? routes.indexOf(match.route) : routes.length;

  return (
    <figure className={s.demo} aria-label="Try the router">
      <div className={s.fields}>
        <div>
          <label htmlFor={`${id}-files`}>Files in src/pages</label>
          <textarea
            id={`${id}-files`}
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={7}
            maxLength={1500}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
          />
        </div>
        <div>
          <label htmlFor={`${id}-url`}>URL</label>
          <input
            id={`${id}-url`}
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            maxLength={120}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
          />
          <div className={s.choices} role="group" aria-label="Which sort to use">
            {(Object.keys(SORTS) as SortName[]).map((name) => (
              <button key={name} type="button" aria-pressed={name === sortName} onClick={() => setSortName(name)}>
                {SORTS[name].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className={s.label} id={`${id}-routes`}>
        Routes, in the order Fluffy tries them
      </p>
      <ol className={s.routes} aria-labelledby={`${id}-routes`}>
        {routes.map((item, index) => (
          <li key={item.file} data-state={index < matchIndex ? 'no' : index === matchIndex ? 'match' : 'unreached'}>
            <code>{item.path}</code>
            <span>{item.file}</span>
            <span>{index < matchIndex ? 'no' : index === matchIndex ? 'match' : 'not tried'}</span>
          </li>
        ))}
      </ol>

      <div className={s.status} role="status">
        <p>{describe(match)}</p>
        {otherMatch?.route.file !== match?.route.file && otherMatch && (
          <p>
            {other === 'today' ? 'Today’s sort' : 'The Phase 1 sort'} picks <code>{otherMatch.route.file}</code> instead.
          </p>
        )}
        {ignored.length > 0 && <p>Left out, not a page file this demo can use: {ignored.slice(0, 3).join(', ')}</p>}
      </div>
    </figure>
  );
}
