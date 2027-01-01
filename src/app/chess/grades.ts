// How each verdict looks and reads, everywhere it is shown.
import type { Theme } from '@/lib/chess/review/coach';
import type { Grade } from '@/lib/chess/review/grade';

/** `text` is for words on the dark page, `mark` for a spot of colour with white writing on it. */
export const GRADES: Record<Grade, { symbol: string; label: string; text: string; mark: string }> = {
  best: { symbol: '★', label: 'Best move', text: 'text-[#8fce93]', mark: '#2f7d43' },
  good: { symbol: '✓', label: 'Good move', text: 'text-[#8fce93]', mark: '#2f7d43' },
  inaccuracy: { symbol: '?!', label: 'Inaccuracy', text: 'text-[#e0c04a]', mark: '#7d5c00' },
  mistake: { symbol: '?', label: 'Mistake', text: 'text-[#ee8a62]', mark: '#b24d0e' },
  blunder: { symbol: '??', label: 'Blunder', text: 'text-[#ff8f78]', mark: '#c8371b' },
  missedMate: { symbol: '#', label: 'Missed checkmate', text: 'text-[#c9adf5]', mark: '#6d3fae' },
};

/** The habit that would have helped, for the summary after the game. */
export const HABITS: Record<Theme, string> = {
  missedMate: 'Before any check, look at all your checks and see if one is mate.',
  allowedMate: 'Before you let go of a piece, look at every check they would have.',
  stalemate: 'When you are far ahead, make sure their king can still move.',
  lostMaterial: 'Before you let go of a piece, ask what they can take.',
  missedMaterial: 'After each of their moves, look for pieces nothing protects.',
  position: 'When nothing is under attack, improve your worst piece.',
};
