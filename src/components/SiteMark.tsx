import s from './SiteMark.module.css';

export default function SiteMark() {
  return (
    <svg className={s.svg} viewBox="0 0 64 64" role="img" aria-labelledby="site-mark-title">
      <title id="site-mark-title">Ashish Nandan Singh home</title>
      <rect className={s.bg} x="4" y="4" width="56" height="56" rx="6" />
      <rect className={s.frame} x="9" y="9" width="46" height="46" rx="3" />

      <g className={s.border} aria-hidden="true">
        <path d="M16 12l4 6l4-6" />
        <path d="M28 12l4 6l4-6" />
        <path d="M40 12l4 6l4-6" />
        <path d="M16 52l4-6l4 6" />
        <path d="M28 52l4-6l4 6" />
        <path d="M40 52l4-6l4 6" />
        <path d="M12 18l6 4l-6 4" />
        <path d="M12 30l6 4l-6 4" />
        <path d="M46 22l6-4l-6-4" />
        <path d="M46 42l6-4l-6-4" />
      </g>

      <text className={s.text} x="32" y="39">
        AS
      </text>
      <path className={s.lotus} d="M25 44c4-8 10-8 14 0M32 43c-3-5-3-10 0-15c3 5 3 10 0 15z" />
    </svg>
  );
}
