# Search, sharing and the PDF name

What is generated for crawlers and link previews, and where to change it.

## robots.txt and sitemap.xml

Both are generated at build by endpoints, with no dependency: `src/pages/robots.txt.ts` and `src/pages/sitemap.xml.ts` (helpers and tests: `src/lib/site-map.ts`, `src/lib/site-map.test.mjs`). The address comes from `SITE` in `site.config.mjs`.

- `robots.txt` allows everything and names the sitemap. `/cv/` is not disallowed on purpose: a crawler must be able to fetch the page to see its `noindex`.
- `sitemap.xml` lists `/`, `/me/`, `/blog/` and every visible post (no drafts, no future-dated posts). `/cv/` is listed only when it is indexable. `/404` is never listed.

## Canonical and Open Graph

`src/layouts/Layout.astro` writes them on every page: `canonical` and `og:url` (absolute, from `SITE` and the page path), `og:type` (`article` for posts, `website` elsewhere), `og:site_name`, `og:title`, `og:description`, the image tags and `twitter:card`. The 404 page has no canonical link and no `og:url`, because it has no address of its own.

Check after a build: `grep -h -o '<link rel="canonical"[^>]*>\|<meta property="og:[^>]*>' dist/*.html dist/*/index.html`.

## /cv and the index

`CV_NOINDEX` in `site.config.mjs` (default `true`) adds `<meta name="robots" content="noindex">` to `/cv/` and keeps it out of the sitemap. Set it to `false` at the cut-over, see [cut-over.md](cut-over.md). One constant drives both.

## Open Graph image

One default card for every page, except a blog post whose [header image](post-front-matter.md#header-image) can serve as one: `public/img/og-default.<hash>.png`, 1200 x 630 px, under 300 KB, no metadata. It shows the blurred site background (`public/img/bg-main.webp`, 70% scrim), the gold TT monogram, the name, the quote from `PROFILE.quote` and the site address, in the site's self-hosted fonts. The background is AI-assisted, so the footer note stays.

Regenerate after a change of the quote, the address, the fonts or the background:

```sh
pnpm run og:build
```

It needs Chrome or Chromium (`CHROME_PATH` if it is not in the usual place) and nothing else: the card is an HTML page drawn from the site's own files and screenshotted headless. It writes the PNG under a content-hashed name (older copies are removed) and the path, size and alt text to `src/lib/og.generated.json`, which the layout reads. Commit both. The output is deterministic: the same inputs give the same file. `pnpm test` checks that the file exists, has the size, dimensions and alt text the manifest says and carries no metadata chunks. Check by hand with `exiftool public/img/og-default.*.png`.

Contrast: the text is at least 5:1 on the pixels under it (measured on the PNG: name and quote 9.7:1, gold text 5.1:1).

Per-post images for later posts are not done; the convention is open in issue 7.

## Saved name of the CV PDF

The button on `/cv/` links to the content-hashed file (`/cv/cv.<hash>.pdf`, for caching) and sets `download="CV.<timestamp>.pdf"`. The timestamp is `builtAt` from `src/data/cv.meta.json`: the time the CV repository's CI run finished (the `updated_at` of the run `scripts/fetch-cv.mjs` picks), in UTC, whole seconds, with dashes instead of colons, for example `CV.2027-01-01T10-16-43Z.pdf`. Code and tests: `src/lib/cv-download.mjs`. The build fails when `builtAt` is missing or malformed.

`download` is honoured by every current browser for same-origin links, and the preview of the built site downloads the right file in Chromium (checked). If a browser ignores it, the visitor gets the PDF in the viewer or under the hashed name; the file is still valid. Firefox and Safari were not run here; open the button there before the cut-over.
