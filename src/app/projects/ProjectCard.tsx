import TagList from '@/components/TagList';
import s from './ProjectCard.module.css';

type Props = {
  title: string;
  description: string;
  slug: string;
  tags: string[];
  url?: string;
  github?: string;
};

const externalLink = { fontFamily: 'ui-monospace, monospace', fontSize: '0.75rem', color: 'var(--text-nav)' };

export default function ProjectCard({ title, description, slug, tags, url, github }: Props) {
  return (
    <article style={{ padding: '0.75rem 0' }}>
      <a href={`/projects/${slug}/`} className={s.link} style={{ textDecoration: 'none' }}>
        <h2 className={s.title} style={{ fontWeight: 500, fontSize: '1rem', marginBottom: '0.25rem' }}>
          {title}
        </h2>
        <p style={{ fontSize: '0.9375rem', color: 'var(--text-nav)', lineHeight: 1.625, marginBottom: '0.75rem' }}>
          {description}
        </p>
      </a>
      {tags.length > 0 && (
        <div style={{ marginBottom: '0.75rem' }}>
          <TagList tags={tags} />
        </div>
      )}
      <div style={{ display: 'flex', gap: '1rem' }}>
        {github && (
          <a href={github} target="_blank" rel="noopener noreferrer" style={externalLink}>
            GitHub ↗
          </a>
        )}
        {url && (
          <a href={url} target="_blank" rel="noopener noreferrer" style={externalLink}>
            Live ↗
          </a>
        )}
      </div>
    </article>
  );
}
