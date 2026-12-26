import HomeBackLink from '@/components/HomeBackLink';
import PageHeader from '@/components/PageHeader';
import ProjectCard from './ProjectCard';
import Shell from '@/components/Shell';
import { getCollection } from '@/lib/content';
import { pageMetadata, type PageMeta } from '@/lib/site';

const page: PageMeta = {
  title: 'Projects',
  path: '/projects/',
  description:
    'Things I build to understand how software works, including fluffy-ts, a small React framework for learning routing, SSR and hydration.',
};

export const metadata = pageMetadata(page);

export default function ProjectsIndex() {
  const projects = getCollection('projects').sort(
    (a, b) => b.data.publishedAt.valueOf() - a.data.publishedAt.valueOf(),
  );
  const allTags = [...new Set(projects.flatMap((p) => p.data.tags))].sort();

  return (
    <Shell page={page}>
      <HomeBackLink />
      <PageHeader title="Projects">
        {projects.length} {projects.length === 1 ? 'project' : 'projects'} — things I&apos;ve built and shipped.
      </PageHeader>

      {allTags.length > 0 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <a href="/projects/" className="font-mono text-xs text-accent no-underline">
            all
          </a>
          {allTags.map((tag) => (
            <a key={tag} href={`/tags/${encodeURIComponent(tag)}/`} className="font-mono text-xs text-muted no-underline">
              #{tag}
            </a>
          ))}
        </div>
      )}

      {projects.length > 0 ? (
        <div className="flex flex-col">
          {projects.map((project) => (
            <div key={project.id} className="border-b border-line">
              <ProjectCard
                title={project.data.title}
                description={project.data.description}
                slug={project.id}
                tags={project.data.tags}
                url={project.data.url}
                github={project.data.github}
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="text-muted">No projects found.</p>
      )}
    </Shell>
  );
}
