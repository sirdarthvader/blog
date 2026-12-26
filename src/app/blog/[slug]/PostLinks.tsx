import type { BlogPost } from '@/lib/content';
import { getBacklinks, getParts } from '@/lib/links';

const heading = 'mb-2 text-base font-medium text-heading';

/** Where to go after a post: the next one in its set, and the pages that link here. */
export default function PostLinks({ post, parent }: { post: BlogPost; parent?: BlogPost }) {
  const parts = parent ? getParts(parent.id) : [];
  const next = parts[parts.findIndex((part) => part.id === post.id) + 1];
  // Left out: pages already listed on this one, as the parent, the next post or the post's own parts.
  const shown = [parent, next, ...getParts(post.id)].map((item) => item && `/blog/${item.id}/`);
  const backlinks = getBacklinks(`/blog/${post.id}/`).filter((page) => !shown.includes(page.path));

  if (!parent && backlinks.length === 0) return null;
  return (
    <nav className="mt-12 flex flex-col gap-8 border-t border-line pt-8 text-md" aria-label="Related posts">
      {parent && (
        <div>
          <h2 className={heading}>{next ? 'Next' : 'That was the last one'}</h2>
          {next && (
            <p className="mb-1">
              <a href={`/blog/${next.id}/`}>{next.data.title}</a>
            </p>
          )}
          <p className="text-muted">
            {next ? 'Or see all of ' : 'See all of '}
            <a href={`/blog/${parent.id}/`}>{parent.data.title}</a>
          </p>
        </div>
      )}
      {backlinks.length > 0 && (
        <div>
          <h2 className={heading}>Pages that link here</h2>
          <ul className="flex flex-col gap-1">
            {backlinks.map((page) => (
              <li key={page.path}>
                <a href={page.path}>{page.title}</a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
}
