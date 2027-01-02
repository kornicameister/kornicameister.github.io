# 0001: One repository, Astro static site, three routes

- Status: Proposed
- Date: 2026-12-31
- Related: [plan](../plan.md), [design brief](../design-brief.md), [skills](../skills.md)

## Context

Verified from the repositories on 2026-12-31:

- This repository is the GitHub Pages user site. `master` holds `index.html` (a five second `meta refresh` to `https://kornicameister.github.io/korni/`) and `LICENSE`. History shows a Jekyll attempt that was reverted.
- `korni` is an Astro one-pager that is to be retired. No redirects are needed.
- `CV` (public) keeps the CV as YAML under `data/`, expands `!include` directives with `expand_includes.py`, and builds `build/cv.json` with Docker (`ingy/yaml-to-json`) through `make`. The PDF needs a Docker pandoc image. Its web version is an Astro project in `web/` with `base: '/CV'` and `site: 'https://kornicameister.github.io'`, built by `make web` (copies `build/cv.json` and `media/` into `web/`) and deployed to Pages by `.github/workflows/deploy-web.yml`. The CV repository also has a translation job that uses AWS credentials; the site must not depend on it.
- The owner's target is one repository serving `/me`, `/blog` and `/cv` on `kornicameister.github.io`, a custom domain later (to be bought by the owner, not now), zero running cost, and technical posts published from a separate pipeline with a human approving every post. LinkedIn receives an excerpt and a link to the blog. dev.to and Hashnode are not wanted.
- Initial scope (owner, 2026-12-31): `/me` and `/cv` filled, `/blog` present but empty with a neutral empty state and a working RSS feed. Later: many articles from the owner's work in several repositories, a publication schedule, and LinkedIn teasers.

GitHub Pages facts, verified on 2026-12-31 with a throwaway synthetic repository (since disabled) and GitHub's documentation:

