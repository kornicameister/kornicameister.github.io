# kornicameister.github.io

Personal site of kornicameister: `/me`, `/blog` and `/cv` on one GitHub Pages user site.

Status: bootstrap. The live site is still the single `index.html` on `master`. Nothing here is deployed until the owner approves a switch.

- Decision: [ADR 0001](docs/adr/0001-one-repo-astro-site-three-routes.md) (Proposed)
- Rollout plan: [docs/plan.md](docs/plan.md)
- Design options: [docs/design-brief.md](docs/design-brief.md)
- Installed agent skills: [docs/skills.md](docs/skills.md)
- Agent instructions: [AGENTS.md](AGENTS.md)

## Visual review

Run `npm ci`, `npm run build` and `npm run preview` to serve the built site locally. Open the preview URL with the Playwright server from [`.mcp.json`](.mcp.json) in an MCP client that supports project configuration. The client launches the pinned server through `npx`.

Worktree setup: [`orca.yaml`](orca.yaml) installs dependencies and restores agent skills in a new Orca worktree. Orca asks the owner to approve the script the first time it runs.

Licence: see [LICENSE](LICENSE).
