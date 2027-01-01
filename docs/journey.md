# /me as a journey

Prototype for issue 35. One section of `/me` is visible at a time. Switch: `ME_JOURNEY` in `site.config.mjs` (`true` for the preview, `false` for the normal scroll layout).

## How it works

- The HTML is always complete and stacked. Nothing is removed from the DOM, so no-JavaScript readers, print, feeds and search engines see every section.
- `src/lib/journey.ts` runs only when the flag is on (`data-journey` on the body column). It marks one section `is-current`, adds a previous/next bar and a live region, and CSS hides the others on screen (`@media screen`; print shows all).
- The URL fragment is the state: `#code` opens Code. A reader's change rewrites it with `replaceState`, so the history does not grow. Back, forward and a hand-edited fragment still work (`hashchange`). A load without a fragment shows the first section and leaves the address alone.
- Input: the map nodes and the chips (normal links, intercepted; see [navigation.md](navigation.md)), previous/next, and the keys Left, Right, Home and End (ignored in form fields and with a modifier key). Up and down keep scrolling.
- Focus and announcement: after a change by the reader, focus moves to the new `h2` (`tabindex="-1"`) and a `role="status"` region reads "Code, section 2 of 6".
- Motion: a 150 ms fade and lift (`opacity`, `transform`), only under `prefers-reduced-motion: no-preference`.
- Scroll-spy (`src/lib/scroll-spy.ts`) asks the journey which section is current while the mode is on, and behaves as before otherwise.

## Known limits

- Hidden sections are not reachable by find-in-page. Approach B of the research (stacked, snap, dimming) does not have this cost.
- The script runs after the first paint is possible, so a fast reader may see the stacked page for a moment. Measured CLS is in the pull request.
