# Agent skills: research and vetting

Checked 2026-12-31. Method: each repository was cloned with `git -c core.hooksPath=/dev/null clone --depth 1` into a fresh directory under `/tmp`, nothing from it was executed, and every file that was installed was read in full. Verify yourself: clone the same URL at the commit and compare with `diff -r` against `.agents/skills/<name>` after `npm run skills:restore`.

Owner decision (2026-12-31): skills are not vendored. They are installed by the `skills` CLI from the exact commits below and recorded in the committed `skills-lock.json` (version 2: source, commit, `skillPath`, `computedHash` per skill). The installed folders (`.agents/skills/` and `.claude/skills/<name>`) are ignored by Git. After a clone run `npm run skills:restore`.

## The installer

`skills` (https://github.com/vercel-labs/skills, MIT), pinned to exact version **1.13.1** in `package.json`; this is the `latest` dist-tag on 2026-12-31 (verify: `npm view skills dist-tags`). Inspected before the first run with `npm view skills@1.13.1 scripts dependencies dist --json` and by unpacking `npm pack skills@1.13.1` and reading `docs/commands.md`:

- Dependencies: `tar`, `yaml`, `nostics`. None of them (nor the package) defines an `install`, `preinstall` or `postinstall` script, so installing the CLI runs no package code. The scripts it does have (`prepare`: husky, `prepublishOnly`) run only in its own repository.
- The tarball has npm provenance (SLSA attestation) and registry signatures.
- It sends anonymous telemetry and security-audit requests for public GitHub sources. Both are disabled by `DISABLE_TELEMETRY=1` / `DO_NOT_TRACK=1`, which the package scripts set.
- The `1.9.0` README was the first reference for the lock format; the installed `1.13.1` docs call the restore command `skills install` (`experimental_install` is the pre-1.9 name).

Commands (all through `package.json`, pinned CLI, telemetry off):

- `npm run skills:restore`: `skills install --frozen-lockfile -a claude-code --copy`. Fetches the locked commits, writes `.agents/skills/` and `.claude/skills/`, fails instead of changing the lock when a hash differs.
- `npm run skills:check`: `skills list`; each skill must be `tracked` (disk equals the locked hash).

Restore verified from a fresh clone in a new `/tmp` directory on 2026-12-31: both skills restored, `skills list --json` reported `tracked` for both, the lock file was unchanged, and `diff -r` showed the restored folders identical to the files vetted below.

## Installed

| Skill | Source | Licence | Upstream state | What it does | Risk |
| --- | --- | --- | --- | --- | --- |
| frontend-design | https://github.com/anthropics/skills/tree/main/skills/frontend-design (commit `719bc4d770751e89b8937629f83a2f87bcdef070`) | Apache-2.0 (`LICENSE.txt` in the folder; attribution: Anthropic, https://github.com/anthropics/skills) | repository head commit 2026-12-22 | Design process for distinctive UI: plan tokens, check against generic defaults, build, self-critique. | Instructions only: `SKILL.md` and `LICENSE.txt`, no scripts, no network, no tool grants. Prompt-level risk only: it pushes towards bold choices, so the design brief must stay the authority. |
| web-design-guidelines | https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines (commit `18e8440f8e9eebe072fe1617bf19af957e942a97`) | MIT (attribution: Vercel, https://github.com/vercel-labs/agent-skills; stated in the repository README; the repository has no `LICENSE` file, only the README line) | repository head commit 2026-12-11 | Reviews UI code against a bundled accessibility, forms, animation, typography and performance checklist. | Instructions only: `SKILL.md` and `references/command.md`. The skill says not to fetch rules from the network; the update recipe in `SKILL.md` mentions `curl` but is a maintainer note, not something to run. Some rules are React or Tailwind specific and its copy rule (Title Case) conflicts with the sentence-case advice of frontend-design. |

Only the skill folders are installed. The `.zip` bundles and other skills in those repositories were not installed.

## Rejected

| Candidate | Why |
| --- | --- |
| pbakaus/impeccable (https://github.com/pbakaus/impeccable, Apache-2.0, head 2026-12-29) | Popular and design-focused, but the skill folder is about 2.2 MB with shell and JavaScript scripts, a launcher (`skill/scripts/impeccable`) that downloads an engine binary from GitHub releases with `curl`/`wget`, `Bash(npx impeccable *)` tool grants, a live-browser script and subagent definitions. That breaks the rule of no network calls and nothing executable from skills. Reconsider only as a read-only extract of its reference prose, after the owner asks. |
| Other skills in vercel-labs/agent-skills (`deploy-to-vercel`, `vercel-cli-with-tokens`, `react-best-practices`, `react-native-skills`, `react-view-transitions`, `composition-patterns`, `vercel-optimize`) | Not design work for a static Astro site, and the Vercel ones handle tokens and deployments to a paid-tier-oriented service. |
| anthropics/skills `theme-factory`, `canvas-design`, `web-artifacts-builder`, `webapp-testing`, `brand-guidelines` | Not read in full and not needed for the brief. `web-artifacts-builder` and `webapp-testing` ship scripts. Not installed. |
| Skill aggregator listings (skills.sh, mcpservers.org, marketplaces) | Mirrors of the repositories above; installed from the original repository only. Their star counts disagree and were not used. |

## Update rule

Updates are a pinned CLI bump (change the version in `package.json` after the `npm view` inspection above) or `npx skills@<pinned> update`, then a reviewed diff of `skills-lock.json` and of the upstream commit range (`skills check` prints a compare link). Read every changed file of a skill before accepting it, update the commit and date in this file, and commit the lock in a pull request. Never run an installer that is not pinned, and never use `--bypass-audit`.
