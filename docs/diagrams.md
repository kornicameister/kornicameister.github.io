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
2. is marked with another name, such as `Mermaid` or `mmd`: the build accepts it and shows the source as code;
3. does not **draw** with Mermaid **12** (the major in `package.json`; change both places together);
4. would fetch a remote address when the page opens: image shapes, `<img>` in labels, and any other remote image. The site makes no external request at runtime. A link is fetched only when clicked, so this rule does not cover it.

For rule 3, render every block once, for example with mermaid-cli 12. `mermaid.parse` is not enough: a gantt chart with the date `2026-13-45` passes it and then fails to draw. It also needs a browser or a DOM: in plain Node 24 with 12.4.1 it rejects valid diagrams (`DOMPurify.addHook is not a function`), among them class, state, mindmap and a flowchart with HTML in a label.

Do not put links (`click`) in a diagram: the drawing is hidden from screen readers, so the link gets keyboard focus and no name.

## How it is drawn

- Mermaid is downloaded only when a diagram is on the screen. The first click, key press, mouse wheel, touch or print event draws all the others, so that they are there to print. Scrolling by other means, such as dragging the scrollbar, draws only what comes on screen, and a print started without any of these events shows the text of the rest.
- A jump to a heading (a link, or an address with `#`) lands again once the diagrams above it are drawn, unless the reader has moved on. After a reload the browser restores the place itself; with `#` in the address it can be off by a diagram or so.
- Keep the first diagram below the first screen of a phone (about 800 px) where the text allows: one that is visible at load costs about 25 to 35 Lighthouse performance points ([checks](checks.md)).
- The theme follows the colour scheme (`redux-color` or `redux-dark-color`) and a drawn diagram is drawn again when the scheme changes. Paper is light: a drawing made in dark colours is inverted for print. A diagram's own config cannot change the theme, CSS or font.
- The layout is `dagre`, not Mermaid 12's default ELK, which is about 1.5 MB more. A diagram can ask for `layout: elk`.
- A drawing shrinks until its smallest text would be under 11 px (never below half size), then scrolls in its own box, with a line under it that says so. In a box under 500 px a pie has its legend underneath and sequence actors stand closer.
- The "today" line of a gantt chart is hidden.
- ZenUML is not available: it needs a plugin that the site does not load.

## Inline styles

Mermaid puts a `<style>` element and `style` attributes into the SVG it makes, and the script sizes it the same way. `validate:html` reads only the built files, so it neither sees nor checks that markup: check a drawn diagram with axe ([checks](checks.md)). The site has no Content Security Policy; adding one would have to allow inline styles on post pages.
