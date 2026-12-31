// The only place that knows the public address. A custom domain changes this value (and adds a CNAME file).
export const SITE = 'https://kornicameister.github.io';

// Background layers for the page and the hero band: any of grain, dots, hatch, vignette, frame
// (space-separated, empty string for none). See docs/assets.md.
export const BACKGROUND = 'grain vignette';

// Shows the background combinations as samples at the end of /me. Temporary: set to false once chosen.
export const SHOW_BACKGROUND_PREVIEW = false;

// /cv behaviour switches. Defaults differ from the original CV site in these three places
// (see docs/cv-behaviour.md); flip a value to get the original behaviour back.
// 1. Phones: a sticky section strip (true) instead of no navigation (false).
export const CV_MOBILE_STRIP = true;
// 2. While scrolling, rewrite the current history entry ('replace') or add one per section ('push').
export const CV_HISTORY_MODE = 'replace';
// 3. Hash on load: scroll once, deterministically ('deterministic') or after 100 ms, smoothly ('legacy').
export const CV_HASH_LOAD = 'deterministic';

// Optional section on /me. Off: it does not render and its navigation item and graph node disappear.
export const SHOW_CONSULTING = false;
