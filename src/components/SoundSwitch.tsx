'use client';
import { useSound } from '@/lib/useSound';

export default function SoundSwitch() {
  const [on, setOn] = useSound();
  return (
    <button
      type="button"
      className="cursor-pointer underline decoration-[#555] underline-offset-[2.5px] hover:decoration-muted"
      onClick={() => setOn(!on)}
    >
      {on ? 'Turn sound off' : 'Turn sound on'}
    </button>
  );
}
