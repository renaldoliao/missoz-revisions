// Seasonal "patches" for the website. Each theme only adds decorations on top of the normal look,
// and switches itself on and off by date. Nothing here changes the normal site.
//
// To add a new season later (New Year, Thanksgiving, July 4th, Lunar New Year...):
//   1. copy the christmas entry below, give it a new id and dates
//   2. pick its colors and decorations
//   3. add any extra styles under html[data-season="<id>"] in styles/seasons.css
// To switch every season off at once, set SEASONS_ENABLED to false.

export const SEASONS_ENABLED = true;

export type Theme = {
  id: string;
  name: string;
  /** true when the theme should show on this Portland date (month 1-12, day 1-31) */
  when: (month: number, day: number, year: number) => boolean;
  /** colors for the little flag banners */
  bunting: string[];
  /** the two alternating colors of the light-bulb border */
  bulbs: { a: string; b: string };
  /** something gently falling over the big homepage photo */
  particles?: { kind: 'snow'; count: number };
  /** small ornament on both ends of the dark strip under the homepage photo */
  ribbonOrnament?: 'holly';
  /** a draped string of lights hung across a few sections */
  garland?: { colors: string[] };
  /** an extra phrase added to the scrolling band under the photo */
  bandLine?: string;
  /** light snow drifting down the whole page, not just the photo */
  pageSnow?: boolean;
  /** baubles hanging from the top of the homepage photo */
  ornaments?: string[];
  /** snow piled on the striped awnings and on top of the footer */
  snowCaps?: boolean;
};

export const THEMES: Theme[] = [
  {
    id: 'christmas',
    name: 'Christmas',
    when: (m, d) => m === 12 || (m === 1 && d <= 6),
    bunting: ['#B3263A', '#2F6B4F', 'var(--gold-hi)', 'var(--cream-hi)', '#C93446', '#3E7F5E'],
    bulbs: { a: '#E0485A', b: '#3E9A63' },
    particles: { kind: 'snow', count: 44 },
    ribbonOrnament: 'holly',
    garland: { colors: ['#E0485A', '#E3B44C', '#3E9A63', '#F2E1C2'] },
    bandLine: 'Merry & Bright',
    pageSnow: true,
    ornaments: ['#B3263A', '#E3B44C', '#2F6B4F', '#C93446', '#F2E1C2', '#B3263A', '#3E7F5E'],
    snowCaps: true,
  },
];
