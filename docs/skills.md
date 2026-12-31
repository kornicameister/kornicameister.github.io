# Agent skills: research and vetting

Checked 2026-12-31. Method: each repository was cloned with `git -c core.hooksPath=/dev/null clone --depth 1` into a fresh directory under `/tmp`, nothing from it was executed, and every file that was installed was read in full. Verify yourself: clone the same URL and compare with `diff -r` against `.agents/skills/<name>`.

Layout follows the owner's other project: real files in `.agents/skills/<name>`, symlinks in `.claude/skills/<name>`.

## Installed

| Skill | Source | Licence | Upstream state | What it does | Risk |
| --- | --- | --- | --- | --- | --- |
| frontend-design | https://github.com/anthropics/skills/tree/main/skills/frontend-design (commit `719bc4d`) | Apache-2.0 (`LICENSE.txt` in the folder) | repository head commit 2026-12-22 | Design process for distinctive UI: plan tokens, check against generic defaults, build, self-critique. | Instructions only: `SKILL.md` and `LICENSE.txt`, no scripts, no network, no tool grants. Prompt-level risk only: it pushes towards bold choices, so the design brief must stay the authority. |
| web-design-guidelines | https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines (commit `18e8440`) | MIT (stated in the repository README; the repository has no `LICENSE` file, only the README line) | repository head commit 2026-12-11 | Reviews UI code against a bundled accessibility, forms, animation, typography and performance checklist. | Instructions only: `SKILL.md` and `references/command.md`. The skill says not to fetch rules from the network; the update recipe in `SKILL.md` mentions `curl` but is a maintainer note, not something to run. Some rules are React or Tailwind specific and its copy rule (Title Case) conflicts with the sentence-case advice of frontend-design. |

Only the skill folders were copied. The `.zip` bundles and other skills in those repositories were not installed.

## Rejected

| Candidate | Why |
| --- | --- |
| pbakaus/impeccable (https://github.com/pbakaus/impeccable, Apache-2.0, head 2026-12-29) | Popular and design-focused, but the skill folder is about 2.2 MB with shell and JavaScript scripts, a launcher (`skill/scripts/impeccable`) that downloads an engine binary from GitHub releases with `curl`/`wget`, `Bash(npx impeccable *)` tool grants, a live-browser script and subagent definitions. That breaks the rule of no network calls and nothing executable from skills. Reconsider only as a read-only extract of its reference prose, after the owner asks. |
| Other skills in vercel-labs/agent-skills (`deploy-to-vercel`, `vercel-cli-with-tokens`, `react-best-practices`, `react-native-skills`, `react-view-transitions`, `composition-patterns`, `vercel-optimize`) | Not design work for a static Astro site, and the Vercel ones handle tokens and deployments to a paid-tier-oriented service. |
| anthropics/skills `theme-factory`, `canvas-design`, `web-artifacts-builder`, `webapp-testing`, `brand-guidelines` | Not read in full and not needed for the brief. `web-artifacts-builder` and `webapp-testing` ship scripts. Not installed. |
| Skill aggregator listings (skills.sh, mcpservers.org, marketplaces) | Mirrors of the repositories above; installed from the original repository only. Their star counts disagree and were not used. |

## Update rule

To update, re-clone to a new `/tmp` directory, read the diff, copy only the skill folder, and update this file with the new commit. Never run `npx skills add` or a plugin installer, because those execute code from the network.
