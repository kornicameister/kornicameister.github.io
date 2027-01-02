# Repository instructions

> Premature optimization is the root of all evil.

This is the owner's personal site, served from `https://kornicameister.github.io` (a GitHub Pages user site). The target is one repository with three addresses: `/me`, `/blog` and `/cv`. The decision and its open points are in [ADR 0001](docs/adr/0001-one-repo-astro-site-three-routes.md), the rollout in [docs/plan.md](docs/plan.md), the visual options in [docs/design-brief.md](docs/design-brief.md).

## Live site first

`master` is what the world sees: every push to it deploys the site ([publishing](docs/publishing.md)). The old sites (`/korni/`, `/CV/`) live in their own repositories; retiring them needs the owner's approval ([cut-over](docs/cut-over.md)). Do not change `master` directly, do not push to it, and do not touch the Pages settings.

## Git and pull requests

- Work on a branch and submit a pull request. Use draft PRs until the owner reviews.
- Conventional Commits for every commit and the PR title. No signatures and no automatic co-author trailers.
- Do not merge. The owner merges.
- One exception: a pull request opened by the automated post publishing step, containing only blog post files and their images, opens as ready and may auto-merge once the required checks pass. The owner approves it earlier, when approving the post for publishing.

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

## Engineering standards

Every page and component follows these. The reason and the check are in the same line. How to run the checks: [docs/checks.md](docs/checks.md).

### HTML

- Semantic HTML5. One `h1` per page and no skipped heading levels, so the outline and screen readers work. Check: `html-validate` rules and axe.
- One `main`; `header` and `footer` as page landmarks; every `nav` has an `aria-label`. `section` only when it has a heading or an accessible name, otherwise `div`. `article` for posts. Check: `html-validate`.
- `time` with `datetime`, `figure` with `figcaption`, real lists and tables. A `button` for an action, a link for navigation. Check: review.
- `lang` on `html`, unique ids, a skip link to `#main`. ARIA only when native semantics are not enough. Check: `html-validate` and axe.

### CSS

- Custom properties for tokens, logical properties, `clamp()` for fluid type and space, cascade layers, `color-mix()`, `light-dark()`, `:has()`, container queries where they help, `text-wrap: balance` or `pretty`, `@supports` for progressive enhancement. No vendor prefixes by hand.
- Before adopting a feature look up its Baseline status (MDN compat table or web.dev/baseline). If it is not Baseline widely available, keep a working fallback and say so in a comment. Check: review.

### Animation

- Animate `transform` and `opacity` only; never a layout property (`width`, `height`, `top`, `left`, margins). Default duration 150 ms.
- Honour `prefers-reduced-motion` (reduce or remove). At most 3 flashes per second. Prefer CSS to JavaScript. View transitions only as a progressive enhancement. Check: review, axe and a manual pass with the OS setting on.

### Performance and privacy

- No render-blocking third-party resource, no analytics, no external request at runtime. Self-hosted fonts with `font-display`; preload only critical assets. Mobile first and responsive; images with `width` and `height`. Check: Lighthouse by hand, `grep -R "https://" dist`.

### Accessibility

- Contrast 4.5:1 for text and 3:1 for UI, visible focus, touch targets of at least 44 px, everything keyboard operable, content readable without JavaScript. Check: axe (no serious or critical finding) and Lighthouse accessibility.

## CV data

Files in `src/data/` and the PDF in `public/cv/` are generated copies; read [src/data/AGENTS.md](src/data/AGENTS.md) before touching them.

## Writing

Documentation is in English, plain and short. Text published under the owner's name follows the owner's writing style and is approved by the owner before it goes live.

## Checks

Light gates only, listed in [docs/checks.md](docs/checks.md): `pnpm run build`, `pnpm test`, `pnpm run format:check` (Prettier for Markdown, YAML, Astro, CSS and TS), `pnpm run validate:html` (html-validate over `dist/`, also in the build workflow), axe and Lighthouse by hand, and a dependency freshness check with its date. Do not add heavy tooling to reach a number.
