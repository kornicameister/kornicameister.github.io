# Plan

Five small increments in this repository, then later items. Each increment is one pull request of worker size, ends with a build that runs locally, and does not change what `master` serves until increment 5. Related: [ADR 0001](adr/0001-one-repo-astro-site-three-routes.md) (Proposed; decisions it lists are the owner's).

Gates for all increments: `npm run build` succeeds, Prettier check passes on changed files, the Lighthouse baselines of the [design brief](design-brief.md) are met on the built output of each new route (by hand).

## 1. Skeleton and `/me`

- Astro project (`package.json`, lockfile, `astro.config.mjs` with `site` constant), one layout, design tokens in CSS, a 404 page, a minimal `/` page, and `/me` with owner-approved text.
- Needs from the owner: the design direction and the `/me` text.
- Accepts when: `npm run build` produces `dist/me/index.html` and `dist/index.html`; no external request in the built HTML (checked with `grep -R "https://" dist` apart from own links); no JavaScript file in `dist`; skip link, landmarks and focus outline present; Lighthouse accessibility 100 on `/me`.

## 2. `/blog` empty, feed ready

- Content collection with the typed schema, `/blog` index with a neutral empty state, `/blog/rss.xml` generated from the collection, sitemap, canonical and Open Graph tags in the layout. No sample post.
- Accepts when: with an empty collection `/blog` renders the empty state and `rss.xml` is a valid feed with zero items; a throwaway post added only in a local test (not committed) appears in the index, the feed and the sitemap with the canonical URL on this site, and a future-dated post does not; a post that breaks the schema fails the build.

## 3. `/cv` built at deploy

- Change in the CV repository first (own pull request there): `base` read from an environment variable, default `/CV`. Then a script here that checks out the CV repository at a pinned ref into `.cv-source/`, builds its web version for `/cv`, and copies the output into `dist/cv`.
- Accepts when: after `npm run build:all`, `dist/cv/index.html` exists and its assets resolve under `/cv/`; `astro preview` shows `/me`, `/blog` and `/cv` working; the CV repository's own `/CV/` build is unchanged by default; the pinned ref is one value in one file.
- Risk: needs Docker for the CV JSON step. If it is missing locally, the script fails with a clear message.

## 4. Deploy workflow and preview

- Workflow with two jobs: build (on pull requests and manual runs) uploads `dist/` as a workflow artifact; deploy (manual dispatch only, on `master`) publishes through the Pages actions. The deploy job is not run before increment 5.
- Accepts when: a pull request produces a downloadable artifact that opens locally with all three routes; the deploy job cannot run from a branch other than `master`; no secret is used; the workflow never touches the live site during pull requests.

## 5. Cut-over and retirement (owner approves each step)

1. Switch the Pages source of this repository and run the deploy once; check `/me`, `/blog`, `/cv`, `/`.
2. `CV` repository: replace its last Pages deployment with the static "moved to /cv" page, then disable its web deploy.
3. `korni` repository: archive, disable Pages.
4. Remove the old redirecting `index.html` (replaced by the new `/`).

- Accepts when: the three routes answer on `https://kornicameister.github.io`, `/CV/` shows the moved page, `/korni/` is gone, and the rollback (switch the source back) is written down in the pull request.

## Later (separate items, not in the first pull request)

- **L1. Publisher adapter in the pipeline project.** Pushes an approved package to a branch of this repository and opens a pull request. Accepts when a package becomes a pull request containing the Markdown file and assets and nothing else.
- **L2. Scheduled publishing.** Future `pubDate` keeps a post out of the build; a scheduled workflow (or a manual dispatch) rebuilds and deploys on the day; the owner's approval is the merge of that post's pull request. Accepts when a post dated tomorrow is absent today and present after the scheduled run.
- **L3. LinkedIn teaser packages.** The pipeline produces, per approved post, an excerpt plus the canonical blog link for manual posting on LinkedIn. Accepts when the package text contains the excerpt and the exact canonical URL of the published post. Nothing is posted automatically.
- **L4. Custom domain.** `CNAME` file, `site` constant, canonical and feed check. Starts when the owner has bought the domain.
