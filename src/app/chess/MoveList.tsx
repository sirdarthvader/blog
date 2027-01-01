import { useEffect, useRef } from 'react';
import { hasLesson, type GradedMove } from '@/lib/chess/review/grade';
import type { Ply } from '@/lib/chess/review/pgn';
import { GRADES } from './grades';

type Props = {
  plies: readonly Ply[];
  graded: readonly GradedMove[];
  /** Number of moves played on the board. */
  current: number;
  firstNumber: number;
  blackStarts: boolean;
  onSelect: (index: number) => void;
};

export default function MoveList({ plies, graded, current, firstNumber, blackStarts, onSelect }: Props) {
  const list = useRef<HTMLDivElement>(null);
  const active = useRef<HTMLButtonElement>(null);

  // Scroll the list only. scrollIntoView would drag the whole page along.
  useEffect(() => {
    const [box, move] = [list.current, active.current];
    if (!box || !move) return;
    const top = move.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top > box.scrollTop + box.clientHeight - 40) box.scrollTop = top - box.clientHeight / 2;
  }, [current]);

  const offset = blackStarts ? 1 : 0;
  return (
    <div
      ref={list}
      className="grid max-h-72 grid-cols-[2.5rem_1fr_1fr] items-center overflow-y-auto border-t border-line pt-2 tabular-nums"
    >
      {blackStarts && (
        <>
          <span className="text-muted">{firstNumber}.</span>
          <span>…</span>
        </>
      )}
      {plies.map((ply, i) => {
        const grade = graded[i]?.grade;
        const isCurrent = current === i + 1;
        const slot = i + offset;
        return [
          slot % 2 === 0 && (
            <span key={`n${i}`} className="text-muted">
              {firstNumber + slot / 2}.
            </span>
          ),
          <button
            key={i}
            type="button"
            ref={isCurrent ? active : undefined}
            onClick={() => onSelect(i + 1)}
            aria-current={isCurrent ? 'step' : undefined}
            className="flex min-h-9 cursor-pointer items-center gap-1.5 rounded-sm px-2 text-left hover:bg-code focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent aria-[current]:bg-[#2b2a22] aria-[current]:font-semibold aria-[current]:text-heading"
          >
            {ply.san}
            {grade && hasLesson(grade) && (
              <span title={GRADES[grade].label} className={`font-bold ${GRADES[grade].text}`}>
                {GRADES[grade].symbol}
              </span>
            )}
          </button>,
        ];
      })}
    </div>
  );
}
