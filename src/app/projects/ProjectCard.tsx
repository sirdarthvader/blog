import TagList from '@/components/TagList';

type Props = {
  title: string;
  description: string;
  slug: string;
  tags: string[];
  url?: string;
  github?: string;
};

const externalLink = 'font-mono text-xs text-muted';

export default function ProjectCard({ title, description, slug, tags, url, github }: Props) {
  return (
    <article className="py-3">
      <a href={`/projects/${slug}/`} className="no-underline">
        <h2 className="mb-1 text-base font-medium text-heading">{title}</h2>
        <p className="mb-3 text-md leading-relaxed text-muted">{description}</p>
      </a>
      {tags.length > 0 && (
        <div className="mb-3">
          <TagList tags={tags} />
        </div>
      )}
      <div className="flex gap-4">
        {github && (
          <a href={github} target="_blank" rel="noopener noreferrer" className={externalLink}>
            GitHub ↗
          </a>
        )}
        {url && (
          <a href={url} target="_blank" rel="noopener noreferrer" className={externalLink}>
            Live ↗
          </a>
        )}
      </div>
    </article>
  );
}
