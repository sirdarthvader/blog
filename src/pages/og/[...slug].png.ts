import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

// Build-time share images (1200x630) for posts, notes and projects.
// Served at /og/<collection>/<id>.png; pages pass that path to BaseLayout as ogImage.

const fontFile = (weight: number) =>
  readFileSync(
    join(process.cwd(), 'node_modules/@fontsource/stix-two-text/files', `stix-two-text-latin-${weight}-normal.woff`),
  );

const fonts = [
  { name: 'STIX Two Text', data: fontFile(400), weight: 400 as const, style: 'normal' as const },
  { name: 'STIX Two Text', data: fontFile(600), weight: 600 as const, style: 'normal' as const },
];

// The "AS" site mark from og-default.svg, as a standalone image.
const siteMark = `data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112" viewBox="0 0 112 112">
  <rect x="2" y="2" width="108" height="108" rx="10" fill="#1a1a1a" stroke="#d8c9a8" stroke-width="4"/>
  <rect x="12" y="12" width="88" height="88" rx="6" fill="none" stroke="#6b83c4" stroke-width="3"/>
  <path d="M28 20l8 12l8-12M52 20l8 12l8-12M76 20l8 12l8-12M28 92l8-12l8 12M52 92l8-12l8 12M76 92l8-12l8 12" fill="none" stroke="#d8b34a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M42 86c8-16 20-16 28 0M56 84c-6-10-6-20 0-30c6 10 6 20 0 30z" fill="none" stroke="#cc5b8d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`).toString('base64')}`;

interface Props {
  label: string;
  title: string;
  description: string;
}

export const getStaticPaths = (async () => {
  const showDrafts = import.meta.env.DEV || import.meta.env.MODE === 'localhost';
  const visible = ({ data }: { data: { draft: boolean } }) => showDrafts || !data.draft;
  const [posts, notes, projects] = await Promise.all([
    getCollection('blog', visible),
    getCollection('notes', visible),
    getCollection('projects', visible),
  ]);

  return [
    ...posts.map((entry) => ({ collection: 'blog', label: 'Writing', entry })),
    ...notes.map((entry) => ({ collection: 'notes', label: 'Note', entry })),
    ...projects.map((entry) => ({ collection: 'projects', label: 'Project', entry })),
  ].map(({ collection, label, entry }) => ({
    params: { slug: `${collection}/${entry.id}` },
    props: { label, title: entry.data.title, description: entry.data.description },
  }));
}) satisfies GetStaticPaths;

const el = (type: string, style: Record<string, unknown>, children?: unknown, extra: Record<string, unknown> = {}) => ({
  type,
  props: { style, children, ...extra },
});

export const GET: APIRoute = async ({ props }) => {
  const { label, title, description } = props as Props;

  const svg = await satori(
    el(
      'div',
      {
        boxSizing: 'border-box',
        width: 1200,
        height: 630,
        display: 'flex',
        padding: 56,
        backgroundColor: '#1a1a1a',
        fontFamily: 'STIX Two Text',
      },
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          boxSizing: 'border-box',
          flexGrow: 1,
          padding: '36px 44px',
          border: '2px solid #2d2d2d',
          borderRadius: 18,
        },
        [
          el('div', { display: 'flex', alignItems: 'center', gap: 24 }, [
            el('img', { width: 72, height: 72 }, undefined, { src: siteMark, width: 72, height: 72 }),
            el('div', { fontSize: 30, color: '#f8dc48' }, label),
          ]),
          el('div', { display: 'flex', flexDirection: 'column', gap: 20 }, [
            el(
              'div',
              {
                fontSize: title.length > 70 ? 50 : title.length > 40 ? 58 : 68,
                fontWeight: 600,
                lineHeight: 1.1,
                color: '#f2f2f2',
                display: 'block',
                lineClamp: 3,
              },
              title,
            ),
            el(
              'div',
              { fontSize: 30, lineHeight: 1.4, color: '#c4c4c4', display: 'block', lineClamp: 2 },
              description,
            ),
          ]),
          el('div', { display: 'flex', justifyContent: 'space-between', fontSize: 28 }, [
            el('div', { color: '#afafaf' }, 'Ashish Nandan Singh'),
            el('div', { color: '#f8dc48' }, 'promax.dev'),
          ]),
        ],
      ),
    ) as Parameters<typeof satori>[0],
    { width: 1200, height: 630, fonts },
  );

  const png = new Resvg(svg).render().asPng();
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
