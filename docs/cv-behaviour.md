# /cv behaviour

`/cv` follows the structure and behaviour of the earlier CV site: a full-height hero first (portrait slot, name, role, divider, summary; the quote and the GitHub and LinkedIn links are in the shared header), then Experience (a job list where one job is open at a time), Certifications, Skills and Education. A fixed dot rail on the right marks the section in view. The look comes from the shared design tokens, header and footer.

## Data

`src/lib/cv.ts` reads `src/data/cv.json`, committed as delivered by the CV repository and read at build time only (it is not served as a file). `src/data/cv.meta.json` records the CV commit SHA, the run id and the PDF name. Both are written by `scripts/fetch-cv.mjs` (see [cv-sync.md](cv-sync.md)). The build fails when `cv.json` is missing or has an unexpected shape (`src/lib/cv-shape.mjs`: required keys, array types, non-empty text). Only the fields the page renders are picked (name, position, summary, quote, experience, certifications, skills, education); contact and consent fields in the file are dropped and never reach a page. `quote` and `summary` are trimmed. Job dates arrive as YAML numbers (`10.2024`) and are printed with four decimals so that `10.2020` keeps its zero; quoted strings would be safer. `photoUrl` is dropped: the site never uses it and never fetches an image from another site. The portrait comes from `src/assets` (see Portrait).

The hero has a "Download PDF" button. It links to the content-hashed copy under `/cv/cv.<hash>.pdf` and uses the `download` attribute with a readable name. The PDF is the CV as built by the CV repository, including the owner's contact details (approved by the owner). `/cv` keeps `noindex` until the cut-over.

## Deliberate differences

Three switches in `site.config.mjs` (defaults differ from the earlier site, owner confirmation pending):

| Constant          | Default                                                                                | Earlier site                           |
| ----------------- | -------------------------------------------------------------------------------------- | -------------------------------------- |
| `CV_MOBILE_STRIP` | `true`: sticky section strip on phones (640 px and below)                              | navigation hidden                      |
| `CV_HISTORY_MODE` | `'replace'`: scrolling rewrites the current history entry                              | `'push'`: one entry per section        |
| `CV_HASH_LOAD`    | `'deterministic'`: scroll once on load; `#hero` and unknown hashes stay where they are | `'legacy'`: smooth scroll after 100 ms |

Other differences, not switchable:

- The navigation comes before the content in the DOM, so it is first in the Tab order (the earlier site had it last). The skip link and shared header come first.
- Dot hit areas are 44 px. The label shows on hover and on keyboard focus from 1025 px up. From 641 to 1024 px the dots have an accessible name but no visible label (a known gap, the same as the earlier site); at 640 px and below the strip shows its labels.
- Links get `aria-current="location"`. The job list is native `<details name="jobs">` with the company, role and dates in a `<summary>` heading: the browser keeps one job open, the first is open by default, and no script is involved. The earlier site's custom accordion is not reproduced: opening a job does not scroll it to the top and the open and close animation is gone.
- Reduced motion is honoured (instant scroll, no smooth behaviour); all transitions are 150 ms.
- Without JavaScript the job list still works (the earlier site showed only the first job).
- Each section has a minimum height of 55% of the viewport, so the observer line at the viewport middle can always fall inside it. The earlier site could not select a short section such as a single certification.
- No Font Awesome icons (skills headings have no icons), no third-party requests.
- Print: the rail is hidden and every job is shown (`::details-content`, verified in Chromium only; elsewhere only the open job prints). The PDF button is hidden.
- The hero clears the current section: at the top of the page nothing is current and the fragment is removed. `#hero` scrolls to the top. A malformed fragment is ignored.

## Portrait

`src/assets/cv-profile.png` (210 x 210) and `src/assets/cv-avatar-dev.png` (400 x 400) are copies of `media/profile.png` and `media/avatar-dev.png` from the public CV repository (`kornicameister/CV`), fetched read-only on 2027-01-01 and stripped of metadata with `exiftool -all=` (the originals carried only edit dates and colour chunks; no GPS or camera data). The owner approved a portrait like the earlier site. Astro's `<Picture>` makes hashed AVIF and WebP files with a PNG fallback at 150 and 200 px (the avatar also 400 px). The first image has explicit `width` and `height` and `priority` (eager, sync decode, high fetch priority). Its alt text is the name plus "portrait".

The second image (the avatar) shows on hover or keyboard focus only when the device has `(hover: hover) and (pointer: fine)` and no reduced-motion preference; otherwise it is `display: none`, so it is not even downloaded. Both images sit in one grid cell, so nothing moves. The wrapper is a focusable group (one extra Tab stop) so keyboard users can trigger the swap. If the asset files are missing the monogram is shown. The profile image is only 210 px wide, so it is soft on 2x screens.

## Checks

A Playwright script (kept outside the repository) runs its checks against a static build: static render and section order, field mapping (`\faAws` becomes AWS, `now` becomes Present), social link attributes, the exclusive job list with Enter and Space and focus, scroll-spy crossings, End and Home, rail clicks, direct and reloaded hashes, `#hero` and unknown hashes, `location.hash` changes, widths 320 to 1280 (no horizontal scroll, columns, rail position), label on hover, live colour scheme switch, reduced motion, no-JS, and that only the site's own origin is requested.
