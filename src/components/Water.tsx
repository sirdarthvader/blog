'use client';
import { useRef, useState } from 'react';
import { plop } from '@/lib/useSound';
import s from './Water.module.css';

type Ripple = { id: number; x: number; y: number };

/** A see-through layer over drawn water. Poke it and it ripples and plops. */
export default function Water({ label, className }: { label: string; className: string }) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const count = useRef(0);

  function poke(event: React.MouseEvent<HTMLButtonElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    // A key press has no position, so it lands in the middle.
    const pressed = event.detail === 0;
    const ripple = {
      id: count.current++,
      x: pressed ? box.width / 2 : event.clientX - box.left,
      y: pressed ? box.height / 2 : event.clientY - box.top,
    };
    setRipples((ripples) => [...ripples.slice(-7), ripple]);
    plop();
  }

  return (
    <button type="button" aria-label={label} className={`absolute cursor-pointer overflow-hidden ${className}`} onClick={poke}>
      {ripples.map(({ id, x, y }) => (
        <span
          key={id}
          className={s.ripple}
          style={{ left: x, top: y }}
          // The second ring finishes last.
          onAnimationEnd={(event) =>
            event.pseudoElement === '::after' && setRipples((ripples) => ripples.filter((ripple) => ripple.id !== id))
          }
        />
      ))}
    </button>
  );
}
