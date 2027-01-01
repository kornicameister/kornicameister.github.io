# Setup

The package manager is pnpm, pinned in `package.json` (`packageManager`). One command prepares a clone or a new `git worktree`:

```sh
pnpm run bootstrap
```

It runs `pnpm install --frozen-lockfile && pnpm run skills:restore`. The name `bootstrap` is deliberate: `pnpm setup` is a pnpm built-in and would not run a script. Use it in any automation that prepares a checkout (editor tasks, worktree hooks); it does not depend on a specific tool.

## Requirements

- Node.js as in `engines` (`package.json`). `html-validate` asks for `^22.22.0 || >=24.8.0`; an older Node only prints a warning during install.
- pnpm at the pinned version. Either let Corepack provide it (`corepack enable`) or install that version yourself.
- Network access: the skills are fetched from the commits in `skills-lock.json`.

## Checked 2027-01-01: fresh clone and fresh worktree

`pnpm run bootstrap` was run in a new `git worktree add --detach` of this branch. It installed the locked dependencies, restored both skills, and left `git status` clean. The same check with the old `npm ci && npm run skills:restore` also passed, so the lockfile and the skills lock are not the cause of failing setups. Two environment causes were found (verify by reproducing the commands below):

1. **Corepack older than 0.37 cannot start pnpm 12.** With Corepack 0.33.0 (`corepack --version`), `pnpm -v` in this repository fails with `Cannot find module '.../corepack/v1/pnpm/12.31.0/bin/pnpm.cjs'`: the pnpm 12 package has no `bin/pnpm.cjs`, and the old Corepack looks for it. Corepack 0.37.0 (`npm view corepack dist-tags.latest`) runs the same version (`npm i -g corepack@latest`). Until Corepack is updated, a `pnpm` shim that goes through Corepack fails in every checkout of this repository, including a setup hook.
2. **A hook started with a minimal environment finds no Node.** Version managers that use shims (asdf here) need their own binary on `PATH`. With `PATH=$HOME/.asdf/shims:/usr/bin:/bin`, `node`, `npm` and `pnpm` all fail with `exec: asdf: not found`. A hook must run in a login shell or put the version manager on `PATH` first.

Also note that a setup script kept on a branch only applies to worktrees made from that branch; a worktree made from `master` gets none.
