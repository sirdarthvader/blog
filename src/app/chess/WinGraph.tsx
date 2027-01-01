// The whole game at a glance: up is good for you. Click to jump there.
type Props = {
  /** Your winning chances after each move, from the start position on. */
  chances: readonly number[];
  total: number;
  current: number;
  marks: { index: number; color: string }[];
  onSelect: (index: number) => void;
};

export default function WinGraph({ chances, total, current, marks, onSelect }: Props) {
  const x = (index: number) => (index / Math.max(1, total)) * 100;
  const points = chances.map((chance, i) => `${x(i)},${100 - chance}`);
  const jump = (event: React.MouseEvent) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    onSelect(Math.max(0, Math.min(total, Math.round(((event.clientX - left) / width) * total))));
  };
  return (
    // The buttons and the move list do the same job from the keyboard.
    <div
      onClick={jump}
      role="img"
      aria-label="Graph of your winning chances during the game"
      className="relative mt-3.5 h-18 cursor-pointer rounded-sm bg-[#242424]"
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="block size-full" aria-hidden="true">
        {points.length > 1 && (
          <polygon
            className="fill-illustration/75"
            points={`0,100 ${points.join(' ')} ${x(points.length - 1)},100`}
          />
        )}
        <line x1={0} x2={100} y1={50} y2={50} stroke="#c4c4c4" strokeOpacity={0.5} strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />
        <line x1={x(current)} x2={x(current)} y1={0} y2={100} className="stroke-accent" strokeWidth={2} vectorEffect="non-scaling-stroke" />
      </svg>
      {marks.map(({ index, color }) => (
        <span
          key={index}
          className="absolute size-3 -translate-1/2 rounded-full border-2 border-white"
          style={{
            left: `${x(index)}%`,
            top: `${Math.min(90, Math.max(10, 100 - (chances[index] ?? 50)))}%`,
            background: color,
          }}
        />
      ))}
    </div>
  );
}
