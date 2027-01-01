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

/** The quote for the header (from the CV data, the configured text if it is empty) and the profile links. */
export function loadProfile(): Profile {
  const cv = loadCv();
  return {
    quote: cv.quote || PROFILE.quote,
    links: PROFILE.links,
  };
}
