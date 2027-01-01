// The buttons and tabs the chess pages share, and the board-beside-words layout.
const focus = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';
const button = `min-h-11 cursor-pointer rounded-sm px-4 disabled:cursor-default disabled:opacity-40 ${focus}`;

type ButtonProps = React.ComponentProps<'button'>;

export const MainButton = ({ className = '', ...props }: ButtonProps) => (
  <button type="button" className={`${button} bg-accent font-semibold text-[#161611] ${className}`} {...props} />
);

export const PlainButton = ({ className = '', ...props }: ButtonProps) => (
  <button type="button" className={`${button} border border-[#6a6a6a] text-heading ${className}`} {...props} />
);

type TabsProps<T extends string> = {
  label: string;
  tabs: { key: T; name: string }[];
  current: T;
  onPick: (key: T) => void;
};

export function Tabs<T extends string>({ label, tabs, current, onPick }: TabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-x-6">
      {tabs.map(({ key, name }) => (
        <button
          key={key}
          type="button"
          aria-pressed={key === current}
          onClick={() => onPick(key)}
          className={`min-h-11 cursor-pointer text-muted decoration-accent decoration-2 underline-offset-[6px] hover:text-heading aria-pressed:text-heading aria-pressed:underline ${focus}`}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

/** Steps through moves. The middle button is whatever the page needs. */
export function Stepper({
  current,
  total,
  onStep,
  children,
}: {
  current: number;
  total: number;
  onStep: (index: number) => void;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-3.5 flex justify-center gap-2.5">
      <PlainButton aria-label="Previous move" disabled={current === 0} onClick={() => onStep(current - 1)}>
        ←
      </PlainButton>
      {children}
      <PlainButton aria-label="Next move" disabled={current === total} onClick={() => onStep(current + 1)}>
        →
      </PlainButton>
    </div>
  );
}

/**
 * On wide screens the board stays in view while the words scroll.
 * It is never so tall that the buttons under it fall off the screen.
 */
export const BoardAndWords = ({ board, children }: { board: React.ReactNode; children: React.ReactNode }) => (
  <div className="grid items-start gap-x-[clamp(2rem,5vw,4.5rem)] gap-y-7 min-[821px]:grid-cols-[minmax(0,min(37rem,max(20rem,100dvh-20rem)))_minmax(0,1fr)]">
    <div id="board" className="min-[821px]:sticky min-[821px]:top-6">
      {board}
    </div>
    <div className="max-w-[35rem] leading-normal">{children}</div>
  </div>
);

/** On a phone the words are under the board, so starting something down there can leave the board off the screen. */
export const showBoard = () => document.getElementById('board')?.scrollIntoView({ block: 'nearest' });
