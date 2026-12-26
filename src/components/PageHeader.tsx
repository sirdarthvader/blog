// The small title and summary at the top of the list pages (Writing, Notes, Projects, Tags...).
export default function PageHeader({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <header className="mb-10">
      <h1 className="mb-2 text-xl font-medium text-heading">{title}</h1>
      <p className="text-md text-muted">{children}</p>
    </header>
  );
}
