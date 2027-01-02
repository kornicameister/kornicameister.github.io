# Cut-over and rollback

The owner runs every step below; each needs the owner's explicit approval. The checklist of what must be true first is issue 54.

## Before the cut-over

- [ ] Fresh CV data: `pnpm run cv:fetch`, review the diff, pull request, merge. `src/data/cv.meta.json` has the new `builtAt`.
- [ ] `pnpm run build`, `pnpm run format:check`, `pnpm run validate:html`, `pnpm test` pass; axe and Lighthouse by hand ([checks.md](checks.md)).
- [ ] `grep -R "https://" dist` shows no third-party request at runtime.
- [ ] The CV PDF button downloads `CV.<timestamp>.pdf` in Chrome, Firefox and Safari.
- [ ] The Open Graph card (`pnpm run og:build`) is approved; the link preview looks right.
- [ ] The empty state of `/blog/` and the 404 page are approved.
- [ ] Dependencies and the Node engine decided ([checks.md](checks.md#dependency-freshness)).
- [ ] The deploy gate: a run without `DEPLOY_ENABLED` set to `true` does not publish.

## Cut-over

1. Set `CV_NOINDEX` to `false` in `site.config.mjs` (this is the switch that makes `/cv/` indexable and lists it in the sitemap). Merge that change.
2. Set the repository variable `DEPLOY_ENABLED` to `true` (Settings, Secrets and variables, Actions, Variables).
3. Settings, Pages, Build and deployment, Source: GitHub Actions. Run the `deploy` workflow once from `master`.
4. Check `/`, `/me/`, `/cv/`, `/blog/`, `/blog/rss.xml`, `/robots.txt`, `/sitemap.xml` and a wrong address (the 404 page). Check that `/cv/` has no `noindex` and is in the sitemap.
5. Separately, each with its own approval: the redirect stub from `/CV/` to `/cv/` in the CV repository; archive the `korni` repository and disable its Pages; remove the old root `index.html` and the leftover preview scripts from this repository.

## Rollback

The live site before the cut-over is the `master` branch served from its root (Pages source "Deploy from a branch", branch `master`, folder `/`). To go back:

1. Set `DEPLOY_ENABLED` to `false` (or delete it) first, so that no push, schedule or manual run can publish again.
2. Settings, Pages, Build and deployment, Source: Deploy from a branch, branch `master`, folder `/ (root)`. Save.
3. Wait for the Pages build to finish (Actions tab, "pages build and deployment"), then check `/`.

What step 2 serves is the root `index.html` of `master`. While that file is still in the repository the rollback is complete. After cut-over step 5 removed it, first revert that commit on `master` through a pull request, then switch the source. If `/CV/` already redirects to `/cv/` and `korni` is archived, revert those separately: the CV repository stub by its own pull request, the `korni` repository by un-archiving it and re-enabling its Pages.

To take `/cv/` out of search results without a rollback, set `CV_NOINDEX` back to `true` and merge; the merge deploys.

Current source, read-only check: `gh api repos/kornicameister/kornicameister.github.io/pages -q '{build_type,source}'` (`legacy` is a branch source, `workflow` is GitHub Actions).
