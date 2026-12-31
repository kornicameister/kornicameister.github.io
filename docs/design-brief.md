# Design brief (proposal)

Status: proposal for the owner to pick from. Nothing here is a final design. Date: 2026-12-31.

## Audience and job

Readers: engineers, recruiters and hiring managers, and people who arrive from a LinkedIn teaser to read one article. The site has three jobs: `/me` says who the owner is in one screen, `/blog` is a calm reading experience for long technical posts, `/cv` is the generated CV (its look comes from the CV repository's web build, so the shell around it must not fight it).

Principles for every direction: content first, one memorable element and everything else quiet, no template defaults (see the `frontend-design` skill), and one visual system across the three routes.

## Directions

References are starting points to look at, not endorsements. They were not audited. Open them and judge.

### A. Plain text, document-like

- Typography: one serif for body and headings (system `ui-serif`/Georgia stack, or self-hosted Source Serif 4), a monospace for code (system `ui-monospace`, or JetBrains Mono). Body 18 to 20 px, line height 1.6, measure about 65 characters.
- Colour: off-white paper and near-black ink, one link colour with 7:1 contrast. Dark mode by `prefers-color-scheme` only, no toggle.
- Layout: single centred column, a text-only header with three links, no hero, no cards. The `/me` page is a short paragraph and a list of links.
- Memorable element: the quality of the typesetting itself.
- Look at: https://jvns.ca, https://overreacted.io, https://simonwillison.net
- Cost: lowest, smallest payload. Risk: can read as unfinished without careful spacing.

### B. Technical, monospace accents

- Typography: a clean sans for text (system stack, or self-hosted Inter) and a monospace for headings, dates and navigation (JetBrains Mono).
- Colour: dark-first, charcoal background (not pure black), one accent that is not green and not the common terracotta, light theme as the secondary one.
- Layout: left-aligned column with a narrow sidebar on wide screens (site map, post table of contents), code blocks as the visual centre.
- Memorable element: code blocks and a terminal-like route indicator.
- Look at: https://leerob.com, https://rauno.me, https://gwern.net (for reading density)
- Cost: more CSS and a syntax theme to keep accessible. Risk: the "developer dark mode with accent" look is itself a common default.

### C. Editorial, generous whitespace

- Typography: a distinctive serif display for titles (self-hosted, open licence) with a neutral sans body.
- Colour: light, warm-neutral background with one saturated accent used only for links and focus rings.
- Layout: wide margins, large post titles, a two-column index on `/blog` (date and title), a restrained portrait or none on `/me`.
- Memorable element: the title typography and the blog index.
- Look at: https://www.joshwcomeau.com (for a richer example), https://paco.me
- Cost: highest design effort, one or two webfont files to host and subset. Risk: easy to drift to the "cream background and serif" default the skill warns about; needs a deliberate palette.

## Recommendation

Start with A and keep the CSS in design tokens (custom properties for colour, type scale, spacing) so B or C can be tried later by changing tokens. This is the cheapest path and fits "working proof of concept first". It is a recommendation, not a decision: the owner picks.

## Baselines (apply to every direction)

Targets are proposals; thresholds can be tuned by the owner. Measure with Lighthouse (Chrome DevTools or `npx lighthouse`) on a built preview of each route, mobile profile.

| Area                                                                       | Baseline                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lighthouse                                                                 | Performance, Accessibility, Best Practices, SEO all at least 95, accessibility 100 as the aim                                                                                                                                                                                                                                                        |
| Core Web Vitals (Google thresholds, check https://web.dev/articles/vitals) | LCP at most 2.5 s, CLS at most 0.1, INP at most 200 ms                                                                                                                                                                                                                                                                                               |
| JavaScript                                                                 | None by default. Any script needs a written reason in the PR                                                                                                                                                                                                                                                                                         |
| Weight                                                                     | HTML plus CSS of a page at most 100 KB uncompressed, fonts at most 150 KB in total, images with explicit `width` and `height`, modern formats, lazy below the fold                                                                                                                                                                                   |
| Accessibility                                                              | WCAG 2.2 AA as the floor: text contrast 4.5:1 (7:1 for body in direction A), visible `:focus-visible` outline, skip link, semantic landmarks and heading order, `prefers-reduced-motion` and `prefers-color-scheme` respected, works at 200% zoom, no information by colour alone, link text that makes sense out of context, `lang` set on the page |
| Privacy                                                                    | No analytics, no cookies, no third-party requests at runtime (no CDN fonts, no embeds, no trackers). If the owner wants numbers later, a privacy-first counter is a separate ADR                                                                                                                                                                     |
| Fonts                                                                      | System stack by default. If self-hosted: open licence (SIL OFL 1.1 or equivalent), WOFF2, `font-display: swap`, subset to Latin plus the Polish characters the owner needs, licence file kept beside the font. JetBrains Mono is OFL per its upstream notice; check Inter, Source Serif 4 and any display face at their repositories before adding   |
| Content                                                                    | Open Graph and canonical tags per page, RSS for `/blog`, sitemap, `robots.txt`, an honest 404 page                                                                                                                                                                                                                                                   |
| Gates                                                                      | Lighthouse is run by hand on the preview; it is not an automated gate until the owner decides                                                                                                                                                                                                                                                        |

## What the owner needs to choose

1. Direction A, B or C (or a mix).
2. System fonts only, or self-hosted fonts.
3. Dark mode: follow the system only, or add a toggle (toggle means a few lines of JavaScript).
4. Portrait on `/me`: yes or no.
