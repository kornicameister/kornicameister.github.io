# Checks

The standards are in [AGENTS.md](../AGENTS.md); this page says how to check them. Everything is light on purpose: a few script gates in CI, the rest by hand.

## Gates (run before every pull request)

| Gate                   | Command                  | Where                            |
| ---------------------- | ------------------------ | -------------------------------- |
| Build                  | `pnpm run build`         | CI (`build.yml`) and locally     |
| Tests                  | `pnpm test`              | CI and locally                   |
| Formatting             | `pnpm run format:check`  | CI and locally                   |
| HTML validity and a11y | `pnpm run validate:html` | CI (after the build) and locally |

`validate:html` runs `html-validate` over `dist/**/*.html` with the recommended and accessibility rule sets ([.htmlvalidate.json](../.htmlvalidate.json)). It needs a fresh `pnpm run build` first. It fails the build workflow on any error. CI also builds with `PREVIEW_ALL=1` and validates that output first, so drafts and future-dated posts are checked ([publishing](publishing.md)).

## axe (by hand, no dependency committed)

axe-core is not a dependency of the site. Run it from a temporary folder through the Playwright server of [.mcp.json](../.mcp.json):

1. `pnpm run build`, then `pnpm run preview --port 4329`.
2. In an empty temporary directory: `npm pack axe-core@4.14.1` and unpack the tarball (verify the newest version with `pnpm view axe-core dist-tags`).
3. In the Playwright client run, for each route (`/`, `/me/`, `/cv/`, `/blog/`, `/404.html`, and one post page when a post exists; add a throwaway post locally and delete it afterwards):

```js
async (page) => {
  await page.goto('http://localhost:4329/me/');
  await page.addScriptTag({ path: '<temp dir>/package/axe.min.js' });
  const r = await page.evaluate(() => axe.run());
  return r.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
};
```

Accept when the list is empty for every route. Run it at 390 and 1280 px wide, and check `document.documentElement.scrollWidth > document.documentElement.clientWidth` (horizontal scroll) in the same pass. Last run: 2027-01-01, axe-core 4.14.1, 390 and 1280 px, `/`, `/me/`, `/cv/`, `/blog/`, a throwaway post and `/404.html`: no violations at any impact level and no horizontal scroll.

## Diagrams (by hand, after a change to how they are drawn)

The tests run the loader and the markup with stand-ins, but not Mermaid or a browser ([diagrams.ts](../src/lib/diagrams.ts)). Add a throwaway post with headings "Diagram 1" and "Diagram 2" and a few `mermaid` blocks, one of them broken ([diagrams](diagrams.md)), and open it in the built preview. In both colour schemes, switched without a reload: every heading is still there, the valid diagrams are drawn, the broken one shows its text, the page does not scroll sideways, and a wide diagram says that it scrolls. With a heading below several diagrams, its navigation link and its `#` address land on it, with and without reduced motion. At 390 and 1280 px, then print the dark page to PDF: the diagrams are readable. Delete the post.

## Lighthouse, mobile (by hand, per route)

For each route (`/`, `/me/`, `/cv/`, `/blog/`, a post page) on the built preview (`pnpm run build`, `pnpm run preview`):

```sh
pnpm dlx lighthouse@13.9.1 http://localhost:4321/<route> --form-factor=mobile --view
```

