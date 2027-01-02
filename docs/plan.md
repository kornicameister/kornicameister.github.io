# Plan

Five small increments in this repository, then later items. Each increment is one pull request of worker size, ends with a build that runs locally, and does not change what `master` serves until increment 5. Related: [ADR 0001](adr/0001-one-repo-astro-site-three-routes.md) (Proposed; the owner's decisions of 2026-12-31 are recorded there and summarised below).

## Decisions (owner, 2026-12-31)

- `/` is a landing page (brain navigation to `/me`, `/cv`, `/blog`), not a redirect. This supersedes the first decision, "`/` redirects to `/me`".
- One shared layout and navigation across `/me`, `/cv`, `/blog`; `/cv` is wrapped in the layout.
- `/CV/` (CV repository's project page) becomes a quiet redirect to `/cv/` after the cut-over; until the owner approves, `/CV/` stays untouched. The CV repository stays the source of the CV data and is built into `/cv` at deploy.
- `korni` is retired without redirects.
- Design: direction A, tokens, `frontend-design` skill.
- `/blog` starts empty; later many articles, a schedule and LinkedIn teasers.
- After cloning, run `pnpm run skills:restore` to install the skills pinned in `skills-lock.json`.
- Custom domain later (one `CNAME`); no costs now.

## Verified Pages facts

One tree serves `/me`, `/blog`, `/cv`; a missing path is a plain `404`; directory names are case-sensitive (`/cv/`, `/Cv/`, `/CV/` are independent); after a repository rename the old project URL is `404` and the new one deploys in about 30 s; custom-domain inheritance is documented but untested. Details in the ADR.

Gates for all increments: `pnpm run build` succeeds, Prettier check passes on changed files, the Lighthouse baselines of the [design brief](design-brief.md) are met on the built output of each new route (by hand).

## 1. Skeleton and `/me`

- Astro project (`package.json`, lockfile, `astro.config.mjs` with `site` constant), one layout with navigation across `/me`, `/cv`, `/blog`, design tokens in CSS (direction A), a 404 page, `/` (first a redirect to `/me`, later a landing page), `/me` from verified public facts, a `/cv` placeholder inside the layout, an empty `/blog` with an RSS feed, a build workflow (artifact only) and an inert deploy workflow.
- Needs from the owner: review of the `/me` text (items marked `needs owner input`).
- Accepts when: `pnpm run build` produces `dist/me/index.html` and `dist/index.html` (the landing page; it was a meta refresh to `/me/` before the brain navigation); no external request in the built HTML (checked with `grep -R "https://" dist` apart from own links); no JavaScript in `dist` except the two small scroll-spy scripts (the navigation works without them); skip link, landmarks and focus outline present; Lighthouse accessibility 100 on `/me`.

## 2. `/blog` empty, feed ready

- PR #2 includes the typed content collection, the empty `/blog` index, `/blog/rss.xml`, and canonical and Open Graph tags in the layout.
- The sitemap remains pending.
- Accepts when: with an empty collection `/blog` renders the empty state and `rss.xml` is a valid feed with zero items; a throwaway post added only in a local test (not committed) appears in the index, the feed and the sitemap with the canonical URL on this site, and a future-dated post does not; a post that breaks the schema fails the build.

## 3. `/cv` built at deploy

- Change in the CV repository first (own pull request there): `base` read from an environment variable, default `/CV`. Then a script here that checks out the CV repository at a pinned ref into `.cv-source/`, builds its web version for `/cv`, and copies the output into `dist/cv`.
- Accepts when: after `pnpm run build:all`, `dist/cv/index.html` exists and its assets resolve under `/cv/`; `astro preview` shows `/me`, `/blog` and `/cv` working; the CV repository's own `/CV/` build is unchanged by default; the pinned ref is one value in one file.
- Risk: needs Docker for the CV JSON step. If it is missing locally, the script fails with a clear message.

## 4. Deploy workflow and preview

- PR #2 includes an artifact workflow for pull requests and manual runs. The separate Pages workflow runs daily and on manual dispatch, only on `master`, and requires the repository variable `DEPLOY_ENABLED` set to `true`.
- Verification of a manual artifact build on GitHub remains pending until the workflow is on the default branch. The owner enables Pages deployment in increment 5.
- Accepts when: a pull request produces a downloadable artifact that opens locally with all three routes; the deploy job cannot run from a branch other than `master`; no secret is used; the workflow never touches the live site during pull requests.

## 5. Cut-over and retirement (owner approves each step)

1. Switch the Pages source of this repository and run the deploy once; check `/me`, `/blog`, `/cv` and the landing page `/`.
2. `CV` repository: replace its Pages deployment with a one-page stub that redirects quietly to `/cv/` (immediate meta refresh, canonical link), then stop its other web deploys. `/CV/` is untouched until this step is approved.
3. `korni` repository: archive, disable Pages. No redirects.
4. Remove the old redirecting `index.html` (replaced by the new landing page at `/`).

- Accepts when: the three routes answer on `https://kornicameister.github.io`, `/CV/` redirects to `/cv/`, `/korni/` is gone, and the rollback (switch the source back) is written down in the pull request.

## Later (separate items, not in the first pull request)

- **L1. Publisher adapter in the pipeline project.** Pushes an approved package to a branch of this repository and opens a pull request. Accepts when a package becomes a pull request containing the Markdown file and assets and nothing else.
- **L2. Scheduled publishing.** Future `pubDate` keeps a post out of the build; a scheduled workflow (or a manual dispatch) rebuilds and deploys on the day; the owner's approval is the merge of that post's pull request. Accepts when a post dated tomorrow is absent today and present after the scheduled run.
- **L3. LinkedIn teaser packages.** The pipeline produces, per approved post, an excerpt plus the canonical blog link for manual posting on LinkedIn. Accepts when the package text contains the excerpt and the exact canonical URL of the published post. Nothing is posted automatically.
- **L4. Custom domain.** `CNAME` file, `site` constant, canonical and feed check. Starts when the owner has bought the domain.
