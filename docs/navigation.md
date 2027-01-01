# Navigation

Two systems live side by side for now.

- **The site map** on `/`, `/me` and `/cv` (this page, first part). Two levels: the four pages, and the sections of the current page.
- **The side brain and the section strip** on `/blog` and post pages (second part). Not changed by the map work; its page node in the map (Blog) is a plain link to `/blog/`.

## The site map (`/`, `/me`, `/cv`)

One modus operandi on every page: the map shows the **pages** (Home, Me, CV, Blog; the current one is filled) and the **sections of the current page**, tethered to the current page node by a dashed edge. A page node is a real link to a real path (a normal page load, no router). A section node is a link to `#id` on the current page.

### One data source

`src/lib/site-map.ts` is the only list of pages and sections (`PAGES`, the sections of `/me` and `/cv`, and the optional Consulting section behind `SHOW_CONSULTING`). `buildSiteMap(page, options)` turns it into the nodes. The map (`src/components/SiteMap.astro`), the chips on phones and the links that work without JavaScript are all rendered from that one model, so they cannot disagree. Page nodes have the id `page-<id>`, so the Blog page and the Blog section of `/me` do not collide. A test (`src/lib/site-map.test.mjs`) checks that every section id of the list exists in `me.astro` and `cv.astro`. To add a section: add it to the list, give the element the same `id` in the page, and add its spot and edges in `SECTION_LAYOUT` in `src/lib/brain.ts` (a missing spot fails the build).

Positions are in `src/lib/brain.ts` (`layoutMap`): the four page nodes sit at the corners of the compact map and keep their place on `/me` and `/cv`; the hub on `/` uses its own four spots in the middle of the brain.

### Layouts

