import FormattedDate from './FormattedDate';
import s from './PostCard.module.css';

type Props = {
  title: string;
  description: string;
  publishedAt: Date;
  slug: string;
  story?: { id: string; title: string; role: 'hub' | 'chapter'; order: number };
};

export default function PostCard({ title, description, publishedAt, slug, story }: Props) {
  return (
    <article>
      {story && (
        <a href={`/stories/${story.id}/`} className={s.storyLabel}>
          {story.role === 'hub' ? story.title : `Part ${story.order} of ${story.title}`}
        </a>
      )}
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
