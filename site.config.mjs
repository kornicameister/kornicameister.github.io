// The only place that knows the public address. A custom domain changes this value (and adds a CNAME file).
export const SITE = 'https://kornicameister.github.io';

// Background layers for the page and the hero band: any of grain, dots, hatch, vignette, frame
// (space-separated, empty string for none). See docs/assets.md.
export const BACKGROUND = 'grain vignette';

// /cv behaviour switches. Defaults differ from the original CV site in these three places
// (see docs/cv-behaviour.md); flip a value to get the original behaviour back.
// 1. Phones: a sticky section strip (true) instead of no navigation (false).
export const CV_MOBILE_STRIP = true;
// 2. While scrolling, rewrite the current history entry ('replace') or add one per section ('push').
export const CV_HISTORY_MODE = 'replace';
// 3. Hash on load: scroll once, deterministically ('deterministic') or after 100 ms, smoothly ('legacy').
export const CV_HASH_LOAD = 'deterministic';

// Keep /cv out of search engines. true until the cut-over: the page carries <meta name="robots" content="noindex"> and is left
// out of sitemap.xml. At the cut-over the owner sets it to false: the tag goes and the page is listed. See docs/cut-over.md.
export const CV_NOINDEX = false;

// Optional section on /me. Off: it does not render and its navigation item and graph node disappear.
export const SHOW_CONSULTING = false;

// Navigation on every page at 1100 px and wider: 'rail' (a plain list in the left gutter with a small node graph)
// or 'brain-left' (the default: a diagram of nodes inside a brain outline, floating at the left of the viewport; the landing page has a large one). Node data: src/lib/brain.ts.
// Below 1100 px both use the sticky section strip.
export const NAV_LAYOUT = 'brain-left';

// Brain effects (brain navigation only, 76 rem and wider; nothing on phones):
// 'off'  - none.
// 'glow' - a soft halo around the current and hovered node and a very faint one on the outline.
// 'full' - the halo plus a short pulse that travels along an edge every few seconds and lights the node it reaches.
// CSS only. Under prefers-reduced-motion the pulses are not drawn at all; the static halo stays.
/** @type {'off' | 'glow' | 'full'} */
export const BRAIN_FX = 'full';

// Shown in the header on every page. The links are always these exact addresses (no tracking parameters). The quote
// comes from the real CV data (src/data/cv.json) when it is present; builds without it use the text below, because
// the CV data is then the synthetic fixture and must not leak into the pages.
export const PROFILE = {
  quote: 'Every complex structure needs an architect',
  links: [
    {
      key: 'github',
      label: 'GitHub',
      href: 'https://github.com/kornicameister',
    },
    {
      key: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/tomasz-tr%C4%99bski/',
    },
  ],
};

// Body text of blog posts: 'steady' (current size, tighter) or 'open' (larger, more air). Tokens: src/styles/tokens.css.
// To try the other one live, set <html data-type="..."> in DevTools. See docs/typography.md.
/** @type {'steady' | 'open'} */
export const TYPE_PRESET = 'open';

// /me as a journey: one section at a time, driven by the URL fragment, previous/next links, the brain nodes and the
// arrow/Home/End keys. The HTML always holds every section; a small script marks one as current and CSS hides the
// rest. Off: the normal scroll layout. Without JavaScript and in print the page is the normal layout too.
// See docs/journey.md.
export const ME_JOURNEY = true;
