// Draws the figure.diagram elements of a post with Mermaid. Imported only when a diagram is about to be
// seen (src/lib/diagram-loader.ts), so Mermaid is not loaded anywhere else. Mermaid puts <style> and
// style attributes in the SVG it makes; the built HTML has none. See docs/diagrams.md.
import mermaid from 'mermaid';
import { drawFigure } from './diagram-figure';

/** Below this figure width, layouts made for a wide page are swapped for compact ones. */
const NARROW = 500;
/** A gantt chart is laid out for a given width; below this its dates run into each other. */
const GANTT_MIN_WIDTH = 520;

const dark = matchMedia('(prefers-color-scheme: dark)');

/** A colour token of tokens.css, as it is in the current colour scheme. */
const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

function configure(width: number) {
  const narrow = width < NARROW;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    suppressErrorRendering: true,
    // Mermaid 12 lays out flowcharts with ELK, about 1.5 MB more to download. A diagram that needs it
    // can ask for it with `layout: elk` in its own config.
    layout: 'dagre',
    theme: dark.matches ? 'redux-dark-color' : 'redux-color',
    gantt: {
      useWidth: Math.max(width, GANTT_MIN_WIDTH),
      // The default has the year in every tick, and the ticks run into each other.
      axisFormat: '%d.%m',
      fontSize: 14,
      sectionFontSize: 14,
      barHeight: 24,
    },
    // On a narrow screen the legend goes under the pie, and the actors move together.
    pie: { legendPosition: narrow ? 'bottom' : 'right' },
    sequence: narrow
      ? { width: 90, actorMargin: 12, diagramMarginX: 4, wrap: true }
      : {},
    // The built-in chart colours are too pale on the light page.
    // The built-in "active" gantt bar is white on the light page, and so cannot be seen.
    themeVariables: {
      activeTaskBkgColor: token('--color-surface'),
      activeTaskBorderColor: token('--color-accent'),
      xyChart: {
        backgroundColor: 'transparent',
        plotColorPalette: [
          token('--color-accent'),
          token('--color-accent-2'),
          token('--color-border'),
          token('--color-warning'),
        ].join(','),
      },
    },
    fontFamily: getComputedStyle(document.body).fontFamily,
    // A diagram's own config must not undo the theme or bring in CSS.
    secure: [
      'secure',
      'securityLevel',
      'startOnLoad',
      'suppressErrorRendering',
      'maxTextSize',
      'maxEdges',
      'theme',
      'themeVariables',
      'themeCSS',
      'fontFamily',
    ],
  });
}

const drawn = new Set<HTMLElement>();
// The labels are measured, so the font has to be there first.
let queue: Promise<unknown> = document.fonts.ready;

/** One at a time (Mermaid keeps global state), with a pause so that the page can answer between two. */
function enqueue(figure: HTMLElement) {
  queue = queue
    .then(() => new Promise((resolve) => setTimeout(resolve)))
    .then(() => {
      configure(figure.clientWidth);
      return drawFigure(figure, {
        render: (id, source) => mermaid.render(id, source),
        scheme: dark.matches ? 'dark' : 'light',
      });
    })
    .catch((error) => console.warn('Diagram not drawn:', error));
}

dark.addEventListener('change', () => drawn.forEach(enqueue));

export function draw(figure: HTMLElement) {
  drawn.add(figure);
  enqueue(figure);
}
