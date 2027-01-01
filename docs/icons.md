# Icons and the favicon

No icon font, no kit script, no request at runtime: every icon is an inline SVG path or a file in `public/icons/`.

## Profile link glyphs

The header links and the `/me` contact line show GitHub and LinkedIn as icons. The paths are in `src/lib/glyphs.mjs`, drawn by `src/components/ProfileLinks.astro` with `fill="currentColor"`. The link text stays in the page as a visually hidden label, which is the accessible name.

| Glyph    | Source                                                                                                                | Licence                                                                                    | Checked                              |
| -------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------ |
| GitHub   | Simple Icons 16.42.0, `icons/github.svg` (npm `simple-icons`)                                                         | CC0 1.0 (`LICENSE.md` in the package; `npm view simple-icons license`)                     | 2027-01-01, unpacked with `npm pack` |
| LinkedIn | Font Awesome Free 7.3.1, brands `linkedin` (npm `@fortawesome/free-brands-svg-icons`, `faLinkedin.js`, `svgPathData`) | CC BY 4.0 for icons (`LICENSE.txt`; `npm view @fortawesome/free-brands-svg-icons license`) | 2027-01-01, unpacked with `npm pack` |

Why two sources: Simple Icons 16.42.0 has no LinkedIn glyph (no `linkedin` file in `icons/`, no entry in `data/simple-icons.json`), so Font Awesome Free supplies that one.

Attribution (required by CC BY 4.0 for the LinkedIn glyph): "LinkedIn icon from Font Awesome Free 7.3.1, © Fonticons, Inc., https://fontawesome.com, licensed CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). The path is used unchanged; only the view box is cropped to the glyph." It is also in the comment next to the path. Simple Icons needs none.

Brand rules: Simple Icons lists https://github.com/logos as the guideline source of the GitHub mark (`data/simple-icons.json`). Both marks are used only to link to the owner's own profiles, unchanged and in the text colour. Read the brand pages again before using a mark for anything else.

To change a glyph: take the path from the package at a pinned version, update `src/lib/glyphs.mjs` and this table.

## Favicon

The source is `src/assets/monogram.svg`: the initials "TT" as two path shapes on a rounded tile, in the site palette. The inline `<style>` switches the colours with `prefers-color-scheme`:

| Scheme | Tile               | Letters            |
| ------ | ------------------ | ------------------ |
| Light  | `#7e2936` (accent) | `#f7f4ed` (paper)  |
| Dark   | `#e5a5a9` (accent) | `#16171b` (ground) |

The letters are 12 units wide with a 2 unit gap on a 32 unit grid, so at 16 px the stems are about 2.5 px wide and the gap is 1 px. Tile against letters is 8.5:1 in light and 8.8:1 in dark; the tile against a typical tab background (`#dee1e6` light, `#202124` dark) is 7.1:1 and 7.9:1.

`pnpm run icons:build` (`scripts/build-icons.mjs`) writes to `public/icons/` under content-hashed names, removes older copies and lists the names in `src/lib/icons.generated.json`, which `src/layouts/Layout.astro` links from the head. It needs `rsvg-convert` (librsvg; the committed files were made with 2.63.4) and nothing else. Run it after every change to the monogram and commit the result.

| File                          | Use                                                                |
| ----------------------------- | ------------------------------------------------------------------ |
| `favicon.<hash>.svg`          | The icon of current browsers, light and dark variant.              |
| `favicon-32.<hash>.png`       | 32 px fallback (light variant, a raster cannot follow the scheme). |
| `favicon.<hash>.ico`          | 16 and 32 px for old browsers.                                     |
| `apple-touch-icon.<hash>.png` | 180 px, full bleed (iOS rounds the corners).                       |

There is no web manifest, so there are no 192 and 512 px icons; add them to the script together with a manifest if one is ever needed.
