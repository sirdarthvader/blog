export default function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="mb-6 inline-flex font-mono text-sm text-muted no-underline hover:text-heading">
      {children}
    </a>
  );
}
