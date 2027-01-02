# kornicameister.github.io

Personal site of kornicameister: `/me`, `/blog` and `/cv` on one GitHub Pages user site.

Status: live. The `deploy` workflow publishes `master` on every push; a daily run makes future-dated posts appear ([publishing](docs/publishing.md)).

- Decision: [ADR 0001](docs/adr/0001-one-repo-astro-site-three-routes.md) (Proposed)
- Rollout plan: [docs/plan.md](docs/plan.md)
- Design brief and chosen direction: [docs/design-brief.md](docs/design-brief.md)
- Backgrounds and image slot: [docs/assets.md](docs/assets.md)
- Search, sharing (Open Graph card) and the CV PDF name: [docs/seo.md](docs/seo.md)
- Cut-over and rollback: [docs/cut-over.md](docs/cut-over.md)
- Deployment, scheduled posts and preview of unpublished posts: [docs/publishing.md](docs/publishing.md)
- Setup and worktrees: [docs/setup.md](docs/setup.md)
- Installed agent skills: [docs/skills.md](docs/skills.md)
- Agent instructions and engineering standards: [AGENTS.md](AGENTS.md)
- Checks and dependency freshness: [docs/checks.md](docs/checks.md)

## Visual review

Run `pnpm run bootstrap` (installs the locked dependencies and restores the agent skills), then `pnpm run build` and `pnpm run preview` to serve the built site locally. Open the preview URL with the Playwright server from [`.mcp.json`](.mcp.json) in an MCP client that supports project configuration. The client launches the pinned server through `npx`.

Licence: see [LICENSE](LICENSE).
