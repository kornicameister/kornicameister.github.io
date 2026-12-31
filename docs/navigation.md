# Section navigation

One component (`src/components/ScrollSpyNav.astro`) and one script (`src/lib/scroll-spy.ts`) serve every long page. The links are always a plain list of anchors; the script only marks the section in view with `aria-current="location"`.

- Below 1100 px: a sticky strip of links, one row, never hidden.
- 1100 px and wider: set by `NAV_LAYOUT` in `site.config.mjs`.
  - `'rail'`: a list in the left gutter with a small node graph.
  - `'brain-left'` (default): a calm outline of a brain (original hairline drawing, `src/components/ScrollSpyNav.astro`) with one node per section inside it, floating on the left: `position: fixed`, vertically centred in the viewport, 17.5 rem wide, left edge on the rail column (so it never reaches the 46 rem text column). Breakpoint 68.75 rem (1100 px) and up; below it the sticky strip is used. Each node is a real link; hovering or focusing one highlights it, its neighbours and the edges between them (CSS only, `:has`). Node positions are in `src/lib/brain.ts`; a page whose sections are not listed there keeps the rail.

Only `/me` offers `brain-left` for now. `/cv` has its own dot rail (see `docs/cv-behaviour.md`) and posts use the rail.

To switch: change `NAV_LAYOUT` in `site.config.mjs` (`'rail'` or `'brain-left'`), then run `npm run build` and `npm run preview`.
