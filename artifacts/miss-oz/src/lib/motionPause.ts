import { useSyncExternalStore } from 'react';

/**
 * One switch that stops everything that moves on its own: the homepage slideshow,
 * snow, the blinking frame lights, garland glow, bunting sway and the About videos.
 * It is remembered on this device, so it stays off on every page and on later visits.
 * The page head applies the remembered choice before anything is drawn (index.html).
 */
const KEY = 'miss-oz-motion-paused';

function readStored() {
  try {
    return window.localStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

let paused = typeof window !== 'undefined' && readStored();
const listeners = new Set<() => void>();

function apply() {
  if (typeof document !== 'undefined') document.documentElement.classList.toggle('motion-paused', paused);
}
apply();

export function setMotionPaused(next: boolean) {
  paused = next;
  try {
    window.localStorage.setItem(KEY, next ? '1' : '0');
  } catch {
    /* private browsing: the choice still holds for this page */
  }
  apply();
  listeners.forEach((listener) => listener());
}

export function useMotionPaused() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => paused,
    () => false,
  );
}
