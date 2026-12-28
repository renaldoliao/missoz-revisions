import { createRoot } from 'react-dom/client';

import './seasons';
import App from './App';

import './index.css';
import './styles/postcard-mobile.css';
import './styles/home-mobile.css';
import './styles/forms-mobile.css';
import './styles/interactions-mobile.css';
import './styles/background-flat.css';
import './styles/hero-tidy.css';
import './styles/seasons.css';

const root = document.getElementById('root')!;

type EarlyKey = { s: string; n: number; sel: string };
type EarlyTaps = {
  taps: EarlyKey[];
  values: { k: EarlyKey; value: string }[];
  find: (k: EarlyKey, scope: Element) => Element | null;
};

/** Carry out taps and typing that happened on the saved page before the site started
 * (noted by the small script in the page head, see scripts/prerender.mjs). */
function replayEarlyTaps() {
  const early = (window as unknown as { __MISSOZ_EARLY__?: EarlyTaps }).__MISSOZ_EARLY__;
  if (!early || (!early.taps.length && !early.values.length)) return;
  let tries = 0;
  const run = () => {
    const missing = [...early.taps, ...early.values.map((x) => x.k)].some((k) => !early.find(k, root));
    if (missing && tries++ < 30) { setTimeout(run, 100); return; }
    for (const { k, value } of early.values) {
      const el = early.find(k, root) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;
      if (!el) continue;
      const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value')?.set;
      setter?.call(el, value);
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    for (const k of early.taps) (early.find(k, root) as HTMLElement | null)?.click();
    early.taps.length = 0;
    early.values.length = 0;
  };
  run();
}

const start = () => {
  createRoot(root).render(<App />);
  // wait until the site has replaced the saved page, then carry out any early taps
  const waitForSite = (n = 0) => {
    if (!root.querySelector(':scope > [data-prerender]') && root.firstElementChild) replayEarlyTaps();
    else if (n < 100) requestAnimationFrame(() => waitForSite(n + 1));
  };
  requestAnimationFrame(() => waitForSite());
};

// Pages saved at publish time already show the finished page (see scripts/prerender.mjs).
// Let the browser paint it first, then start the site, which takes over with the same content.
if (root.querySelector('[data-prerender]')) {
  requestAnimationFrame(() => setTimeout(start, 0));
} else {
  start();
}