- One Pages tree can serve several directories (`/me/`, `/blog/`, `/cv/` each answered `200`).
- A missing path returns `404` and the site's own `404.html`; there is no redirect.
- Directory names are case-sensitive: `/cv/` and `/Cv/` resolved independently, and `/CV/` returned `404` while only `cv` and `Cv` existed.
- After a repository rename the old project URL returned `404` (no redirect). The new URL deployed by itself in about 30 seconds.
- Documented but not tested: a custom domain is inherited by the project sites of the same account (https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/about-custom-domains-and-github-pages#using-a-custom-domain-across-multiple-repositories). Not tested: the status and path handling of old `github.io` URLs after a custom domain is set, and a case-only repository rename.

## Decision

We will build one Astro static site in this repository with three routes.

1. **Stack.** Astro, static output, plain CSS with design tokens, no UI framework. The only JavaScript on the site is scroll-spy code, one script for the section navigation and one for the `/cv` dot rail; everything else (including the `/cv` job list, which uses native `<details>`) works without it, and the section links work as plain anchors when it does not run. `site` is set from one constant so a custom domain changes one value. Same toolchain as the CV web, so skills and knowledge carry over.
2. **Routes.** `/me` (hand-written page), `/blog` (content collection), `/cv` (generated, see 3). `/` is a landing page, not a redirect (owner decision, supersedes the earlier "`/` redirects to `/me`"): a full-height brain with the CV quote as headline and three real links (Me, CV, Blog), which is also the site map. Every page has its own brain as navigation (see `docs/navigation.md`). All three routes share one layout with one navigation (`/me`, `/cv`, `/blog`).
3. **CV at deploy: checkout of the CV repository.** The deploy workflow checks out the public CV repository at a pinned ref into an untracked directory, builds its web version with the base path `/cv`, and copies the result into `dist/cv`. `/cv` is wrapped in the site layout (header and navigation), not a standalone page (owner decision); the CV build supplies the content and the layout supplies the frame. The CV repository stays the source of truth and keeps its own `/CV/` deployment until the owner switches it. This needs one small change in the CV repository: read `base` from an environment variable and keep `/CV` as the default.
4. **Blog.** Markdown files in an Astro content collection with a typed schema (title, description, publication date, optional update date, draft flag, tags, teaser text). The feed is generated with `@astrojs/rss`. Each post has a canonical URL on this site, an Open Graph description and an entry in the sitemap. Posts dated in the future are not built. With no posts, `/blog` shows an empty state and the feed is a valid feed with no items.
5. **Publishing flow.** The pipeline never writes to `master`. It pushes an approved package (Markdown, assets, teaser text) to a branch of this repository and opens a pull request. The owner approves the post before that pull request is opened, and it may auto-merge once the required checks pass ([AGENTS.md](../../AGENTS.md)). Scheduling and LinkedIn teasers are later, separate increments.
6. **Retirement.** `/korni/`: retired without redirects (owner decision): archive the repository and disable its Pages when the new site is live. `/CV/`: `kornicameister.github.io/CV/` is the project page of the CV repository. After the cut-over the CV repository's Pages serves a one-page stub that redirects quietly to `/cv/` (immediate `meta refresh` plus canonical link, no message), then its other web deploys stop. `/CV/` stays untouched until the owner approves the cut-over. The CV repository keeps building the PDF and JSON.
7. **Cost.** Only free GitHub features. No paid plan, service, domain or font. No analytics.
   7a. **Design (owner decision).** Direction A of the [design brief](../design-brief.md), CSS in design tokens, built with the `frontend-design` skill; the owner delegated taste to the skills. Clean and accessible. Fonts are self-hosted (decided at implementation, see the Fonts row of the constraints table), not system fonts.
8. **Custom domain, later.** Add a `CNAME` file to the published output (a single `CNAME`, no cost now), change the `site` constant, and re-check canonical URLs and the feed. No other change.
9. **Preview.** A pull request builds the site and uploads the output as a workflow artifact for download. It does not deploy, because a Pages deployment replaces the live site. The deploy workflow started as manual dispatch only; it now runs on every push to `master` and daily for future-dated posts ([publishing](../publishing.md)).

### Compared options for the CV build

| Option                                                                | For                                                                                                                | Against                                                                                                                                                                                                                                                                                      |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Checkout of the CV repository in the workflow (chosen)                | CV stays the source of truth; no token for a public repository; one workflow; pinned ref gives reproducible builds | Site build runs the CV toolchain (Node plus Docker for `yaml-to-json`); the CV repository needs a base-path switch; CV changes reach the site only when the site is rebuilt                                                                                                                  |
| CV repository publishes its web build as an artifact or release asset | Clear contract; the site does not need the CV toolchain                                                            | The base path is fixed at build time, so the CV repository must build for `/cv`, which breaks its own `/CV/` deployment until the switch; downloading across repositories and triggering a site rebuild on CV changes needs either a token (a secret) or polling; two places to keep in step |
| Move the CV generator into this repository                            | One repository, one build                                                                                          | Two sources of truth or a lost one; the PDF pipeline and Docker image move too; the owner said the CV repository stays the source                                                                                                                                                            |

### Alternatives rejected

- **Three repositories with a shared style package.** Three deployments, but a user site still has to own the root, so the user site repository ends up as a router or a redirect anyway. A shared package needs publishing and version bumps across repositories; for three small routes the cost exceeds the benefit.
- **Hashnode or dev.to.** The owner does not want them. They would also move canonical control, design and the feed to a third party. Cross-posting can be reconsidered later; canonical URLs here already allow it.
- **Jekyll or Hugo.** A Jekyll attempt was already reverted in this repository's history, and the CV web is Astro. Hugo is a fair option but has no reuse with the CV web.

## Consequences

- Easier: one design system, one feed, one canonical host, a clear home for the three routes, posts reviewed as pull requests.
- Harder: the deploy build depends on the CV repository (pinned ref, Docker on the runner, one change there); every deploy replaces the whole site, so previews cannot live on the live host.
- Switching the Pages source of this repository to a workflow deployment is the cut-over and changes what the world sees. It happens only when the owner approves.
- Content from several repositories arrives only through the pipeline's pull requests, so this repository never needs access to the private sources.
- A scheduled post needs a rebuild at its publication time (later increment).

## Sources

- `index.html` and `LICENSE` on `master` of this repository.
- [CV repository](https://github.com/kornicameister/CV), including its [build targets](https://github.com/kornicameister/CV/blob/HEAD/Makefile), [web configuration](https://github.com/kornicameister/CV/tree/HEAD/web) and [workflows](https://github.com/kornicameister/CV/tree/HEAD/.github/workflows).
- https://docs.github.com/en/pages (Pages behaviour, custom domains, publishing source; not yet verified for the claims below).
- https://docs.astro.build/en/guides/content-collections/ and https://docs.astro.build/en/recipes/rss/

## Decisions recorded by the owner (2026-12-31)

1. `/` is a landing page with the brain as navigation to `/me`, `/cv` and `/blog`. It is no longer a redirect (superseded decision: the earlier "`/` redirects to `/me`").
2. One shared layout with clear navigation across `/me`, `/cv`, `/blog`; `/cv` is wrapped in the layout.
3. `kornicameister.github.io/CV/` is replaced after the cut-over by a quiet redirect to `/cv/` (a one-page stub served by the CV repository's Pages). The CV repository stays the source of truth of the CV data and is built into `/cv` at deploy. `/CV/` keeps working untouched until the owner approves the cut-over.
4. `korni` is retired without redirects.
5. Design: direction A, tokens, `frontend-design` skill; taste delegated to the skills.
6. `/blog` starts empty (neutral empty state, RSS ready). Later: many articles, a publication schedule and LinkedIn teasers.
7. Skills are not vendored: they are installed with the pinned `skills` CLI from exact commits and recorded in a committed `skills-lock.json` (restore with `pnpm run skills:restore`, see [skills](../skills.md)). Updates are a pinned CLI bump or `skills update`, then a reviewed lockfile diff.
8. Custom domain later (single `CNAME`); no costs now.

## Open questions

Needs the owner's decision:

1. Approve the cut-over (switching the Pages source of this repository to a workflow deployment) and its date. Until then nothing deploys.
2. Which pinned CV ref: a tag the owner moves on purpose, or the head of `master` each build?
3. How does the pipeline get write access to this repository: the owner's local `gh` login (no stored secret, recommended) or a fine-grained token kept as a secret?
4. Dark mode follows the system only or gets a toggle (a toggle needs JavaScript); portrait on `/me` yes or no. Fonts are decided: self-hosted.
5. Is the GitHub Actions budget available for the deploy workflow? If not, the fallback is a local build pushed to a publishing branch; unverified whether that path is affected.

Still unverified (not covered by the probe):

- A Pages deployment from a workflow replaces the entire user site; there is no per-pull-request preview on the same host.
- Switching the publishing source from branch to workflow is reversible without downtime.
- After a custom domain is set, what old `github.io` URLs return (status, path kept or not).
- A case-only repository rename (`CV` to `cv`).
- Environment protection (required reviewer on the `github-pages` environment) is available on a free public repository.
- Soft limits (site size, bandwidth, build frequency) are far above this site's needs.
- Whether a `cv` directory in the user site collides with the `/CV/` project site: only case-sensitivity of directories inside one site was tested, not a user-site folder against a project site of the same name in another case.

## Design notes (implementation)

The engineering standards (HTML, CSS, animation, accessibility) are in [AGENTS.md](../../AGENTS.md); the checks are in [docs/checks.md](../checks.md).

- **No hero on `/me`.** The page starts with its content; the owner rejected the wide hero band. The other pages keep a compact title band (`/blog`, a post, the 404 page) and `/cv` keeps its full-height opening screen.
- **Header contract.** One sticky bar on every page, in the layout. Top row: the name (wordmark) on the left, the links Me, CV and Blog (`aria-current` on the current one) and the external links GitHub and LinkedIn (`rel="noopener noreferrer"`, text links; inline glyphs on phones) on the right. Second row of the same bar: the quote from the CV data (`quote`), one line, truncated with an ellipsis. The links are fixed in `PROFILE` in `site.config.mjs` (`rel="me noopener"`, no tracking parameters). The quote comes from `src/data/cv.json` when that is the real CV; builds without it use the text in `PROFILE`, never the synthetic sample. Solid page-colour background and a hairline below. Height 5.25 rem. On phones (640 px and below) only the name row is sticky; the quote row, with the profile links on the right, scrolls away and the quote may take two lines. On `/` the quote is the page headline and is not repeated in the header: on phones the second row holds the profile links only, and from 641 px to 76 rem it is dropped.
- **One h1 per page.** On `/me` the quote is the h1 (the page has no other title, and the quote is the first thing a reader meets); on every other page the page title is the h1 and the quote is a plain paragraph.
- **JavaScript.** Only scroll-spy code: `src/lib/scroll-spy.ts` (section navigation) and `src/lib/cv-nav.ts` (the `/cv` dot rail). Both are progressive enhancement; the links are plain anchors without them. No icon font, no analytics.
- **Fonts.** Self-hosted open fonts (DejaVu Serif, IBM Plex Mono as "Site Mono"), no request to another site.
