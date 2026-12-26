// Fluffy's own routing code, copied so the route demo can run it in the browser.
// From @fluffy-ts/core 0.4.0: src/router/generateRoutes.ts and src/router/matchRoute.ts.
// `depthSort` is the Phase 1 sort, from before the fix in 0.0.4.

export type Route = { file: string; path: string };
export type Sort = (a: { path: string }, b: { path: string }) => number;
export type RouteMatch = { route: Route; params: Record<string, string> };

export function convertToRoutePath(filePath: string): string {
  const withoutExtension = filePath.replace(/\.(t|j)sx?$/, '');
  const withoutIndex = withoutExtension === 'index' ? '' : withoutExtension.replace(/\/index$/, '');
  const routePath = withoutIndex.replace(/\[\.\.\.[^[\]]*\]/g, '*').replace(/\[([^[\]]*)\]/g, ':$1');
  return routePath ? `/${routePath}` : '/';
}

export function isPageFile(file: string): boolean {
  return /\.(t|j)sx?$/.test(file) && !file.endsWith('.d.ts') && !/\.(test|spec)\.(t|j)sx?$/.test(file);
}

/** Phase 1: deepest first. Routes of the same depth stay in the order the folder listed them. */
export const depthSort: Sort = (a, b) => b.path.split('/').length - a.path.split('/').length;

/** Today: a fixed segment beats `:param`, which beats `*`, comparing left to right. */
export const specificSort: Sort = (a, b) => {
  const aSegments = a.path.split('/').filter(Boolean);
  const bSegments = b.path.split('/').filter(Boolean);
  const length = Math.max(aSegments.length, bSegments.length);

  for (let index = 0; index < length; index++) {
    if (index === aSegments.length) return -1;
    if (index === bSegments.length) return 1;
    const difference = segmentRank(bSegments[index]) - segmentRank(aSegments[index]);
    if (difference !== 0) return difference;
  }
  return a.path.localeCompare(b.path);
};

function segmentRank(segment: string): number {
  if (segment === '*') return 0;
  if (segment.startsWith(':')) return 1;
  return 2;
}

export function matchPath(routePath: string, pathname: string): Record<string, string> | null {
  const names: string[] = [];
  const pattern = routePath.replace(/:([^/]+)|\*/g, (_token, name?: string) => {
    names.push(name ?? '*');
    return name ? '([^/]+)' : '(.*)';
  });
  const match = new RegExp(`^${pattern}$`).exec(pathname);
  if (!match) return null;
  return Object.fromEntries(names.map((name, index) => [name, decodeSegment(match[index + 1])]));
}

function decodeSegment(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** The first route that fits wins, so the order of `routes` decides the answer. */
export function matchRoute(pathname: string, routes: Route[]): RouteMatch | null {
  for (const route of routes) {
    const params = matchPath(route.path, pathname);
    if (params) return { route, params };
  }
  return null;
}
