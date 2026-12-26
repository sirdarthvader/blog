import FormattedDate from '@/components/FormattedDate';

type Props = {
  title: string;
  description: string;
  publishedAt: Date;
  slug: string;
  parts: { slug: string; title: string }[];
};

export default function PostCard({ title, description, publishedAt, slug, parts }: Props) {
  return (
    <article>
      <a href={`/blog/${slug}/`} className="no-underline">
        <div className="mb-1 flex items-start justify-between gap-4">
          <h2 className="mb-3 text-base leading-normal font-medium text-heading">{title}</h2>
          <span className="shrink-0 pt-0.5 font-mono text-xs text-muted">
            <FormattedDate date={publishedAt} />
          </span>
        </div>
        <p className="text-md leading-relaxed text-muted">{description}</p>
      </a>
      {parts.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1 border-l border-line pl-4 text-md">
          {parts.map((part) => (
            <li key={part.slug}>
              <a href={`/blog/${part.slug}/`}>{part.title}</a>
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}
