import { notFound } from 'next/navigation';
import BackLink from '@/components/BackLink';
import Shell from '@/components/Shell';
import TagList from '@/components/TagList';
import { getCollection, getEntry, renderEntry } from '@/lib/content';
import { pageMetadata, type PageMeta } from '@/lib/site';

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getCollection('projects').map((project) => ({ slug: project.id }));
}

function pageFor(slug: string) {
  const project = getEntry('projects', slug);
  if (!project) notFound();
  const page: PageMeta = {
    title: project.data.title,
    description: project.data.description,
    path: `/projects/${project.id}/`,
    ogImage: `/og/projects/${project.id}.png`,
  };
  return { project, page };
}

export async function generateMetadata({ params }: Params) {
  return pageMetadata(pageFor((await params).slug).page);
}

export default async function ProjectPage({ params }: Params) {
  const { project, page } = pageFor((await params).slug);
  const Content = await renderEntry('projects', project.id);
  const { title, description, tags, github, url } = project.data;

  return (
    <Shell page={page}>
      <article>
        <header className="mb-10">
          <BackLink href="/projects/">← Projects</BackLink>
          <h1 className="mb-4 text-[1.875rem] leading-[1.2] font-semibold tracking-tight text-zinc-100">{title}</h1>
          <p className="mb-4 text-[1.125rem] leading-relaxed text-zinc-400">{description}</p>

          <div className="flex flex-wrap items-center gap-4">
            {tags.length > 0 && <TagList tags={tags} />}
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noopener"
                className="font-mono text-sm/5 text-zinc-500 transition-colors hover:text-zinc-300"
              >
                GitHub ↗
              </a>
            )}
            {url && (
              <a
                href={url}
                target="_blank"
                rel="noopener"
                className="font-mono text-sm/5 text-zinc-500 transition-colors hover:text-zinc-300"
              >
                Live site ↗
              </a>
            )}
          </div>
        </header>

        <div className="prose">
          <Content />
        </div>
      </article>
    </Shell>
  );
}
