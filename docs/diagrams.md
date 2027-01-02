# Diagrams

A `mermaid` code block in a post is drawn in the reader's browser. The site build does not run Mermaid.

## Writing one

````markdown
```mermaid alt="The browser asks the cache first, then the server."
flowchart LR
  Browser --> Cache --> Server
```
````

`alt` is required: the text alternative, one line, not blank, without `"` inside. The build fails without it, or when anything else follows `mermaid` on the fence line.

It is the diagram's accessible name, and what the reader sees without JavaScript or when the diagram cannot be drawn. Mermaid's `accTitle` and `accDescr` do not replace it: in 12.4.1 `sankey`, `block` and `mindmap` do not parse with them, and `timeline` and `kanban` drop them.

## The publication check

The build does not parse Mermaid, so the publication step must reject a post when any block:

1. has no valid fence line: after `mermaid`, exactly `alt="..."` with a non-blank value (`diagramAlt` in [mermaid-figure.mjs](../src/lib/mermaid-figure.mjs) is the rule);
2. does not pass `mermaid.parse` of Mermaid **12** (the major in `package.json`). Change both places together.

It should also look at blocks that point at a remote address (image shapes, links): the site makes no external request at runtime.

## How it is drawn

- Mermaid is downloaded only on a post page that has a diagram.
- The theme follows the colour scheme (`redux-color` or `redux-dark-color`) and the diagram is drawn again when the scheme changes. A diagram's own config cannot change the theme, CSS or font.
- The layout is `dagre`, not Mermaid 12's default ELK, which is about 1.5 MB more. A diagram can ask for `layout: elk`.
- A wide diagram shrinks to 75% of its natural size, then scrolls inside its own box.
- ZenUML is not available: it needs a plugin that the site does not load.

## Inline styles

Mermaid puts a `<style>` element and `style` attributes into the SVG it makes, and the script sizes it the same way. `validate:html` reads only the built files, so it neither sees nor checks that markup: check a drawn diagram with axe ([checks](checks.md)). The site has no Content Security Policy; adding one would have to allow inline styles on post pages.