| Where                      | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/` (hub)                  | Large, centred, in the flow. The page nodes are links with visible labels. No sections, no tether, not an overlay.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `/me`, `/cv`, 80 rem up    | The closed map is a drawing in the **left lane**, the empty band between the page edge and the text column: centred across the lane and down the viewport (fixed, so it stays while reading), with no box and no background. Its width follows the lane between `--map-min` (7 rem) and `--map-max` (20 rem), less 2 rem of air. Small text under it names the page and the section in view (`me › code`). It opens on hover, keyboard focus and tap to a panel of full size (its own background only while open), shifted right only as far as needed to stay on screen, so it may cover the edge of the text. |
| `/me`, `/cv`, below 80 rem | A sticky strip: a **Map** button and a row of 44 px text chips (the sections, real links, scrolls sideways; the section in view is marked). The button opens the map as a panel under the strip. In the panel the page nodes are links; the section nodes are marks only (20 px targets are too small to touch), the chips do that job.                                                                                                                                                                                                                                                                         |

The column of `/me` and `/cv` is centred on the page (no side rail, no grid track for the map). Prose keeps its measure: text lines stay left-aligned inside the centred column.

The lane is `(100vw - column) / 2`: the column is 46 rem on `/me` and 64 rem on `/cv` (`--map-column`, set for the wide page in `map.css`). At 1280 px the lane is 272 px on `/me` and 128 px on `/cv`; the smallest closed drawing (7 rem) just fits the `/cv` lane, so from 80 rem (1280 px) the dock is used on both pages and below it the Map button and chips are, at any width. The closed drawing never overlaps the text column (measured at 1280, 1440 and 1920 px: gap of at least 8 px). The scale comes from `tan(atan2(closed width, full width))` (CSS trigonometry; a fixed scale of 0.4 where it is missing). The closed drawing has no labels; the caption under it (`aria-hidden`, the nodes carry `aria-current`) is written by the script from the current section node. While open a click within 250 ms is ignored, so a mouse click on the small drawing opens the map instead of hitting a node that slides under the pointer.

### Overlay behaviour (`src/lib/map-init.ts`)

- Open: hover (mouse), keyboard focus on a node, tap on the closed picture, the **Map** button.
- Close: Escape (focus goes to the Map button), a tap or click outside, a choice (a section or a page link), scrolling while the pointer and focus are outside, the pointer leaving (after 350 ms, unless focus is inside). Opening and closing is `data-open` on the map root and `aria-expanded` on the button.
- Keys: Tab goes Map button, then pages, then sections. Arrow keys, Home and End move focus between the nodes in that order (no wrap-around, `src/lib/map.ts`). The arrow keys do not reach the journey keys on `/me` while focus is in the map.
- A section node or chip on `/me` goes through the journey engine (`src/lib/journey.ts`: hash, heading focus, live region); on `/cv` through the CV navigation (`src/lib/cv-nav.ts`: smooth scroll, the heading gets focus). The section in view is `aria-current="location"` on every link to it (chip and node). The current page is `aria-current="page"`.
- Without JavaScript: the closed map opens with `:hover` and `:focus-within`, every link is a link and every section is in the DOM; below 80 rem the chips and the header links are the navigation (the Map button and panel need the script). A touch screen without JavaScript at 80 rem or wider has no tap to open; the header links still reach every page.
- Reduced motion: opening is instant. The only transitions are `opacity` and `transform` (150 ms, none under the preference); the map is scaled and moved, never resized. `BRAIN_FX` works as before (see below): halo, firing neurons (not under reduced motion).
- Hover and focus highlight (the node, its neighbours, the edges) and the firing are generated for the map from the same edges (`brainHoverCss`, `brainFxCss` with `scope: '.map'`).

Not in this increment: view transitions between the nodes, a third level on `/cv` (jobs, skill groups), tags as nodes on `/blog`.

## Section navigation and side brain on the blog

`/blog` and post pages keep the earlier navigation. One component (`src/components/ScrollSpyNav.astro`) and one script (`src/lib/scroll-spy.ts`) render it; the links are always a plain list of anchors. The script also serves the map: it marks the section in view with `aria-current="location"`.

- Below 76 rem (1216 px): a sticky strip of links, one row, never hidden.
- 76 rem and wider: `NAV_LAYOUT` in `site.config.mjs` (`'brain-left'`, the default, or `'rail'`) sets a brain floating at the left (23 rem wide, cerebrum, cerebellum, brainstem, one node per item) or a plain rail. `NAV_LAYOUT` applies to the blog pages only; the map ignores it.
- Nodes: `/blog` draws Home and the newest posts (at most 7); a post page draws Home, Blog and the `h2` headings of the post (at most 7 nodes in all). Positions are numbered slots (`layoutBrain` in `src/lib/brain.ts`).
- The shape tells the kinds apart, not only the colour: open hexagon = section of this page, triangle = another page, larger open hexagon = home. Edges are stepped paths (`edgePath`); labels are lowercase monospace with a depth prefix such as `3.03`.
- Look tokens: all `--brain-*` custom properties are in one block at the start of the brain section of `src/styles/global.css` (lines, edges, ticks and ruling, node shape, glow, labels). The map uses the same tokens and the same drawing (`src/components/BrainArt.astro`), so one change restyles both.
- Page change: `@view-transition { navigation: auto }` with `view-transition-name` on the header and, on the blog, the outline and nodes. Browsers without support ignore it; it is off under `prefers-reduced-motion`.
- Not done yet: tags or series as nodes on `/blog` (the content schema has tags, but no tag pages exist).

## Brain effects (`BRAIN_FX`)

`BRAIN_FX` in `site.config.mjs` takes `'off'`, `'glow'` or `'full'` (default `'full'` for the preview; the owner decides the final value). It relaxes the "no glow, no moving nodes" rule for the brain component only. On the blog nothing is drawn below 76 rem; the map draws it at every width where it is open or on the hub. The effects are CSS only: no script, no canvas, no particles outside the graph.

- `glow`: a soft halo (a radial gradient in a pseudo-element, opacity only) around the current and the hovered or focused node, and a very faint wide stroke behind the outline. The halo stays inside the node's 44 px hit area and never reaches a label, so label contrast is the same as without it. No blur filter.
- `full`: adds firing neurons. A short pulse (a dash moving along one edge, `stroke-dashoffset`) runs from one node to a neighbour, then the halo of the target node lights for under a second. Firings are planned in `src/lib/brain.ts` (`planFiring`, `brainFxCss`) from the page's edges: two lanes with a firing every 4.5 s and every 7 s, each lane cycling over at most four edges, so at most two firings overlap and a node flashes at most twice per second (WCAG 2.3.1 allows three). The first firing comes after about 2 s.
- Under `prefers-reduced-motion: reduce` no pulse runs and no flash is drawn; the static halo stays. Labels and text colours are never animated. The layers are `aria-hidden` (the SVG and the dot). Browsers pause CSS animations in hidden tabs.
- Checked in Chromium (outside the repository): no layout shift, no long task over 20 s, Lighthouse mobile on `/` 0.99 / 1 / 1 / 1, axe clean at 320 to 1536 px in both colour schemes, label contrast with the halo on is no worse than without it.
