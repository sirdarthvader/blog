import HomeBackLink from '@/components/HomeBackLink';
import PageHeader from '@/components/PageHeader';
import ProjectCard from '@/components/ProjectCard';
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

const tagLink = { fontFamily: 'ui-monospace, monospace', fontSize: '0.75rem', textDecoration: 'none' };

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
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
          <a href="/projects/" style={{ ...tagLink, color: '#f8dc48' }}>
            all
          </a>
          {allTags.map((tag) => (
            <a key={tag} href={`/tags/${encodeURIComponent(tag)}/`} style={{ ...tagLink, color: 'var(--text-nav)' }}>
              #{tag}
            </a>
          ))}
        </div>
      )}

      {projects.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {projects.map((project) => (
            <div key={project.id} style={{ borderBottom: '1px solid var(--border)' }}>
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
        <p style={{ color: 'var(--text-nav)' }}>No projects found.</p>
      )}
    </Shell>
  );
}
