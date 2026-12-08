/** Photos come from two places: the site's own /images folder, and photos the owner
 * uploaded from the dashboard (kept in Google Drive, shown through Google's image server). */
const UPLOADED = /^https:\/\/lh3\.googleusercontent\.com\//;

export const isUploaded = (src: string) => UPLOADED.test(src);

/** Ask Google's image server for a copy no wider than `width`; site images are returned as they are. */
export const sized = (src: string, width: number) => (isUploaded(src) ? `${src}=w${width}` : src);

/** Full address for an <img>: uploaded or absolute photos as they are, site images under the app's base path. */
export const assetUrl = (src: string) =>
  /^(https?:|data:)/.test(src) ? src : `${import.meta.env.BASE_URL}${src.replace(/^\//, '')}`;
