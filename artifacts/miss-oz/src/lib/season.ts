// Holiday look: on automatically from Dec 1 to Jan 6 (Portland time), off the rest of the year.
// Preview any time with ?holiday=on or ?holiday=off in the address.
function portlandMonthDay(now: Date): [number, number] {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value || 0);
  return [get('month'), get('day')];
}

export function isHolidaySeason(now = new Date()): boolean {
  try {
    const q = new URLSearchParams(window.location.search).get('holiday');
    if (q === 'on') return true;
    if (q === 'off') return false;
  } catch { /* no window */ }
  const [m, d] = portlandMonthDay(now);
  return m === 12 || (m === 1 && d <= 6);
}

export const HOLIDAY = isHolidaySeason();
if (typeof document !== 'undefined') document.documentElement.classList.toggle('holiday', HOLIDAY);
