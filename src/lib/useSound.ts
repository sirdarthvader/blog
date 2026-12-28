'use client';
import { useSyncExternalStore } from 'react';

// Whether this visitor wants sound, remembered between visits.
const KEY = 'sound';
const listeners = new Set<() => void>();
let on: boolean | undefined;

function isOn() {
  if (on === undefined) {
    try {
      on = localStorage.getItem(KEY) !== 'off';
    } catch {
      on = true;
    }
  }
  return on;
}

function setOn(next: boolean) {
  on = next;
  try {
    localStorage.setItem(KEY, next ? 'on' : 'off');
  } catch {
    // Storage is blocked, so the choice lasts until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useSound() {
  return [useSyncExternalStore(subscribe, isOn, () => true), setOn] as const;
}

let context: AudioContext | undefined;

/** A drop falling in water: two short notes that slide down. A bigger `size` sounds deeper. */
export function plop(size = 1) {
  if (!isOn()) return;
  try {
    context ??= new AudioContext();
    void context.resume();
    for (const [delay, pitch, volume] of [
      [0, 520, 0.12],
      [0.07, 760, 0.05],
    ]) {
      const start = context.currentTime + 0.01 + delay;
      const note = context.createOscillator();
      const gain = context.createGain();
      note.frequency.setValueAtTime(pitch / size, start);
      note.frequency.exponentialRampToValueAtTime((pitch / size) * 0.38, start + 0.09);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.17);
      note.connect(gain).connect(context.destination);
      note.start(start);
      note.stop(start + 0.19);
    }
  } catch {
    // No sound in this browser. The ripple still shows.
  }
}
