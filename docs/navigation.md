# Section navigation

One component (`src/components/ScrollSpyNav.astro`) and one script (`src/lib/scroll-spy.ts`) serve every long page. The links are always a plain list of anchors; the script only marks the section in view with `aria-current="location"`.

- Below 76 rem (1216 px): a sticky strip of links, one row, never hidden. It sticks under the header.
- 76 rem (1216 px) and wider: set by `NAV_LAYOUT` in `site.config.mjs`.
  - `'rail'`: a list in the left gutter with a small node graph.
  - `'brain-left'` (default): a calm outline of a brain (original hairline drawing, `src/components/ScrollSpyNav.astro`) with one node per section inside it, floating on the left: `position: fixed`, vertically centred in the viewport and below the header, 23 rem wide, its left edge `--edge` (1.25 to 4 rem, 3vw) from the left edge of the viewport. The 46 rem text column is centred in the page; when the viewport is too narrow for that, the left grid track keeps its minimum (edge + brain + 1.5 rem gap) and the column moves right instead (up to about 5 rem at 1216 px), so the brain never reaches the text. Smallest viewport: 2.3 + 23 + 1.5 + 46 + 1.25 = 74.05 rem, about 1 rem for a classic scrollbar, hence the 76 rem breakpoint. The column is centred from about 1550 px. Each node is a real link; hovering or focusing one highlights it, its neighbours and the edges between them (CSS only, `:has`). Node positions are in `src/lib/brain.ts`; a page whose sections are not listed there keeps the rail.

The section that was requested by a click or a fragment stays current at the very bottom of the page while it is on screen; otherwise the last section is current there. Above the first section nothing is current.

Only `/me` offers `brain-left` for now. `/cv` has its own dot rail (see `docs/cv-behaviour.md`) and posts use the rail.

To switch: change `NAV_LAYOUT` in `site.config.mjs` (`'rail'` or `'brain-left'`), then run `npm run build` and `npm run preview`.
