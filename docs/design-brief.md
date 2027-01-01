# Design brief (proposal)

Status: first implementation of the chosen direction is in the `feat/design-system` pull request, for the owner to review. Date: 2026-12-31.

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

## Chosen direction

Editorial and restrained, built on direction A's discipline: one reading column of 46rem in a self-hosted open serif (DejaVu Serif), IBM Plex Mono for code, dates and years, flat surfaces, 1px hairlines and a 2px accent rule for the current item. Decoration is small and quiet: double-rule dividers with a diamond, and gold used for decoration only in the light scheme. There is no hero band on `/me`: the page starts with its content. Every page has one sticky header bar (see the header contract in the ADR notes below). The memorable element is still structure: every long page is one continuous scroll with a section rail that follows the reader (collapsing into a sticky bar on phones; an optional brain-shaped rail behind `NAV_LAYOUT`, see `navigation.md`), `/cv` is a full-height hero followed by a dated job list, and the page background is a switchable vector layer set (default grain and vignette) plus, in the dark scheme, a blurred image under a contrast scrim. The palette is warm paper and ink in light, teal-slate and warm sand in dark, with a deep red accent that is not the common terracotta. Colour, type and spacing live in `src/styles/tokens.css`, so a different direction is a token change. This is a proposal in code; the owner can still redirect it.

## References

Looked at in a browser on 2026-12-31. Nothing was copied: no code, assets or text. Judgements are of the public look, not an audit of their code.

| Reference                                                                                        | Took                                                                                                                                                                                                                                                                                     | Rejected                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Butterick's Practical Typography](https://practicaltypography.com/)                             | Numbers for body text: 15 to 25 px on the web, line spacing 120 to 145%, 45 to 90 characters per line ([summary of key rules](https://practicaltypography.com/summary-of-key-rules.html)). The thick rule under a plain title block, and a title column hanging at the left of the text. | The condensed display face and the black-on-white starkness.                                                                                                                                                                                         |
| [Gwern.net, "About This Website"](https://gwern.net/about)                                       | A numbered, hierarchical table of contents beside the text, and the idea that a page has reading layers (title, headings, body, detail). Section titles closed by a hairline.                                                                                                            | Small-caps headings, the icon toolbar, the dotted boxes and the overall density. Its own [design graveyard](https://gwern.net/design-graveyard) notes that a contents marker without text labels is meaningless, so the rail here always has labels. |
| [overreacted.io](https://overreacted.io/)                                                        | The blog index as a plain list: title, date, one line. Generous vertical rhythm and one narrow column.                                                                                                                                                                                   | The saturated display colour and the avatar.                                                                                                                                                                                                         |
| [Robin Rendle](https://www.robinrendle.com/)                                                     | A persistent left navigation with the current item marked, which confirms the rail idea for a personal site.                                                                                                                                                                             | The file-explorer metaphor and the photo grid: too much application, too little reading.                                                                                                                                                             |
| [Nielsen Norman Group, "Table of Contents"](https://www.nngroup.com/articles/table-of-contents/) | A sticky contents list that highlights the current section, and a compact form on phones where a side rail does not fit.                                                                                                                                                                 | Nothing; it is guidance, not a visual reference.                                                                                                                                                                                                     |
| The existing CV web UI (own repository, `web/`)                                                  | The one-scroll page with scroll-spy navigation and anchor deep links, kept as the shared pattern for `/cv`, `/me` and posts.                                                                                                                                                             | Its fixed dot indicator with hover labels (hidden on phones, no label for touch), the gradients and the third-party icon stylesheet.                                                                                                                 |

## Baselines (apply to every direction)

The engineering standards (HTML, CSS, animation, accessibility) live in [AGENTS.md](../AGENTS.md); how to run the checks is in [checks.md](checks.md).

Targets are proposals; thresholds can be tuned by the owner. Measure with Lighthouse (Chrome DevTools or `pnpm dlx lighthouse`) on a built preview of each route, mobile profile.

| Area                                                                       | Baseline                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Lighthouse                                                                 | Performance, Accessibility, Best Practices, SEO all at least 95, accessibility 100 as the aim                                                                                                                                                                                                                                                                                                                                              |
| Core Web Vitals (Google thresholds, check https://web.dev/articles/vitals) | LCP at most 2.5 s, CLS at most 0.1, INP at most 200 ms                                                                                                                                                                                                                                                                                                                                                                                     |
| JavaScript                                                                 | None by default. Any script needs a written reason in the PR                                                                                                                                                                                                                                                                                                                                                                               |
| Weight                                                                     | HTML plus CSS of a page at most 100 KB uncompressed, fonts at most 150 KB in total, images with explicit `width` and `height`, modern formats, lazy below the fold                                                                                                                                                                                                                                                                         |
| Accessibility                                                              | WCAG 2.2 AA as the floor: text contrast 4.5:1 (7:1 for body in direction A), visible `:focus-visible` outline, skip link, semantic landmarks and heading order, `prefers-reduced-motion` and `prefers-color-scheme` respected, works at 200% zoom, no information by colour alone, link text that makes sense out of context, `lang` set on the page                                                                                       |
| Privacy                                                                    | No analytics, no cookies, no third-party requests at runtime (no CDN fonts, no embeds, no trackers). If the owner wants numbers later, a privacy-first counter is a separate ADR                                                                                                                                                                                                                                                           |
| Fonts                                                                      | Self-hosted in this build (DejaVu Serif, IBM Plex Mono; licences in `public/fonts/LICENSES.md`). Rules for any self-hosted face: open licence (SIL OFL 1.1 or equivalent), WOFF2, `font-display: swap`, subset to Latin plus the Polish characters the owner needs, licence file kept beside the font. JetBrains Mono is OFL per its upstream notice; check Inter, Source Serif 4 and any display face at their repositories before adding |
| Content                                                                    | Open Graph and canonical tags per page, RSS for `/blog`, sitemap, `robots.txt`, an honest 404 page                                                                                                                                                                                                                                                                                                                                         |
| Gates                                                                      | Lighthouse is run by hand on the preview; it is not an automated gate until the owner decides                                                                                                                                                                                                                                                                                                                                              |

## What the owner needs to choose

1. Direction A, B or C (or a mix).
2. Fonts: decided. Self-hosted open fonts (see the ADR).
3. Dark mode: follow the system only, or add a toggle (toggle means a few lines of JavaScript).
4. Portrait on `/me`: yes or no.
