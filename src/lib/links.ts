// How the site's pages connect. Links are read from the writing itself, so there is no second list to keep up to date.
// A page connects to another by linking to it, or by naming it in `partOf`.
import { getCollection, type BlogPost, type Collection } from '@/lib/content';

export type LinkedPage = { path: string; title: string; description: string };
export type PageLink = { from: string; to: string };

const INTERNAL_LINK = /\/(?:blog|notes|projects)\/[\w-]+\//g;

/** Every post, note and project, and every link between them. Both ends of a link always exist. */
export function getLinkGraph(): { pages: LinkedPage[]; links: PageLink[] } {
  const entries = (['blog', 'notes', 'projects'] as Collection[]).flatMap((name) => getCollection(name));
  const pages = entries.map(({ id, collection, data }) => ({
    path: `/${collection}/${id}/`,
    title: data.title,
    description: data.description,
  }));
  const known = new Set(pages.map((page) => page.path));

  const links = entries.flatMap((entry, index) => {
    const from = pages[index].path;
    // Only link targets: `](/blog/x/` in Markdown and `href="/blog/x/` in HTML.
    const targets = [...entry.body.matchAll(/(?:\]\(|href=")(\/[^)"\s]+)/g)].flatMap(
      ([, href]) => href.match(INTERNAL_LINK) ?? [],
    );
    if ('partOf' in entry.data && entry.data.partOf) targets.push(`/blog/${entry.data.partOf}/`);
    return [...new Set(targets)].filter((to) => to !== from && known.has(to)).map((to) => ({ from, to }));
  });

  return { pages, links };
}

/** The pages that link to this one. */
export function getBacklinks(path: string): LinkedPage[] {
  const { pages, links } = getLinkGraph();
  const from = new Set(links.filter((link) => link.to === path).map((link) => link.from));
  return pages.filter((page) => from.has(page.path));
}

/** The posts that make up a bigger one, in reading order. */
export function getParts(id: string): BlogPost[] {
  return getCollection('blog')
    .filter((post) => post.data.partOf === id)
    .sort((a, b) => a.data.order - b.data.order);
}

/** Posts that stand at the top level, newest first. Parts are listed under the post they belong to. */
export function getTopPosts(): BlogPost[] {
  return getCollection('blog')
    .filter((post) => !post.data.partOf)
    .sort((a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf());
}
