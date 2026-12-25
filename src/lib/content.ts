// Reads the MDX files in src/content/ and checks their frontmatter.
// Each collection (blog, notes, projects) is a folder; each entry is one file named by its slug.
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { z } from 'zod';

const blogSchema = z.object({
  title: z.string(),
  seoTitle: z.string().optional(),
  description: z.string(),
  publishedAt: z.coerce.date(),
  updatedAt: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
  cover: z.string().optional(),
  story: z
    .object({
      id: z.string(),
      title: z.string().optional(),
      role: z.enum(['hub', 'chapter']).default('chapter'),
      order: z.number().default(999),
      parent: z.string().optional(),
      dependsOn: z.array(z.string()).default([]),
      related: z.array(z.string()).default([]),
    })
    .optional(),
});

const notesSchema = z.object({
  title: z.string(),
  description: z.string(),
  updatedAt: z.coerce.date().optional(),
  tags: z.array(z.string()).default([]),
  draft: z.boolean().default(false),
  order: z.number().default(999),
});

const projectsSchema = z.object({
  title: z.string(),
  description: z.string(),
  publishedAt: z.coerce.date(),
  tags: z.array(z.string()).default([]),
  url: z.string().url().optional(),
  github: z.string().url().optional(),
  featured: z.boolean().default(false),
  draft: z.boolean().default(false),
  cover: z.string().optional(),
});

const schemas = { blog: blogSchema, notes: notesSchema, projects: projectsSchema };

export type Collection = keyof typeof schemas;
export type Entry<C extends Collection> = { id: string; collection: C; data: z.infer<(typeof schemas)[C]> };
export type BlogPost = Entry<'blog'>;
export type Note = Entry<'notes'>;
export type Project = Entry<'projects'>;

// Drafts are hidden everywhere, so `pnpm dev` shows exactly what the live site shows.
// `pnpm dev:drafts` (SHOW_DRAFTS=true) brings them back while writing.
export const showDrafts = process.env.SHOW_DRAFTS === 'true';

const contentDir = path.join(process.cwd(), 'src/content');

export function getCollection<C extends Collection>(collection: C): Entry<C>[] {
  const dir = path.join(contentDir, collection);
  return fs
    .readdirSync(dir)
    .filter((file) => /\.mdx?$/.test(file))
    .map((file) => {
      const { data } = matter(fs.readFileSync(path.join(dir, file), 'utf8'));
      const parsed = schemas[collection].safeParse(data);
      if (!parsed.success) {
        throw new Error(`Bad frontmatter in src/content/${collection}/${file}:\n${parsed.error.message}`);
      }
      return { id: file.replace(/\.mdx?$/, ''), collection, data: parsed.data as Entry<C>['data'] };
    })
    .filter((entry) => showDrafts || !entry.data.draft);
}

export function getEntry<C extends Collection>(collection: C, id: string): Entry<C> | undefined {
  return getCollection(collection).find((entry) => entry.id === id);
}

/** The compiled MDX body of an entry, as a React component. */
export async function renderEntry(collection: Collection, id: string) {
  const mod = await import(`@/content/${collection}/${id}.mdx`);
  return mod.default as React.ComponentType;
}
