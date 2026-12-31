import { PROFILE } from '../../site.config.mjs';
import { loadCv, socialLinks } from './cv';

export interface ProfileLink {
  key: string;
  label: string;
  href: string;
}

export interface Profile {
  quote: string;
  links: ProfileLink[];
}

/** The quote and the profile links for the header: the CV data when it is real, the configured defaults otherwise. */
export function loadProfile(): Profile {
  const { cv, isSample } = loadCv();
  if (isSample) return { quote: PROFILE.quote, links: PROFILE.links };
  const links = socialLinks(cv.social);
  return {
    quote: cv.quote || PROFILE.quote,
    links: links.length > 0 ? links : PROFILE.links,
  };
}
