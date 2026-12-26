import FormattedDate from '@/components/FormattedDate';

type Props = {
  title: string;
  description: string;
  publishedAt: Date;
  slug: string;
};

export default function PostCard({ title, description, publishedAt, slug }: Props) {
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
    </article>
  );
}
