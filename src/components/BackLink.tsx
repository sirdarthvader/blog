import s from './BackLink.module.css';

export default function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className={s.backLink}>
      {children}
    </a>
  );
}
