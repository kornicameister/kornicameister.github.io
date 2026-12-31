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

Unverified: the Pages probe at `/tmp/lkt/research-publishing/pages-probe.md` did not exist when this record was written, so every statement below about GitHub Pages behaviour is marked unverified and listed under Open questions. Verify against https://docs.github.com/en/pages.

## Decision

We will build one Astro static site in this repository with three routes.

1. **Stack.** Astro, static output, plain CSS with design tokens, no UI framework and no runtime JavaScript by default. `site` is set from one constant so a custom domain changes one value. Same toolchain as the CV web, so skills and knowledge carry over.
2. **Routes.** `/me` (hand-written page), `/blog` (content collection), `/cv` (generated, see 3). `/` shows a minimal page that links to the three routes. Whether `/` redirects to `/me` is an owner decision.
3. **CV at deploy: checkout of the CV repository.** The deploy workflow checks out the public CV repository at a pinned ref into an untracked directory, builds its web version with the base path `/cv`, and copies the result into `dist/cv`. The CV repository stays the source of truth and keeps its own `/CV/` deployment until the owner switches it. This needs one small change in the CV repository: read `base` from an environment variable and keep `/CV` as the default.
4. **Blog.** Markdown files in an Astro content collection with a typed schema (title, description, publication date, optional update date, draft flag, tags, teaser text). The feed is generated with `@astrojs/rss`. Each post has a canonical URL on this site, an Open Graph description and an entry in the sitemap. Posts dated in the future are not built. With no posts, `/blog` shows an empty state and the feed is a valid feed with no items.
5. **Publishing flow.** The pipeline never writes to `master`. It pushes an approved package (Markdown, assets, teaser text) to a branch of this repository and opens a pull request. Merging that pull request is the approval of the post. Scheduling and LinkedIn teasers are later, separate increments.
6. **Retirement.** `/korni/`: archive the repository and disable its Pages when the new site is live; no redirect. `/CV/`: after the switch, the CV repository's last Pages deployment is replaced by a single static page that says the CV moved to `/cv` (meta refresh plus link), then its web deploy is disabled. The CV repository keeps building the PDF and JSON.
7. **Cost.** Only free GitHub features. No paid plan, service, domain or font. No analytics.
8. **Custom domain, later.** Add a `CNAME` file to the published output, change the `site` constant, and re-check canonical URLs and the feed. No other change.
9. **Preview.** A pull request builds the site and uploads the output as a workflow artifact for download. It does not deploy, because a Pages deployment replaces the live site. The deploy workflow starts as manual dispatch only.

### Compared options for the CV build

| Option | For | Against |
| --- | --- | --- |
| Checkout of the CV repository in the workflow (chosen) | CV stays the source of truth; no token for a public repository; one workflow; pinned ref gives reproducible builds | Site build runs the CV toolchain (Node plus Docker for `yaml-to-json`); the CV repository needs a base-path switch; CV changes reach the site only when the site is rebuilt |
| CV repository publishes its web build as an artifact or release asset | Clear contract; the site does not need the CV toolchain | The base path is fixed at build time, so the CV repository must build for `/cv`, which breaks its own `/CV/` deployment until the switch; downloading across repositories and triggering a site rebuild on CV changes needs either a token (a secret) or polling; two places to keep in step |
| Move the CV generator into this repository | One repository, one build | Two sources of truth or a lost one; the PDF pipeline and Docker image move too; the owner said the CV repository stays the source |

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
- CV repository (local checkout `/Users/tomasztrebski/dev/CV`): `CLAUDE.md`, `Makefile` (target `web`), `web/astro.config.mjs`, `web/package.json`, `.github/workflows/deploy-web.yml`, `.github/workflows/ci.yml`.
- https://docs.github.com/en/pages (Pages behaviour, custom domains, publishing source; not yet verified for the claims below).
- https://docs.astro.build/en/guides/content-collections/ and https://docs.astro.build/en/recipes/rss/

## Open questions

Needs the owner's decision:

1. Approve the cut-over (switching the Pages source of this repository to a workflow deployment) and its date. Until then nothing deploys.
2. Does `/` redirect to `/me` or stay a small landing page?
3. `/cv` look: standalone CV web build with a link back, or wrapped in the site layout (more coupling to the CV repository)?
4. Which pinned CV ref: a tag the owner moves on purpose, or the head of `master` each build?
5. How does the pipeline get write access to this repository: the owner's local `gh` login (no stored secret, recommended) or a fine-grained token kept as a secret?
6. Design direction and fonts: see the design brief.
7. Is the GitHub Actions budget available for the deploy workflow? If not, the fallback is a local build pushed to a publishing branch; unverified whether that path is affected.

Unverified Pages claims (probe missing):

- A user site repository and project sites (`/CV/`, `/korni/`) are served side by side; a `cv` directory in the user site and the project site `/CV/` do not collide, and paths are case-sensitive.
- A Pages deployment from a workflow replaces the entire user site; there is no per-pull-request preview on the same host.
- Switching the publishing source from branch to workflow is reversible without downtime.
- After a custom domain is set, requests to `kornicameister.github.io` redirect to it.
- Environment protection (required reviewer on the `github-pages` environment) is available on a free public repository.
- Soft limits (site size, bandwidth, build frequency) are far above this site's needs.
