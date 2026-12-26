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
      <a href={`/blog/${slug}/`} style={{ textDecoration: 'none' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '0.25rem',
          }}
        >
          <h2
            style={{ fontWeight: 500, fontSize: '1rem', lineHeight: 1.5, color: 'var(--text-heading)' }}
          >
            {title}
          </h2>
          <span
            style={{
              fontFamily: 'ui-monospace, monospace',
              fontSize: '0.75rem',
              color: 'var(--text-nav)',
              flexShrink: 0,
              paddingTop: '0.125rem',
            }}
          >
            <FormattedDate date={publishedAt} />
          </span>
        </div>
        <p style={{ fontSize: '0.9375rem', color: 'var(--text-nav)', lineHeight: 1.625 }}>{description}</p>
      </a>
    </article>
  );
}
