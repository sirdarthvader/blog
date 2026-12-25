export default function FormattedDate({ date }: { date: Date }) {
  const formatted = date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  return <time dateTime={date.toISOString()}>{formatted}</time>;
}
