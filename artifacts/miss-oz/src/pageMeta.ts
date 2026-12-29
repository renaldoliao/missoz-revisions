export type PageMeta = {
  title: string;
  description: string;
};

export const NOT_FOUND_META: PageMeta = {
  title: 'Page Not Found | Miss Oz Ice Cream & Dessert Cafe',
  description: "We couldn't find that page. Return home or browse the Miss Oz menu.",
};

export const PUBLIC_ORIGIN = 'https://www.missozicecream.com';

export const PAGE_META: Record<string, PageMeta> = {
  '/': {
    title: 'Handmade Ice Cream & Desserts in Portland | Miss Oz',
    description: "Discover handmade ice cream, croffles and sundaes in Portland's Pearl District. Explore our seasonal flavors and menu, or order for delivery.",
  },
  '/about': {
    title: 'About Us | Miss Oz Ice Cream & Dessert Cafe',
    description: 'Read the story of Miss Oz Ice Cream and Dessert Cafe and meet Oz in Portland’s Pearl District.',
  },
  '/wholesale': {
    title: 'Wholesale | Miss Oz Ice Cream & Dessert Cafe',
    description: 'Explore handmade ice cream and dessert wholesale options from Miss Oz in the Pearl District, Portland, and ask about becoming a partner.',
  },
  '/events': {
    title: 'Events | Miss Oz Ice Cream & Dessert Cafe',
    description: 'Plan an event with Miss Oz Ice Cream and Dessert Cafe in the Pearl District, Portland, and send an event inquiry.',
  },
  '/contact': {
    title: 'Contact | Miss Oz Ice Cream & Dessert Cafe',
    description: 'Contact Miss Oz Ice Cream and Dessert Cafe in the Pearl District, Portland, or leave a note in our guestbook.',
  },
  '/accessibility': {
    title: 'Accessibility | Miss Oz Ice Cream & Dessert Cafe',
    description: 'How the Miss Oz website works with keyboards, screen readers and reduced motion, and how to reach us if something is hard to use.',
  },
};

export const SEO_ROUTES = Object.keys(PAGE_META);