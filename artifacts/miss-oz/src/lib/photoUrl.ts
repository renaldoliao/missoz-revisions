import { IMAGE_SIZES } from './imageSizes';
/** Photos come from two places: the site's own /images folder, and photos the owner
 * uploaded from the dashboard (kept in Google Drive, shown through Google's image server). */
const UPLOADED = /^https:\/\/lh3\.googleusercontent\.com\//;

export const isUploaded = (src: string) => UPLOADED.test(src);

/** Ask Google's image server for a copy no wider than `width`; site images are returned as they are. */
export const sized = (src: string, width: number) => (isUploaded(src) ? `${src}=w${width}` : src);

/** Full address for an <img>: uploaded or absolute photos as they are, site images under the app's base path. */
export const assetUrl = (src: string) =>
  /^(https?:|data:)/.test(src) ? src : `${import.meta.env.BASE_URL}${src.replace(/^\//, '')}`;

/** For the site's own photos: a list of the smaller copies (made by scripts/make-image-sizes.py)
 * plus the original, so each phone or computer downloads the smallest one that still looks
 * sharp at the size it's shown. Returns undefined for uploaded photos and photos without copies. */
export const localSrcSet = (src: string): string | undefined => {
  if (/^(https?:|data:)/.test(src)) return undefined;
  const key = src.replace(/^\//, '');
  const sizes = IMAGE_SIZES[key];
  if (!sizes) return undefined;
  const [full, ...copies] = sizes;
  const base = key.replace(/^images\//, 'images/sized/').replace(/\.webp$/, '');
  return [...copies.map((w) => `${assetUrl(`${base}-${w}.webp`)} ${w}w`), `${assetUrl(key)} ${full}w`].join(', ');
};
