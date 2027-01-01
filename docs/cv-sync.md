# CV data and PDF

`/cv` is built from two files of the CV repository (`kornicameister/CV`): `cv.json` and `cv.pdf`. In this increment they are taken by hand with a script and committed. The automated sync (schedule, notification) is a later increment, see issue 8.

## Update

```sh
pnpm run cv:fetch
```

Needs the GitHub CLI (`gh`), logged in, or `GH_TOKEN` set. The CV repository is not cloned and nothing local of it is read. The script:

1. Asks the GitHub API for the latest successful `ci.yml` run with `event=push` on `master`.
2. Requires a 40-hex `head_sha` and a numeric run id.
3. Downloads the artifact `cv_<sha>_build` with `gh run download` into a temporary directory.
4. Checks `cv.json` with `src/lib/cv-shape.mjs` and checks that `cv.pdf` starts with `%PDF-`.
5. Writes `src/data/cv.json`, `src/data/cv.meta.json` (repository, SHA, run id, `builtAt`, PDF name) and `public/cv/cv.<hash>.pdf` (first 12 hex characters of the SHA-256 of the file; older copies are removed).

Any error stops the script with a non-zero exit code. Review the diff, run the checks and open a pull request. Artifacts expire after 90 days; if none is left, the script fails.

## What is published

- The button saves the file as `CV.<builtAt>.pdf` (see [seo.md](seo.md#saved-name-of-the-cv-pdf)); `builtAt` is the finish time of the CV repository's CI run.
- The PDF is published as is, with the contact details (owner decision). Its name changes with its content, so it can be cached for long. The button on `/cv` links to the current name.
- `cv.json` is never published as a file. The page renders experience, certifications, skills, education, name, position, summary and the quote; contact and consent fields are ignored and no page contains a phone number, an email address or consent text.

## Checks

`pnpm test` runs the shape check (Node's built-in test runner, no dependency). `pnpm build` runs the same check on the committed `cv.json` and fails when it does not pass.
