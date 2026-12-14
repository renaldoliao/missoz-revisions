import { SEASONS_ENABLED, THEMES, type Theme } from './themes';

function portlandDate(now: Date): [number, number, number] {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value || 0);
  return [get('month'), get('day'), get('year')];
}

/** Which seasonal patch is showing right now, or null for the normal look.
 *  Preview any season with ?season=christmas, or the normal look with ?season=off. */
export function pickSeason(now = new Date()): Theme | null {
  try {
    const q = new URLSearchParams(window.location.search).get('season');
    if (q === 'off') return null;
    if (q) return THEMES.find((t) => t.id === q) || null;
  } catch { /* not in a browser */ }
  if (!SEASONS_ENABLED) return null;
  const [m, d, y] = portlandDate(now);
  return THEMES.find((t) => t.when(m, d, y)) || null;
}

export const SEASON = pickSeason();

if (typeof document !== 'undefined') {
  const root = document.documentElement;
  if (SEASON) {
    root.dataset.season = SEASON.id;
    root.style.setProperty('--season-bulb-a', SEASON.bulbs.a);
    root.style.setProperty('--season-bulb-b', SEASON.bulbs.b);
  }
}