or Chrome DevTools, Lighthouse tab, Mobile, on a clean profile. Targets are in the [design brief](design-brief.md#baselines-apply-to-every-direction): all four categories at least 95, accessibility 100 as the aim, LCP at most 2.5 s, CLS at most 0.1. It is not an automated gate.

Last run: 2027-01-01, Lighthouse 13.9.1, headless Chrome, mobile profile (default throttling), production build served by `astro preview`, each route three times, median shown (scores of the three runs were identical).

| Route            | Performance | Accessibility | Best practices | SEO | LCP (median) | CLS | TBT |
| ---------------- | ----------- | ------------- | -------------- | --- | ------------ | --- | --- |
| `/`              | 100         | 100           | 100            | 100 | 0.76 s       | 0   | 0   |
| `/me/`           | 100         | 100           | 100            | 100 | 1.15 s       | 0   | 0   |
| `/cv/`           | 100         | 100           | 100            | 69  | 1.34 s       | 0   | 0   |
| `/blog/`         | 100         | 100           | 100            | 100 | 1.66 s       | 0   | 0   |
| a throwaway post | 100         | 100           | 100            | 100 | 1.67 s       | 0   | 0   |
| `/404.html`      | 100         | 100           | 100            | 63  | 1.52 s       | 0   | 0   |

Diagram posts: 2027-01-02, Lighthouse 13.9.1, headless Chrome, mobile, production build on a local static server, five runs each. A demo post with six diagrams, the first just below the first screen: performance 100, TBT 0 to 13 ms, LCP 1.1 to 1.4 s, CLS 0, the other three categories 100. A post that is only one flowchart, visible at load: performance **73 to 76, under the target**, TBT 170 to 270 ms, LCP 5.8 to 6.0 s, CLS 0.004, the other three 100.

Result of the performance pass before the release: nothing to fix. All four targets are met on every route; the only audit below 100 in a category is SEO "page is blocked from indexing" on `/cv/` (69) and on the 404 page (63), which is the intended `noindex` (on `/cv/` until the cut-over, see [cut-over.md](cut-over.md)). The open item about `/` scoring 66 once did not come back in three runs (TBT 0, LCP 0.76 s), so it stays a cold-start artefact. The remaining non-scored insights (render-blocking stylesheet, network dependency tree) cost no score; inlining or splitting CSS is not worth the complexity. Images carry `width` and `height`, fonts are self-hosted with `font-display: swap` and the two text faces are preloaded, and CLS is 0 everywhere. The Open Graph tags were added after this run; they change no request the page makes.

## Dependency freshness

Repeat before each pull request that touches dependencies, and at least monthly. Steps:

1. `pnpm outdated` and, for each package, `pnpm view <package> dist-tags` (the registry is the source, not memory).
2. Node: the current releases per line are in `https://nodejs.org/dist/index.json`; support dates are in `https://raw.githubusercontent.com/nodejs/Release/main/schedule.json`.
3. Pinned Actions: `gh api repos/<owner>/<action>/releases/latest -q .tag_name`, then the commit of that tag with `gh api repos/<owner>/<action>/commits/<tag> -q .sha`; the workflows pin the commit and name the tag in a comment.
4. Patch and minor updates go in with the check. A major update gets its own changelog read and a build, and a note in the pull request. Lockfile and pins stay committed.
5. Record the date and the result below.

### Check for Mermaid: 2027-01-02

`mermaid` added at 12.4.1, the newest 12. 13.0.0 is `latest` and is **not** used: the posts and the publication step stay on major 12 ([diagrams](diagrams.md)). `pnpm outdated` shows only that and `prettier-plugin-astro`.

### Last check: 2027-01-01

| Item                            | Before                        | After     | Note                                                                                                                                                                                                                                                                                             |
| ------------------------------- | ----------------------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `astro`                         | 7.5.7                         | 7.5.8     | Patch, updated.                                                                                                                                                                                                                                                                                  |
| `pnpm` (`packageManager`)       | 12.31.0                       | 12.31.0   | Current. `astro` 7.5.8 and its two fresh dependencies are younger than pnpm's minimum release age, so `pnpm-workspace.yaml` lists them in `minimumReleaseAgeExclude`; pnpm still needs every entry (checked with `pnpm install --frozen-lockfile`). Remove them once they are a day old.         |
| `@astrojs/rss`                  | 4.0.20                        | 4.0.20    | Current.                                                                                                                                                                                                                                                                                         |
| `html-validate`                 | 11.30.0                       | 11.30.0   | Current.                                                                                                                                                                                                                                                                                         |
| `prettier`                      | 3.10.3                        | 3.10.3    | Current.                                                                                                                                                                                                                                                                                         |
| `prettier-plugin-astro`         | 0.14.1                        | 0.14.1    | Major 1.1.2 is available and was **not** adopted: the 1.0 rewrite (Astro 7 compiler, new `astroCompressHTML` option) reformats 8 existing files. Needs its own change that also sets `astroCompressHTML` to match `compressHTML`.                                                                |
| `actions/checkout`              | v4.4.0                        | v7.0.1    | Majors v5 to v7: Node 24 runtime, credentials stored in a separate file, ESM. No input we use changed.                                                                                                                                                                                           |
| `actions/setup-node`            | v4.4.0                        | v7.2.0    | Majors v5 to v7: Node 24 runtime, automatic cache only for npm (pnpm needs `cache: pnpm`, which we set) , new cache outputs.                                                                                                                                                                     |
| `actions/upload-artifact`       | v4.6.2                        | v7.0.2    | Majors v5 to v7: Node 24 runtime, ESM, optional unzipped single-file upload (`archive: false`, not used).                                                                                                                                                                                        |
| `actions/upload-pages-artifact` | v3.0.1                        | v5.0.1    | Majors v4 and v5: uses upload-artifact v7, new `include-hidden-files` input. Used only by the deploy workflow.                                                                                                                                                                                   |
| `pnpm/action-setup`             | v6.1.1                        | v6.1.1    | Current (newest tag, commit 73e4699).                                                                                                                                                                                                                                                            |
| `actions/deploy-pages`          | v4.0.5                        | v5.0.1    | Major v5: Node 24 runtime. Used only by the deploy workflow.                                                                                                                                                                                                                                     |
| Node                            | `>=22.23.4` in `package.json` | unchanged | CI resolves the newest 22.x (22.24.0). Node 22 enters end of life on 2027-04-30; Node 24 (24.24.0, maintenance since 2026-10-20, end of life 2028-04-30) and Node 26 (26.15.1, LTS, EOL 2029-04-30) are current. Moving the minimum is an owner decision because it forces a local Node upgrade. |
