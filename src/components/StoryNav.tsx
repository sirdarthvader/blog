import type { StoryNavigation } from '@/lib/contentGraph';
import s from './StoryNav.module.css';

export default function StoryNav({ navigation }: { navigation: StoryNavigation }) {
  const { story, current, previous, next, parent } = navigation;
  const isHub = current.role === 'hub';

  return (
    <aside className={s.nav} aria-label={`${story.title} story navigation`}>
      <div className={s.meta}>
        <a href={`/stories/${story.id}/`} className={s.story}>
          {story.title}
        </a>
        <span>{isHub ? 'Hub' : `Part ${current.order}`}</span>
      </div>

      <p className={s.status}>
        {isHub
          ? `This is the starting point for ${story.title}.`
          : `You are reading part ${current.order} of ${story.title}.`}
      </p>

      {!isHub && parent && (
        <a className={s.parent} href={parent.href}>
          Start with: {parent.title}
        </a>
      )}

      {(previous || next) && (
        <div className={s.links}>
          {previous ? (
            <a href={previous.href} className={s.link}>
              <span>Previous</span>
              {previous.title}
            </a>
          ) : (
            <span className={`${s.link} ${s.empty}`} aria-hidden="true" />
          )}

          {next ? (
            <a href={next.href} className={`${s.link} ${s.next}`}>
              <span>Next</span>
              {next.title}
            </a>
          ) : (
            <span className={`${s.link} ${s.empty}`} aria-hidden="true" />
          )}
        </div>
      )}
    </aside>
  );
}
