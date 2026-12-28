import { useEffect, useState } from 'react';

/** Google Apps Script web app backed by the "Miss Oz Database" Google Sheet.
 * The owner dashboard edits the Menu tab; the site reads it here and drops every
 * form submission into the Submissions tab. */
export const SHEET_URL =
  'https://script.google.com/macros/s/AKfycbxPTWzjiRnBtDICxlG5LVedfBZfcUXFNmv-8uEF3J011h9PR8PpC9M7-BKnA-fkcZlZWA/exec';

/** Category names exactly as the dashboard writes them. */
export type SheetCategory = 'Ice cream flavors' | 'Sundaes' | 'Croffles' | 'Cookies & desserts' | 'Drinks';

export type SheetMenuRow = { category: string; name: string; description: string; price: string; photo?: string; crop?: string; badge?: string };

/** A homepage slideshow photo chosen in the dashboard. */
export type HeroPhoto = { url: string; alt: string };

export type SiteData = { menu: SheetMenuRow[] | null; text: Record<string, string>; heroPhotos: HeroPhoto[] };

/** One fresh read of the Sheet per page load: the live menu and all website text.
 * Never cached, so what the owner saved is what the next visitor sees. */
let siteRequest: Promise<SiteData | null> | null = null;

function toSiteData(data: unknown): SiteData | null {
  const d = data as { ok?: unknown; menu?: unknown; text?: unknown; heroPhotos?: unknown } | null;
  if (!d || d.ok !== true) return null;
  const menu = Array.isArray(d.menu) && d.menu.length ? (d.menu as SheetMenuRow[]) : null;
  const text = d.text && typeof d.text === 'object' ? (d.text as Record<string, string>) : {};
  const heroPhotos = Array.isArray(d.heroPhotos)
    ? (d.heroPhotos as HeroPhoto[]).filter((p) => p && typeof p.url === 'string' && p.url.trim())
    : [];
  return { menu, text, heroPhotos };
}

/** The Sheet's data saved into the page when the site was published (see scripts/prerender.mjs).
 * The page draws with it at once; the fresh read below replaces it only if something changed. */
const embedded: SiteData | null =
  typeof window !== 'undefined' ? toSiteData((window as unknown as { __MISSOZ_SITE__?: unknown }).__MISSOZ_SITE__) : null;
const sameData = (a: SiteData | null, b: SiteData | null) => !!a && !!b && JSON.stringify(a) === JSON.stringify(b);

function readSite(url: string, ms: number): Promise<SiteData | null> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), ms);
  return fetch(url, { signal: controller.signal, cache: 'no-store' })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => toSiteData(data))
    .catch(() => null)
    .finally(() => window.clearTimeout(timer));
}

/** The page stays hidden (see index.html) until this settles, so nobody sees the built-in
 * wording swap to the owner's. Tries our fast edge copy first, then the Sheet directly. */
function loadSite(): Promise<SiteData | null> {
  if (!siteRequest) {
    siteRequest = readSite('/api/site', 3500)
      .then((d) => d ?? readSite(`${SHEET_URL}?action=site&_=${Date.now()}`, 5000))
      // if the Sheet can't be reached, keep the wording saved at publish time
      .then((d) => d ?? embedded)
      .finally(() => {
        document.documentElement.classList.remove('sheet-loading');
      });
  }
  return siteRequest;
}
// start the request as soon as the app loads, not when a section scrolls into view
if (typeof window !== 'undefined') void loadSite();

/** The Sheet's data once it arrives; null until then or if the Sheet can't be reached. */
export function useSiteData(): SiteData | null {
  const [data, setData] = useState<SiteData | null>(embedded);
  useEffect(() => {
    let alive = true;
    loadSite().then((d) => alive && setData((prev) => (sameData(prev, d) ? prev : d)));
    return () => {
      alive = false;
    };
  }, []);
  return data;
}

/** null until the Sheet answers (or if it is unreachable/empty): callers then keep the built-in menu. */
export function useSheetMenu(): SheetMenuRow[] | null {
  return useSiteData()?.menu ?? null;
}

const norm = (s: string) => s.replace(/[’']/g, '').trim().toLowerCase();

type Named = { name: string; note?: string; price?: string; seasonalLabel?: string; crop?: string; badgeKey?: string; upload?: string };

/** Apply the Sheet to one category: only dishes the owner has on the menu, in her order,
 * with her descriptions and prices. Dishes she added in the dashboard appear as new items. */
export function syncCategory<T extends Named>(
  base: T[],
  rows: SheetMenuRow[] | null,
  category: SheetCategory,
  makeNew: (row: SheetMenuRow) => T,
): T[] {
  if (!rows) return base;
  return rows
    .filter((row) => row.category === category && String(row.name).trim())
    .map((row) => {
      const match = base.find((item) => norm(item.name) === norm(String(row.name)));
      const description = String(row.description ?? '').trim();
      const price = String(row.price ?? '').trim() || undefined;
      const crop = String(row.crop ?? '').trim() || undefined;
      const badgeKey = String(row.badge ?? '').trim() || undefined;
      const upload = String(row.photo ?? '').trim() || undefined;   // photo uploaded in the dashboard, if any
      if (!match) return { ...makeNew(row), crop, badgeKey, upload };
      if (match.seasonalLabel && (!description || description === match.seasonalLabel)) return { ...match, price, crop, badgeKey, upload };
      return { ...match, note: description || match.note, price, crop, badgeKey, upload };
    });
}

/** Put photos in the same order as their dishes (the owner's order from the dashboard).
 * Photos with no matching dish keep their place after the matched ones. */
export function orderPhotos<P extends { caption: string }>(photos: P[], items: Named[]): P[] {
  const rank = (p: P) => {
    const i = items.findIndex((item) => norm(item.name) === norm(p.caption));
    return i === -1 ? Number.MAX_SAFE_INTEGER : i;
  };
  return photos.map((p, i) => ({ p, i })).sort((a, b) => rank(a.p) - rank(b.p) || a.i - b.i).map(({ p }) => p);
}

/** Swap in photos the owner uploaded: a dish with an upload shows it instead of its built-in photo,
 * and a dish with an upload but no built-in photo gets one added (in the dish order). */
export function withUploads<P extends { src: string; alt: string; caption: string }>(photos: P[], items: Named[]): P[] {
  const uploadFor = (caption: string) => items.find((item) => norm(item.name) === norm(caption))?.upload;
  const swapped = photos.map((p) => {
    const up = uploadFor(p.caption);
    return up ? { ...p, src: up, alt: `${p.caption}, photo from Miss Oz` } : p;
  });
  const extra = items
    .filter((item) => item.upload && !photos.some((p) => norm(p.caption) === norm(item.name)))
    .map((item) => ({ src: item.upload as string, alt: `${item.name}, photo from Miss Oz`, caption: item.name }) as unknown as P);
  return orderPhotos([...swapped, ...extra], items);
}

export type SubmissionType = 'cake' | 'wholesale' | 'event' | 'contact' | 'vote';

/** Save a form submission to the Sheet. Resolves true once the request has completed
 * (no-cors: the response can't be read, but the write is done when this resolves). */
export async function sendToSheet(sub: {
  type: SubmissionType;
  name?: string;
  email?: string;
  phone?: string;
  detail: string;
  note?: string;
}): Promise<boolean> {
  try {
    await fetch(SHEET_URL, {
      method: 'POST',
      mode: 'no-cors',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action: 'addSubmission', submission: { ...sub, source: 'website' } }),
    });
    return true;
  } catch {
    return false;
  }
}
