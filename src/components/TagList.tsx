export default function TagList({ tags }: { tags: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {tags.map((tag) => (
        <li key={tag}>
          <a
            href={`/tags/${encodeURIComponent(tag)}/`}
            className="inline-flex min-h-[1.55rem] items-center rounded-full border border-accent/38 bg-accent/14 px-[0.45rem] pt-[0.16rem] pb-[0.2rem] font-mono text-xs leading-none text-accent no-underline hover:border-accent/68 hover:bg-accent/24 hover:text-[#ffe86d]"
          >
            #{tag}
          </a>
        </li>
      ))}
    </ul>
  );
}
