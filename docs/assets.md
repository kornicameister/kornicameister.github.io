# Backgrounds and image assets

The raster assets are the Open Graph card (generated, see [seo.md](seo.md#open-graph-image)) and `public/img/bg-main.webp`, a blurred, metadata-free background image (about 10 KB, no EXIF or other metadata; check with `exiftool`). Everything else is CSS or one inline SVG filter, drawn with the palette in `src/styles/tokens.css`. The code is in `src/styles/background.css`.

## The page background image

In the dark scheme the image is a fixed page background (`html::before`) under a 55% scrim in the page colour. Measured on the built page at 320 to 1920 px, every text run keeps at least 4.5:1 against the pixels under it (lowest: 4.74). The vector layers sit on top as subtle ornament. In the light scheme the image is not used: it is too dark, and the paper background reads better. The footer carries the note "Background image: AI-assisted, blurred."; keep it with the image. The image is a CSS background, so it has no alt text. If you replace it, re-run the contrast check.

## Layers

Five layers, each switched by one custom property. A property holds either `none` (off) or the layer image; `--bg-frame` holds `0` or `1`.

| Layer            | Name in `data-bg` | Property        | What it is                                                                                                |
| ---------------- | ----------------- | --------------- | --------------------------------------------------------------------------------------------------------- |
| Grain            | `grain`           | `--bg-grain`    | Low-opacity SVG `feTurbulence` noise (inline data URI, no request). Separate strength for light and dark. |
| Dot grid         | `dots`            | `--bg-dots`     | Fine dots, 9% of the text colour, 14 px pitch.                                                            |
| Hatch            | `hatch`           | `--bg-hatch`    | Diagonal hairlines, 7% of the text colour.                                                                |
| Vignette         | `vignette`        | `--bg-vignette` | Soft darkening towards the edges (a light tint in the light scheme).                                      |
| Gold double rule | `frame`           | `--bg-frame`    | A thin double border in the warm gold accent (`--color-accent-2`). No letters.                            |

The base of a hero band (the title band on `/blog`, a post, the 404 page and the `/cv` opening screen; `/me` has none) is a gradient from `--color-surface` to `--color-background`: teal-slate to near-black in dark, white to paper in light. The page itself gets grain and dots only; the hero band gets all five. The default is `grain vignette`.

## The switch

`BACKGROUND` in `site.config.mjs` is a space-separated list of layer names, for example `'grain dots vignette'` or `''` for none. The default is `'grain vignette'`. The layout writes it to `<html data-bg="...">`. A single band can override it: `<Hero bg="grain frame">`. There is no script and no query string.

## Readability

Layers are tuned so that text keeps at least 4.5:1 contrast over them in both schemes (checked by sampling rendered pixels under every text run, not by arithmetic on the base colours). If you raise a layer's strength, re-check.

## Adding an approved image later

Nothing is added until the owner approves a specific file.

1. Put the file in `public/images/hero/` (WebP or AVIF, under 150 KB, with the licence or source noted next to it).
2. In `src/styles/background.css` set, on `:root`:
   - `--hero-image: url('/images/hero/<file>');`
   - `--hero-scrim: 1;` so that a scrim keeps text readable over it.
   - optionally `--hero-image-size` and `--hero-image-position`.
3. The image sits above the base gradient and below the layers, so grain, dots and the rest still apply on top.
4. Decorative images need no alt text, because they are CSS backgrounds. Check contrast again with the screenshots procedure.

## Other decorative elements

All are inline SVG or CSS and hidden from assistive technology: the diamond on section dividers. (The hero ornaments of the first `/me` design, a faint node graph, corner marks and a hatch strip, were removed together with the `/me` hero.) The small node graph in the `/me` rail is also decorative: the real links carry `aria-current`. Gold (`--color-gold`) is decoration only in the light scheme (2.37:1 on paper).
