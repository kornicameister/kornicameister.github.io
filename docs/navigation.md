# Section navigation

One component (`src/components/ScrollSpyNav.astro`) and one script (`src/lib/scroll-spy.ts`) serve every long page. The links are always a plain list of anchors; the script only marks the section in view with `aria-current="location"`.

- Below 76 rem (1216 px): a sticky strip of links, one row, never hidden. It sticks under the header.
- 76 rem (1216 px) and wider: set by `NAV_LAYOUT` in `site.config.mjs`.
  - `'rail'`: a list in the left gutter with a small node graph.
  - `'brain-left'` (default): a drawing of a brain seen from the side (`src/components/ScrollSpyNav.astro`: cerebrum with a temporal lobe, cerebellum, brainstem; stacked offset contours, ruled lines, a depth scale) with one node per section inside it, floating on the left: `position: fixed`, vertically centred in the viewport and below the header, 23 rem wide, its left edge `--edge` (1.25 to 4 rem, 3vw) from the left edge of the viewport. The body column is at most `--content-max-wide` (58 rem, in `tokens.css`; try 52 or 64) and shrinks to the space that is left, while running prose keeps the 46 rem `--content-max`. The column is centred in the page; when the viewport is too narrow for that, the left grid track keeps its minimum (edge + brain + 1.5 rem gap) and the column moves right instead (up to about 5 rem at 1216 px), so the brain never reaches the text. At 1216 px the column is about 48 rem (2.3 + 23 + 1.5 + column + 1.25 = 76 rem). It reaches the full `--content-max-wide` from about 1440 px and is centred from about 1600 px. Each node is a real link; hovering or focusing one highlights it, its neighbours and the edges between them (CSS only, `:has`). Node positions are in `src/lib/brain.ts`; a page whose sections are not listed there keeps the rail.

The section that was requested by a click or a fragment stays current at the very bottom of the page while it is on screen; otherwise the last section is current there. Above the first section nothing is current.

With `NAV_LAYOUT = 'rail'` the brain is off everywhere and the pages use the rail. `/cv` keeps its own dot rail below 76 rem (see `docs/cv-behaviour.md`).

To switch: change `NAV_LAYOUT` in `site.config.mjs` (`'rail'` or `'brain-left'`), then run `pnpm run build` and `pnpm run preview`.

## Brain navigation on every page

Every page has a brain built from one typed config (`src/lib/brain.ts`); each page renders its own node set as plain static HTML (no router, no single-page app). `NAV_LAYOUT = 'brain-left'` turns it on.

| Page      | Nodes                                                                                                        |
| --------- | ------------------------------------------------------------------------------------------------------------ |
| `/`       | Landing: the quote as headline, a large brain, Home (current, `aria-current="page"`), Me, CV, Blog.          |
| `/me`     | Home, then the sections: Human, Code, Proud, Focus, (Consulting), Blog, Contact.                             |
| `/cv`     | Home, then Experience, Certifications, Skills, Education.                                                    |
| `/blog`   | Home, then the newest posts (at most 7) from the blog collection. Empty blog: Home only, plus the page text. |
| Post page | Home, Blog, then the `h2` headings of the post (at most 7 nodes in all).                                     |

- The home neuron is at the top of every brain and links to `/`. The shape tells the kinds apart, not only the colour: open hexagon = section of this page, triangle = another page, larger open hexagon = home.
- Edges are stepped paths (one vertical drop and one horizontal run, `edgePath` in `src/lib/brain.ts`); a firing pulse follows the same path. Labels are lowercase monospace with a depth prefix such as `3.03`.
- Look tokens: all `--brain-*` custom properties are in one block at the start of the brain section of `src/styles/global.css` (lines, edges, ticks and ruling, node shape, glow, labels). Each motif has its own token, so one can be tuned or removed alone.
- Below 76 rem the same links are a plain list: the sticky strip on `/me`, posts, `/blog` and below the drawing on `/` (outline, folds, contours, ruling and ticks on a transparent background, without nodes and edges). On `/cv` the existing strip and dot rail stay below 76 rem and the brain replaces the dot rail at 76 rem and wider; the header wordmark links to `/` there. Links to other pages get an arrow in the strip.
- Node positions: named spots for `/`, `/me`, `/cv`; numbered slots for `/blog` and posts. A missing spot fails the build.
- Hover and focus highlight is generated from the page's edges as plain CSS (`brainHoverCss`). The only script is the existing scroll-spy.
- Page change: `@view-transition { navigation: auto }` with `view-transition-name` on the header, the outline and the nodes. Browsers without support ignore it; it is off under `prefers-reduced-motion`.
- On `/cv` below 76 rem the strip (640 px and below) and the dot rail (641 to 1215 px) start with a Home link to `/`, because the brain's home neuron is not drawn there.
- Not done yet: tags or series as nodes on `/blog` (the content schema has tags, but no tag pages exist).

## Brain effects (`BRAIN_FX`)

`BRAIN_FX` in `site.config.mjs` takes `'off'`, `'glow'` or `'full'` (default `'full'` for the preview; the owner decides the final value). It relaxes the "no glow, no moving nodes" rule for the brain component only. Nothing is drawn below 76 rem, so phones are not affected. The effects are CSS only: no script, no canvas, no particles outside the graph.

- `glow`: a soft halo (a radial gradient in a pseudo-element, opacity only) around the current and the hovered or focused node, and a very faint wide stroke behind the outline. The halo stays inside the node's 44 px hit area and never reaches a label, so label contrast is the same as without it. No blur filter.
- `full`: adds firing neurons. A short pulse (a dash moving along one edge, `stroke-dashoffset`) runs from one node to a neighbour, then the halo of the target node lights for under a second. Firings are planned in `src/lib/brain.ts` (`planFiring`, `brainFxCss`) from the page's edges: two lanes with a firing every 4.5 s and every 7 s, each lane cycling over at most four edges, so at most two firings overlap and a node flashes at most twice per second (WCAG 2.3.1 allows three). The first firing comes after about 2 s.
- Under `prefers-reduced-motion: reduce` no pulse runs and no flash is drawn; the static halo stays. Labels and text colours are never animated. The layers are `aria-hidden` (the SVG and the dot). Browsers pause CSS animations in hidden tabs.
- Checked in Chromium (outside the repository): no layout shift, no long task over 20 s, Lighthouse mobile on `/` 0.99 / 1 / 1 / 1, axe clean at 320 to 1536 px in both colour schemes, label contrast with the halo on is no worse than without it.
