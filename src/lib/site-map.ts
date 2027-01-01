/**
 * The one list of pages and their sections. The map (brain), the chips on phones and the plain-text navigation
 * are all rendered from `buildSiteMap`, so they cannot disagree. A page that is not listed here has no map.
 */
export type PageId = 'home' | 'me' | 'cv' | 'blog';

export interface MapPage {
  id: PageId;
  label: string;
  /** The real path, with leading and trailing slash. */
  href: string;
}

export interface MapSection {
  /** The id of the element on the page; the link is `#id`. */
  id: string;
  label: string;
  /** Only shown when the switch of that name in site.config.mjs is on. */
  optional?: 'consulting';
}

export interface MapOptions {
  consulting: boolean;
}

/** One node of the map: a page (a path) or a section of the current page (a fragment). */
export interface MapLink {
  /** Unique in one map: pages are `page-<id>`, so the Blog page and the Blog section of /me do not collide. */
  id: string;
  label: string;
  href: string;
  kind: 'page' | 'section';
  /** The page being shown. Sections are never current here; the scripts mark the section in view. */
  current: boolean;
}

export interface SiteMapModel {
  current: PageId;
  pages: MapLink[];
  sections: MapLink[];
}

export const PAGES: readonly MapPage[] = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'me', label: 'Me', href: '/me/' },
  { id: 'cv', label: 'CV', href: '/cv/' },
  { id: 'blog', label: 'Blog', href: '/blog/' },
];

const SECTIONS: Partial<Record<PageId, readonly MapSection[]>> = {
  me: [
    { id: 'human', label: 'Human' },
    { id: 'code', label: 'Code' },
    { id: 'proud', label: 'Proud' },
    { id: 'focus', label: 'Focus' },
    { id: 'consulting', label: 'Consulting', optional: 'consulting' },
    { id: 'blog', label: 'Blog' },
    { id: 'contact', label: 'Contact' },
  ],
  cv: [
    { id: 'experience', label: 'Experience' },
    { id: 'certs', label: 'Certifications' },
    { id: 'skills', label: 'Skills' },
    { id: 'education', label: 'Education' },
  ],
};

export function sectionsOf(page: PageId, options: MapOptions): MapSection[] {
  return (SECTIONS[page] ?? []).filter(
    (section) => section.optional === undefined || options[section.optional],
  );
}

export function buildSiteMap(
  current: PageId,
  options: MapOptions,
): SiteMapModel {
  return {
    current,
    pages: PAGES.map((page): MapLink => ({
      id: `page-${page.id}`,
      label: page.label,
      href: page.href,
      kind: 'page',
      current: page.id === current,
    })),
    sections: sectionsOf(current, options).map(({ id, label }): MapLink => ({
      id,
      label,
      href: `#${id}`,
      kind: 'section',
      current: false,
    })),
  };
}
