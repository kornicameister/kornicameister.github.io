# CV data

`cv.json`, `cv.meta.json` and the PDF under `public/cv/` are generated copies from the CV repository. Treat them as read-only.

- Only `scripts/fetch-cv.mjs` writes them (`pnpm run cv:fetch`, see [docs/cv-sync.md](../../docs/cv-sync.md)).
- Never edit them by hand, never reformat them, never fix a value by hand. To change CV content, change the CV repository and run the script again.
- Never invent or infer CV facts. If a field is missing or odd, report it; do not patch it.
- The files contain contact details and a consent clause. Do not render them on any page, do not copy them into other files, docs, tests or fixtures, and do not serve `cv.json` as a separate file. The PDF is the only published artifact; the owner approved that.
- Keep the shape check (`src/lib/cv-shape.mjs` and its tests) passing. If the CV format changes, update the check on purpose, in its own change.
