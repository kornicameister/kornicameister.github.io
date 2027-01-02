# Publishing posts

## Scheduled posts

A post with a future `pubDate` can be merged to `master` ahead of time. Merging is the approval to publish it. The `deploy` workflow runs every day at 03:17 UTC and rebuilds the site; the post appears with the first run at or after its `pubDate`. Write `pubDate` as `YYYY-MM-DD`: it means midnight UTC, so a post dated 1 June appears on 1 June with the 03:17 UTC run (04:17 or 05:17 in Poland). A time later than that run waits for the next day's. Other date formats can be read in the build machine's time zone and land a day off. An unknown front matter key fails the build. A manual run of `deploy` publishes at once whatever is due.

The daily run publishes **everything** on `master`, not only posts: any merged change is live within a day without a manual run. It needs `DEPLOY_ENABLED` set to `true`, like a manual run. To stop publishing, set the variable to anything else or disable the workflow; either also stops manual deploys.

The repository is public, so a merged post can be read on GitHub before its date.

Pull request CI builds once with the override and validates that HTML, so problems in a post show up before its date.

## Limits of GitHub's schedule

Source: [the `schedule` event](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule), read on 2027-01-02.

- A run can be delayed when GitHub is busy, and under high load it can be dropped. A dropped run is made up by the next day's run or a manual one.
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
