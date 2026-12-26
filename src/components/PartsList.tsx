import { getParts } from '@/lib/links';

/** The posts inside a bigger post, each with its one-line description. */
export default function PartsList({ of }: { of: string }) {
  return (
    <div className="my-8 border-t border-line">
      {getParts(of).map((post) => (
        <a key={post.id} href={`/blog/${post.id}/`} className="group block border-b border-line py-4 no-underline">
          <span className="block font-medium text-heading group-hover:underline">{post.data.title}</span>
          <span className="block text-md leading-relaxed text-muted">{post.data.description}</span>
        </a>
      ))}
    </div>
  );
}
