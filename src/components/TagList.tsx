import s from './TagList.module.css';

export default function TagList({ tags }: { tags: string[] }) {
  return (
    <ul className={s.list}>
      {tags.map((tag) => (
        <li key={tag}>
          <a href={`/tags/${encodeURIComponent(tag)}/`} className={s.pill}>
            #{tag}
          </a>
        </li>
      ))}
    </ul>
  );
}
