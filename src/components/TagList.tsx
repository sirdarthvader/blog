import s from './TagList.module.css';

export default function TagList({ tags, linkable = true }: { tags: string[]; linkable?: boolean }) {
  return (
    <ul className={s.list}>
      {tags.map((tag) => (
        <li key={tag}>
          {linkable ? (
            <a href={`/tags/${encodeURIComponent(tag)}/`} className={s.pill}>
              #{tag}
            </a>
          ) : (
            <span className={s.pill}>#{tag}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
