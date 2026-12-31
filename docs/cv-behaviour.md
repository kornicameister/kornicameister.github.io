# /cv behaviour

`/cv` follows the structure and behaviour of the earlier CV site: a full-height hero first (portrait slot, name, role, divider, italic quote, summary, GitHub and LinkedIn links), then Experience (timeline with an exclusive accordion), Certifications, Skills and Education. A fixed dot rail on the right marks the section in view. The look comes from the shared design tokens, header and footer.

## Data

`src/lib/cv.ts` reads `src/data/cv.json` (generated from the CV repository, listed in `.gitignore`, never committed). Without it the page builds from the synthetic fixture `src/data/cv.sample.json`, shows a visible "Sample data" note and is marked `noindex`. Only the fields the page renders are used; contact data is not read.

## Deliberate differences

Three switches in `site.config.mjs` (defaults differ from the earlier site, owner confirmation pending):

| Constant          | Default                                                                                | Earlier site                           |
| ----------------- | -------------------------------------------------------------------------------------- | -------------------------------------- |
| `CV_MOBILE_STRIP` | `true`: sticky section strip on phones (640 px and below)                              | navigation hidden                      |
| `CV_HISTORY_MODE` | `'replace'`: scrolling rewrites the current history entry                              | `'push'`: one entry per section        |
| `CV_HASH_LOAD`    | `'deterministic'`: scroll once on load; `#hero` and unknown hashes stay where they are | `'legacy'`: smooth scroll after 100 ms |

Other differences, not switchable:

- The navigation comes before the content in the DOM, so it is first in the Tab order (the earlier site had it last). The skip link and shared header come first.
- Dot hit areas are 44 px. The label also shows on keyboard focus, not only on hover.
- Links get `aria-current="location"`. Accordion panels are labelled by their button (the earlier site pointed at missing IDs), collapsed panels are `inert`.
- Reduced motion is honoured (instant scroll, no smooth behaviour); the accordion transition is 150 ms, not 400 ms.
- Without JavaScript every job panel is readable (the earlier site showed only the first).
- Each section has a minimum height of 55% of the viewport, so the observer line at the viewport middle can always fall inside it. The earlier site could not select a short section such as a single certification.
- No portrait hover alias swap, no Font Awesome icons (skills headings have no icons), no third-party requests. The portrait is a monogram circle until a photo is configured.
- Print: the rail is hidden; there is no print stylesheet beyond that. No PDF button.

## Checks

A Playwright script (kept outside the repository) runs 92 checks against `astro preview`: static render and section order, field mapping (`\faAws` becomes AWS, `now` becomes Present), social link attributes, exclusive accordion with Enter and Space and focus, scroll-spy crossings, End and Home, rail clicks, direct and reloaded hashes, `#hero` and unknown hashes, `location.hash` changes, widths 320 to 1280 (no horizontal scroll, columns, rail position), label on hover, live colour scheme switch, reduced motion, no-JS, and that only the site's own origin is requested.
