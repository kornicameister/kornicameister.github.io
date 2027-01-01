# Typography

Scope: reading text of blog posts (`.prose`) and the lede under a post title. `/me` and `/cv` keep their compact look; only shared rules changed there (fallback font, see below).

## Decisions and evidence

| Topic         | Decision                                                                                  | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Measure       | `--prose-measure`: 57ch (steady) or 56ch (open)                                           | Measured in Chromium with Site Text: 66ch gave 81 characters per line; 57ch gives about 70 (target 65 to 75). `ch` is wider than the average letter in this font, so the value is not the character count. From 76 rem (brain layout) the owner chose to fill the wide column, so paragraphs end where the separators end: `--prose-measure` becomes `--content-max-wide` there, for both presets, and `/me` paragraphs follow. Result: about 81 to 91 characters per line at 1280 to 1920 px in `open` (above the 65 to 75 target, by decision). Below 76 rem the 57ch / 56ch measure applies. |
| Line height   | 1.6 (steady), 1.72 (open)                                                                 | Serif with a large x-height and wide letters needs more than 1.5.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Paragraph gap | `--prose-flow`: 1.1em or 1.35em                                                           | One value between all blocks; headings add space above and sit close to their text.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Type scale    | One `clamp()` per step, no breakpoints (`--prose-h2`, `--prose-h3`, `--prose-lede`, body) | Steps grow between 320 and about 1280 px viewport.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Code blocks   | Classes instead of inline styles                                                          | See below.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Fonts         | Metric-matched fallback `Site Text Fallback` (Georgia, `size-adjust`)                     | Site Text is 1.158 times as wide as Georgia (regular) and 1.10 (bold), measured at 100 px. Fonts stay `font-display: swap` and the two main files are preloaded. Without Georgia (Linux) the fallback is skipped.                                                                                                                                                                                                                                                                                                                                                                               |
| Lede          | The post `description` under the h1                                                       | Markdown has no lede syntax. It repeats the meta description; owner to confirm.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

## Presets

Set `TYPE_PRESET` in `site.config.mjs`, or live in DevTools: `document.documentElement.dataset.type = 'steady'` (or `'open'`). Tokens are in `src/styles/tokens.css`.

| Token                      | steady                   | open                     |
| -------------------------- | ------------------------ | ------------------------ |
| `--prose-size`             | 16 to 18 px              | 17 to 20 px              |
| `--prose-leading`          | 1.6                      | 1.72                     |
| `--prose-flow`             | 1.1em                    | 1.35em                   |
| `--prose-measure`          | 57ch                     | 56ch                     |
| `--prose-h2`, `--prose-h3` | 22 to 30 px, 19 to 22 px | 24 to 33 px, 20 to 25 px |

Default: `open`. The text is a wide serif read on long posts; the larger size and the airier rhythm make 70 characters per line comfortable, and a phone still gets 17 px. `steady` is the same look as the rest of the site, use it if `open` feels too loose next to `/me`.

## Baseline status

Checked against `web-features` 3.51.0 (`npm view web-features`).

| Feature                                              | Status                               | Fallback                              |
| ---------------------------------------------------- | ------------------------------------ | ------------------------------------- |
| `text-wrap: balance`                                 | widely available (2024-05)           | wraps normally                        |
| `text-wrap: pretty`                                  | not Baseline (Firefox)               | wraps normally                        |
| `hyphens: auto`                                      | widely available (2023-09)           | no hyphenation                        |
| `font-variant-numeric`                               | widely available (2020-01)           | default figures                       |
| `text-decoration-thickness`, `text-underline-offset` | widely available                     | default underline                     |
| `light-dark()`, `color-mix()`                        | widely available                     | see `code.css` (needs `color-scheme`) |
| `size-adjust`, `ascent-override` in `@font-face`     | not in `web-features`; verify on MDN | unadjusted fallback                   |
| `hanging-punctuation`                                | not Baseline                         | not used                              |

## Code blocks without inline styles

Shiki writes `style="color:..."` on every token, which fails `html-validate` (`no-inline-style`). `src/lib/code-highlight.mjs` defines a small theme with one placeholder colour per token type and a transformer that turns the colour into a class (`tok-keyword`, ...) and drops the style. `src/styles/code.css` gives each class a colour per scheme. Every pair is at least 6.5:1 on the code background (light and dark). Shiki's diff marker also lost its inline style (`tok-marker`).

There is no html-validate exception. Two small Sätteri plugins in `src/lib/table-wrapper.mjs` (package `@astrojs/markdown-satteri`, pinned, the newest release when added) handle tables:

- every `<table>` is wrapped in a `<section class="table-scroll" aria-label="..." tabindex="0">` (the caption names it, else "Table"), so a wide table scrolls sideways by keyboard and keeps its table semantics;
- GFM column alignment (`style="text-align: right"`) becomes a class (`align-right`, `align-center`, `align-left`).

Using the plugin means the site sets `markdown.processor` to `satteri(...)` explicitly; it is Astro's default processor with two extra plugins.

## Print

Black on white, no navigation or background, link addresses after external links, no breaks inside code, figures and tables, `orphans` and `widows` of 3, headings kept with the next paragraph.

## Trying it

Posts are in `src/content/blog/`. For an evaluation post, add a Markdown file there (not committed), run `pnpm exec astro dev --host 127.0.0.1 --port 4330` and open `/blog/<file name without .md>/`.
