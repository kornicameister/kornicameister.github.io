import { PROFILE } from '../../site.config.mjs';
import { loadCv } from './cv';

export interface ProfileLink {
  key: string;
  label: string;
  href: string;
}

export interface Profile {
  quote: string;
  links: ProfileLink[];
}

/** The quote for the header (the real CV data when present, the configured text otherwise) and the profile links. */
export function loadProfile(): Profile {
  const { cv, isSample } = loadCv();
  return {
    quote: (!isSample && cv.quote) || PROFILE.quote,
    links: PROFILE.links,
  };
}
