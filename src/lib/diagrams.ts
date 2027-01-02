// Draws the figure.diagram elements of a post (see src/lib/mermaid-figure.mjs). Imported only by a page
// that has one, so Mermaid is not loaded anywhere else. Mermaid puts <style> and style attributes in the
// SVG it makes; the built HTML has none. See docs/diagrams.md.
import mermaid from 'mermaid';
import { drawingId } from './diagram-id.mjs';

/** A wide diagram shrinks to this share of its natural size, then its box scrolls. */
const SMALLEST_SCALE = 0.75;
/** A gantt chart is laid out for a given width; below this its dates run into each other. */
const GANTT_MIN_WIDTH = 600;

const dark = matchMedia('(prefers-color-scheme: dark)');
let renders = 0;

/** Draws one figure. On any failure the text alternative stays (or comes back). */
async function draw(figure: HTMLElement) {
  const alt = figure.querySelector<HTMLElement>('.diagram-alt');
  const source = figure.querySelector('.diagram-source')?.textContent;
  if (!alt || !source) return;
  const old = figure.querySelector('.diagram-canvas');
  try {
    renders += 1;
    const { svg } = await mermaid.render(drawingId(renders), source);
    const canvas = document.createElement('div');
    canvas.className = 'diagram-canvas';
    // One image with one name; focusable, so a wide one scrolls by keyboard.
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', alt.textContent ?? '');
    canvas.tabIndex = 0;
    canvas.innerHTML = svg;
    const drawing = canvas.querySelector('svg');
    if (!drawing) throw new Error('Mermaid returned no SVG');
    drawing.setAttribute('aria-hidden', 'true');
    const width = drawing.viewBox.baseVal?.width;
    if (width) drawing.style.minWidth = `${width * SMALLEST_SCALE}px`;
    if (old) old.replaceWith(canvas);
    else figure.append(canvas);
    alt.hidden = true;
  } catch (error) {
    old?.remove();
    alt.hidden = false;
    console.warn('Diagram not drawn:', error);
  }
}

/** A colour token of tokens.css, as it is in the current colour scheme. */
const token = (name: string) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

async function drawAll(figures: HTMLElement[]) {
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    suppressErrorRendering: true,
    // Mermaid 12 lays out flowcharts with ELK, about 1.5 MB more to download. A diagram that needs it
    // can ask for it with `layout: elk` in its own config.
    layout: 'dagre',
    theme: dark.matches ? 'redux-dark-color' : 'redux-color',
    gantt: {
      useWidth: Math.max(figures[0].clientWidth, GANTT_MIN_WIDTH),
      // The default has the year in every tick, and the ticks run into each other.
      axisFormat: '%d.%m',
    },
    // The built-in chart colours are too pale on the light page.
    themeVariables: {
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
  // One at a time: Mermaid keeps global state while it renders.
  for (const figure of figures) await draw(figure);
}

/** Draws now and again whenever the colour scheme changes. */
export function drawDiagrams(figures: HTMLElement[]) {
  // The labels are measured, so the font has to be there first.
  let queue: Promise<unknown> = document.fonts.ready;
  const redraw = () => {
    queue = queue.then(() => drawAll(figures));
  };
  redraw();
  dark.addEventListener('change', redraw);
}
