// The small title and summary at the top of the list pages (Writing, Notes, Projects, Tags...).
export default function PageHeader({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <header style={{ marginBottom: '2.5rem' }}>
      <h1 style={{ fontSize: '1.25rem', fontWeight: 500, marginBottom: '0.5rem', color: 'var(--text-heading)' }}>
        {title}
      </h1>
      <p style={{ color: 'var(--text-nav)', fontSize: '0.9375rem' }}>{children}</p>
    </header>
  );
}
