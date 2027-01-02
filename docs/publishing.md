# Publishing

## Deployment

The site deploys continuously from `master`, the default branch. The `deploy` workflow starts:

- on every push to `master`, which includes every merge;
- every day at 03:17 UTC, only so that future-dated posts appear;
- by manual dispatch, as a fallback.

Every start needs `DEPLOY_ENABLED` set to `true`. To stop publishing, set the variable to anything else or disable the workflow.

Each run builds the current tip of `master`, whichever commit started it. One run works at a time and one waits; a newer run replaces the waiting one, so quick successive merges end with the latest `master` online. A run in progress is not cancelled. To roll back content, revert the commit through a pull request. To repeat a failed deployment, use "Re-run all jobs" or start a manual run: re-running only failed jobs or only the `deploy` job publishes the artifact built earlier in that run, which can be older than what is online.

A merge made with a workflow's `GITHUB_TOKEN` [does not start other workflows](https://docs.github.com/en/actions/concepts/security/github_token), so `deploy` would wait for the next daily run, and a pull request opened with that token needs manual approval before its checks run. An automated publishing step must use a GitHub App or personal access token to merge or enable auto-merge.

## Scheduled posts

The fields a post accepts are in [post front matter](post-front-matter.md).

A post with a future `pubDate` can be merged to `master` ahead of time. The owner approves a post before it is merged. It appears with the first deployment at or after its `pubDate`. `pubDate` (and `updatedDate`) must be a date that exists, written as `YYYY-MM-DD` on its own line; anything else, such as an empty value, `01/06/2027` or `2026-06-31`, fails the build. It means midnight UTC, so a post dated 1 June appears on 1 June with the 03:17 UTC run (04:17 or 05:17 in Poland), or earlier if something is merged after midnight UTC. An unknown front matter key fails the build, and so does a title longer than 54 characters: ", Tomasz Trębski" is added to it and the page title may have 70. `&`, `<`, `>`, `"` and `'` count as their HTML escapes, 4 to 6 characters each.

The repository is public, so a merged post can be read on GitHub before its date. The site can leak one thing too: an SVG that an unpublished post (a draft or a future date) refers to, as its header image or in its text, is copied into `dist/_astro/` under its own name, so it is deployed although nothing links to it. Do not rely on a date to keep such a file secret.

Pull request CI builds once with the override and validates that HTML, so problems in a post show up before its date.

## Limits of GitHub's schedule

Source: [the `schedule` event](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), read on 2027-01-02.

- A run can be delayed when GitHub is busy, and under high load it can be dropped. A dropped run is made up by the next merge, the next day's run or a manual one.
- In a public repository, scheduled workflows are disabled automatically after 60 days without repository activity. The page does not define activity. Re-enable with `gh workflow enable deploy` or in the Actions tab ([how to](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows)); check there if a post did not appear.
- The schedule runs only on the default branch, on its latest commit.
- Notifications about scheduled runs go to the user who last changed the cron line.

## Preview of unpublished posts

`PREVIEW_ALL=1` includes drafts and future-dated posts on post pages, the blog index and its nodes, the feed and the sitemap. It is off by default and read from the shell only; a `.env` file has no effect.

```sh
PREVIEW_ALL=1 pnpm run dev
pnpm run preview:all   # production build with every post, then serve it
```

`preview:all` leaves unpublished posts in `dist/`; run `pnpm run build` before using `dist/` for anything else. A deploy build (`REQUIRE_REAL_CV=1` or the `deploy` workflow) fails if `PREVIEW_ALL` is set at all.
