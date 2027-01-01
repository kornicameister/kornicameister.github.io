# Checks

The standards are in [AGENTS.md](../AGENTS.md); this page says how to check them. Everything is light on purpose: one script gate in CI, the rest by hand.

## Gates (run before every pull request)

| Gate                   | Command                  | Where                            |
| ---------------------- | ------------------------ | -------------------------------- |
| Build                  | `pnpm run build`         | CI (`build.yml`) and locally     |
| Formatting             | `pnpm run format:check`  | CI and locally                   |
| HTML validity and a11y | `pnpm run validate:html` | CI (after the build) and locally |

`validate:html` runs `html-validate` over `dist/**/*.html` with the recommended and accessibility rule sets ([.htmlvalidate.json](../.htmlvalidate.json)). It needs a fresh `pnpm run build` first. It fails the build workflow on any error. One narrow exception: `no-inline-style` allows the property `text-align` (table cell alignment from Markdown); see [typography](typography.md).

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

Accept when the list is empty for every route. Last run: 2027-01-01, axe-core 4.14.1, desktop viewport, `/`, `/me/`, `/cv/`, `/blog/`, a throwaway post and `/404.html`: no violations at any impact level.

## Lighthouse, mobile (by hand, per route)

For each route (`/`, `/me/`, `/cv/`, `/blog/`, a post page) on the built preview (`pnpm run build`, `pnpm run preview`):

```sh
pnpm dlx lighthouse@13.9.1 http://localhost:4321/<route> --form-factor=mobile --view
```

or Chrome DevTools, Lighthouse tab, Mobile, on a clean profile. Targets are in the [design brief](design-brief.md#baselines-apply-to-every-direction): all four categories at least 95, accessibility 100 as the aim, LCP at most 2.5 s, CLS at most 0.1. It is not an automated gate.

Last run: 2027-01-01, Lighthouse 13.9.1, headless Chrome, mobile profile, local preview.

| Route            | Performance | Accessibility | Best practices | SEO |
| ---------------- | ----------- | ------------- | -------------- | --- |
| `/`              | 66          | 100           | 100            | 100 |
| `/me/`           | 100         | 100           | 100            | 100 |
| `/cv/`           | 100         | 100           | 100            | 63  |
| `/blog/`         | 100         | 100           | 100            | 100 |
| a throwaway post | 100         | 100           | 100            | 100 |

Open items for the performance pass before the release (not fixed here): `/` scored 66 on performance once (total blocking time about 4.6 s). It did not reproduce: nine later runs on production builds scored 100 on all of them (TBT 0 to 30 ms, LCP 0.8 to 1.2 s), with the brain effects on, off and before the glow was added, so that result is probably a cold-start or machine-load artefact. Measure `/` again on a quiet machine. `/cv/` SEO 63 is the audit "page is blocked from indexing", which is the intended `noindex` on that route.

## Dependency freshness

Repeat before each pull request that touches dependencies, and at least monthly. Steps:

1. `pnpm outdated` and, for each package, `pnpm view <package> dist-tags` (the registry is the source, not memory).
2. Node: the current releases per line are in `https://nodejs.org/dist/index.json`; support dates are in `https://raw.githubusercontent.com/nodejs/Release/main/schedule.json`.
3. Pinned Actions: `gh api repos/<owner>/<action>/releases/latest -q .tag_name`, then the commit of that tag with `gh api repos/<owner>/<action>/commits/<tag> -q .sha`; the workflows pin the commit and name the tag in a comment.
4. Patch and minor updates go in with the check. A major update gets its own changelog read and a build, and a note in the pull request. Lockfile and pins stay committed.
5. Record the date and the result below.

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
| `actions/upload-pages-artifact` | v3.0.1                        | v5.0.1    | Majors v4 and v5: uses upload-artifact v7, new `include-hidden-files` input. Used only by the inert deploy workflow.                                                                                                                                                                             |
| `pnpm/action-setup`             | v6.1.1                        | v6.1.1    | Current (newest tag, commit 73e4699).                                                                                                                                                                                                                                                            |
| `actions/deploy-pages`          | v4.0.5                        | v5.0.1    | Major v5: Node 24 runtime. Inert deploy workflow, not exercised.                                                                                                                                                                                                                                 |
| Node                            | `>=22.23.4` in `package.json` | unchanged | CI resolves the newest 22.x (22.24.0). Node 22 enters end of life on 2027-04-30; Node 24 (24.24.0, maintenance since 2026-10-20, end of life 2028-04-30) and Node 26 (26.15.1, LTS, EOL 2029-04-30) are current. Moving the minimum is an owner decision because it forces a local Node upgrade. |
