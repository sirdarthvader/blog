import type { StoryGraph } from '@/lib/contentGraph';
import FormattedDate from './FormattedDate';
import s from './StoryCard.module.css';

export default function StoryCard({ story }: { story: StoryGraph }) {
  return (
    <article className={s.card}>
      <a href={story.href}>
        <div className={s.topline}>
          <span>
            {story.chapterCount} {story.chapterCount === 1 ? 'chapter' : 'chapters'}
          </span>
          {story.updatedAt && (
            <time dateTime={story.updatedAt.toISOString()}>
              Updated <FormattedDate date={story.updatedAt} />
            </time>
          )}
        </div>
        <h2>{story.title}</h2>
        <p>{story.description}</p>
      </a>
    </article>
  );
}
