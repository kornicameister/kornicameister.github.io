# Repository instructions

> Premature optimization is the root of all evil.

This is the owner's personal site, served from `https://kornicameister.github.io` (a GitHub Pages user site). The target is one repository with three addresses: `/me`, `/blog` and `/cv`. The decision and its open points are in [ADR 0001](docs/adr/0001-one-repo-astro-site-three-routes.md), the rollout in [docs/plan.md](docs/plan.md), the visual options in [docs/design-brief.md](docs/design-brief.md).

## Live site first

`master` is what the world sees. Until the owner approves a switch, `master` keeps serving the current `index.html`, and the old sites (`/korni/`, `/CV/`) keep working from their own repositories. Do not change `master` directly, do not push to it, and do not touch the Pages settings.

## Git and pull requests

- Work on a branch and submit a pull request. Use draft PRs until the owner reviews.
- Conventional Commits for every commit and the PR title. No signatures and no automatic co-author trailers.
- Do not merge. The owner merges.

## Scope and cost

- Zero cost: no paid services, plans, domains or hosted tools. A custom domain is a later owner purchase (one `CNAME` file when it happens).
- No tracking, no analytics, no third-party scripts, fonts or embeds at runtime. Fonts are system fonts or self-hosted with an open licence.
- No secrets in Git. Nothing leaves the repository except through a reviewed pull request.
- Content is published only with the owner's approval of each post.

## Stack and layout (target)

Astro static site, plain CSS, no UI framework until a page needs one. Routes: `/me`, `/blog` (Markdown content collection, RSS), `/cv` (built at deploy from the CV repository, which stays the source of truth). Keep files small and the dependency list short.

## Skills

Agent skills are not committed. After a clone run `pnpm run skills:restore`; it installs the skills pinned in `skills-lock.json` into `.agents/skills/` and `.claude/skills/` (both ignored by Git). Skills are third-party and were read in full before they were locked; see [docs/skills.md](docs/skills.md) for source, licence, risk and the update rule. Do not add a skill without reading every file in it, never run an installer that is not pinned, and do not run scripts from downloaded material.

- [frontend-design](.agents/skills/frontend-design/SKILL.md): design process and anti-default guidance. The design brief decides first; the skill never overrides an owner-approved direction.
- [web-design-guidelines](.agents/skills/web-design-guidelines/SKILL.md): UI review checklist. Where its copy rules (Title Case) conflict with the approved design brief, the brief wins.

## Writing

Documentation is in English, plain and short. Text published under the owner's name follows the owner's writing style and is approved by the owner before it goes live.

## Checks

Light gates only: Prettier for Markdown, YAML and Astro files once the project installs it. Until then there is nothing to run. Do not add heavy tooling to reach a number.
