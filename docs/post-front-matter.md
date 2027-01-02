# Post front matter

The schema in `src/content.config.ts` is the source of truth. A post is `src/content/blog/<slug>.md` and is served at `/blog/<slug>/`.

| Field         | Value                  | Default       | Effect                                                    |
| ------------- | ---------------------- | ------------- | --------------------------------------------------------- |
| `title`       | text                   | required      | Page heading, listing, feed                               |
| `description` | text                   | required      | Lede, listing, meta description                           |
| `pubDate`     | `YYYY-MM-DD`           | required      | A future date hides the post                              |
| `updatedDate` | `YYYY-MM-DD`           | none          | Accepted, not shown                                       |
| `draft`       | `true` or `false`      | `false`       | `true` hides the post                                     |
| `tags`        | list of text           | `[]`          | Accepted, not shown                                       |
| `teaser`      | text                   | none          | Replaces the description in the feed                      |
| `kind`        | `technical` or `story` | `technical`   | A story is labelled in the listing and on its page        |
| `lang`        | `en` or `pl`           | `en`          | Language of title, description and body; post date format |
| `image`       | path beside the post   | none          | Header image under the title; needs `imageAlt`            |
| `imageAlt`    | text, not blank        | with an image | The build fails without it                                |

Dates must exist and be written as `YYYY-MM-DD` on their own line. `title` may have 54 characters, and `&`, `<`, `>`, `"` and `'` count as 4 to 6 each ([publishing](publishing.md)).

## AI disclosure

Every post page has an (i) button that says "AI assisted", and a header image has its own that says "AI generated". A Polish post says "Napisane z pomocą AI" and "Wygenerowane przez AI". No front matter field turns either off.

## Header image

```yaml
image: ./<slug>/header.png
imageAlt: What the picture shows.
```

The file is `src/content/blog/<slug>/header.png`. Do not repeat it in the body. Files in `public/` cannot be used here. An empty `image`, or `imageAlt` without `image`, fails the build.

Use a landscape image, ideally 1200x630 or 16:9. The page sets no height limit, so a portrait picture pushes the text far down.

The image also becomes the social preview when it is not SVG, is at least 1200x630 and its width is 1.7 to 2.1 times its height. It is cropped to 1200x630. Any other image leaves the default card.

## Diagrams

A `mermaid` block needs a text alternative on its fence line: [diagrams](diagrams.md).
