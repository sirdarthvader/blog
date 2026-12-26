// Turns the writing into a mind map: a group for each post, project and note, with a dot for the page
// itself and one for each part of it. Everything is read from the MDX files while the site is built,
// so a new post, heading or link shows up by itself.
import type { MapItem, MapLink, MapSection } from '@/components/mind-map/layout';
import { getCollection, type Collection } from '@/lib/content';
import { getParts, getTopPosts } from '@/lib/links';

export type WritingItem = MapItem & {
  /** Where it can be read. */
  href: string;
  /** What it's about, or how it opens. */
  about: string;
};
export type WritingSection = Omit<MapSection, 'items'> & {
  kind: Collection;
  about: string;
  tags: string[];
  /** The page itself comes first, then its parts. */
  items: WritingItem[];
};
/** `why` is the sentence the link is in. */
export type WritingLink = MapLink & { why: string };

// The library's colours, ordered so neighbours on the map look different.
const COLORS = [
  '#f8dc48', '#4aa3df', '#e8743b', '#5cbf8a', '#d7658b', '#5ccbe0',
  '#b48be0', '#a9c94f', '#eaa2a2', '#d9a441', '#7f9cf0', '#4fb3a5',
];

/** The same ids the site gives its headings. */
const slug = (heading: string) =>
  heading.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').trim().replace(/\s/g, '-');

/** Markdown as plain words. Tags go, unless they're shown as code. */
const plain = (text: string) =>
  text
    .replace(/(`[^`]+`)|<[^>]+>/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`|\*+/g, '$1')
    .replace(/^(?:[-#>]|\d+\.)\s+/, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/:$/, '.');

const sentences = (text: string) => text.split(/(?<=[.!?])\s+(?=[A-Z[`*])/);
const paragraphs = (text: string) => text.split(/\n\s*\n|\n(?=[-*] |\d+\. )/).filter((p) => p.trim());

/** Splits a title into short lines for the map. */
function wrap(title: string): string[] {
  const lines: string[] = [];
  for (const word of title.split(' ')) {
    const last = lines.at(-1);
    if (last !== undefined && `${last} ${word}`.length <= 14) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

/** Each post, followed by the posts that belong to it, then the projects and the notes. */
function pagesInOrder() {
  const posts = getTopPosts().flatMap((post) => [post, ...getParts(post.id)]);
  return [...posts, ...getCollection('projects'), ...getCollection('notes')];
}

export function getWriting(): { sections: WritingSection[]; links: WritingLink[] } {
  const pages = pagesInOrder();
  const keyOf = new Map(pages.map(({ collection, id }) => [`/${collection}/${id}/`, `${collection}-${id}`]));
  const links = new Map<string, WritingLink>();

  const sections = pages.map(({ collection, id, data, body }, index): WritingSection => {
    const path = `/${collection}/${id}/`;
    const key = keyOf.get(path)!;
    const items: WritingItem[] = [{ id: key, title: data.title, radius: 10, href: path, about: data.description }];

    // Code can hold lines that look like headings or links, so it's emptied first.
    const [opening, ...parts] = body.replace(/^```[\s\S]*?^```/gm, '\n```\n').split(/^## /m);

    const addLinks = (from: string, text: string) => {
      for (const paragraph of paragraphs(text)) {
        for (const sentence of sentences(paragraph)) {
          for (const [, href] of sentence.matchAll(/(?:\]\(|href=")(\/[\w-]+\/[\w-]+\/)/g)) {
            const to = keyOf.get(href);
            if (!to || to === key || links.has(`${from}|${to}`)) continue;
            links.set(`${from}|${to}`, { from, to, why: plain(sentence) });
          }
        }
      }
    };

    addLinks(key, opening);
    for (const part of parts) {
      const [heading, ...rest] = part.split('\n');
      const text = rest.join('\n');
      const title = plain(heading);
      const articles = [...text.matchAll(/^- <a href="(https:[^"]+)"[^>]*>([^<]+)<\/a>\s*(?:—\s*)?(.*)$/gm)];
      if (articles.length > 0) {
        // A list of things published elsewhere: each one gets its own dot.
        articles.forEach(([, href, name, date], i) =>
          items.push({ id: `${key}-${i + 1}`, title: name, radius: 6.5, href, about: date }),
        );
        continue;
      }
      const item = `${key}-${slug(title)}`;
      const words = text.split(/\s+/).length;
      const first = plain(paragraphs(text)[0] ?? '');
      items.push({
        id: item,
        title,
        radius: Math.min(8, 5 + words / 50),
        href: `${path}#${slug(title)}`,
        about: /^[A-Z].*[.!?]$/.test(first) ? sentences(first).slice(0, 2).join(' ') : '',
      });
      addLinks(item, text);
    }

    return {
      key,
      name: data.title,
      label: wrap(data.title),
      color: COLORS[index % COLORS.length],
      kind: collection,
      about: data.description,
      tags: data.tags,
      items,
    };
  });

  // A part belongs to its main post even if the text never says so.
  for (const post of getCollection('blog')) {
    const to = post.data.partOf && keyOf.get(`/blog/${post.data.partOf}/`);
    const from = keyOf.get(`/blog/${post.id}/`)!;
    const known = [...links.values()].some((link) => link.from.startsWith(from) && link.to === to);
    if (to && !known) links.set(`${from}|${to}`, { from, to, why: '' });
  }

  return { sections, links: [...links.values()] };
}
