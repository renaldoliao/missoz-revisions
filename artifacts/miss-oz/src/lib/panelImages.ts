import { createContext, useContext, useEffect, useState } from 'react';

/** Menu tabs that aren't showing don't download their photos while the first screen is loading.
 * They start downloading as soon as the visitor does anything (scrolls, touches, clicks, types,
 * or points at a menu tab), or 2.5 seconds after the page has loaded, whichever comes first.
 * A visitor has to scroll down to the menu before opening a tab, so the photos are ready by then.
 * The tab that is showing always loads its photos straight away. */
export const PanelImagesContext = createContext(true);
export const usePanelImages = () => useContext(PanelImagesContext);

const SETTLE_MS = 2500;
const ENGAGE = ['scroll', 'wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

let ready = false;
const listeners = new Set<() => void>();
function markReady() {
  if (ready) return;
  ready = true;
  listeners.forEach((fn) => fn());
  listeners.clear();
}
if (typeof window !== 'undefined') {
  const onLoad = () => window.setTimeout(markReady, SETTLE_MS);
  if (document.readyState === 'complete') onLoad();
  else window.addEventListener('load', onLoad, { once: true });
  ENGAGE.forEach((type) => window.addEventListener(type, markReady, { once: true, passive: true, capture: true }));
}

/** Call when the visitor shows interest in the menu (e.g. points at a tab). */
export const preloadMenuImages = markReady;

/** true once hidden menu tabs may download their photos. */
export function usePageSettled(): boolean {
  const [settled, setSettled] = useState(ready);
  useEffect(() => {
    if (ready) { setSettled(true); return; }
    const fn = () => setSettled(true);
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }, []);
  return settled;
}
