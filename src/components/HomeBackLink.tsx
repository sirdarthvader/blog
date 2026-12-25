export default function HomeBackLink() {
  return (
    <a
      href="/"
      style={{
        display: 'inline-flex',
        marginBottom: '1.5rem',
        color: 'var(--text-nav)',
        fontFamily: 'ui-monospace, monospace',
        fontSize: '0.875rem',
        textDecoration: 'none',
      }}
    >
      ← Home
    </a>
  );
}
