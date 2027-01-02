// The markup of one drawn diagram: figure.diagram (src/lib/mermaid-figure.mjs) in, SVG or text out.
// Apart from Mermaid, so that the tests can run it.
import { drawingId } from './diagram-id.mjs';

/** A drawing shrinks (and small lettering grows) until its smallest text is this many pixels. */
const MIN_TEXT = 11;
const SCALE = { min: 0.5, max: 1.25 };

const HINT = {
  en: 'Scroll sideways to see all of it.',
  pl: 'Przewiń w bok, aby zobaczyć całość.',
};

let renders = 0;

/** How far the SVG may shrink, from its smallest font size. */
export function fitScale(smallestText: number | undefined): number {
  if (!smallestText) return 1;
  return Math.min(Math.max(MIN_TEXT / smallestText, SCALE.min), SCALE.max);
}

/** The smallest font size of the text in an SVG that is in the page. */
function smallestText(svg: Element): number | undefined {
  const view = svg.ownerDocument?.defaultView;
  let smallest: number | undefined;
  for (const element of svg.querySelectorAll('text, tspan, span, p')) {
    const own = [...element.childNodes].some(
      (node) => node.nodeType === 3 && node.textContent?.trim(),
    );
    if (!own || !view) continue;
    const size = Number.parseFloat(view.getComputedStyle(element).fontSize);
    if (size && (!smallest || size < smallest)) smallest = size;
  }
  return smallest;
}

/** Sizes the drawing, and says below it when it scrolls. */
function fit(canvas: HTMLElement, svg: SVGSVGElement, hint: HTMLElement) {
  const natural = svg.viewBox?.baseVal?.width;
  if (natural) {
    const scale = fitScale(smallestText(svg));
    svg.style.minWidth = `${natural * scale}px`;
    // Mermaid caps the SVG at its natural width; lettering under 11 px needs more than that.
    if (scale > 1) svg.style.maxWidth = `${natural * scale}px`;
  }
  const view = hint.ownerDocument?.defaultView;
  if (!view?.ResizeObserver) return;
  new view.ResizeObserver(() => {
    const scrolls = canvas.scrollWidth > canvas.clientWidth + 1;
    hint.hidden = !scrolls;
    // A tab stop only where there is something to scroll by keyboard.
    if (scrolls) canvas.tabIndex = 0;
    else canvas.removeAttribute('tabindex');
  }).observe(canvas);
}

/** Draws one figure. On any failure the text alternative stays (or comes back). */
export async function drawFigure(
  figure: HTMLElement,
  {
    render,
    scheme,
    warn = console.warn,
  }: {
    render: (id: string, source: string) => Promise<{ svg: string }>;
    scheme: 'light' | 'dark';
    warn?: (...args: unknown[]) => void;
  },
) {
  const alt = figure.querySelector<HTMLElement>('.diagram-alt');
  const source = figure.querySelector('.diagram-source')?.textContent;
  if (!alt || !source) return;
  const page = figure.ownerDocument;
  const old = figure.querySelector<HTMLElement>('.diagram-canvas');
  const oldHint = figure.querySelector<HTMLElement>('.diagram-hint');
  try {
    renders += 1;
    const { svg } = await render(drawingId(renders), source);
    const canvas = page.createElement('div');
    canvas.className = 'diagram-canvas';
    // The colours the drawing was made with; the print CSS needs to know.
    canvas.dataset.scheme = scheme;
    // One image with one name.
    canvas.setAttribute('role', 'img');
    canvas.setAttribute('aria-label', alt.textContent ?? '');
    canvas.innerHTML = svg;
    const drawing = canvas.querySelector('svg');
    if (!drawing) throw new Error('Mermaid returned no SVG');
    drawing.setAttribute('aria-hidden', 'true');
    const hint = page.createElement('p');
    hint.className = 'diagram-hint';
    hint.textContent = HINT[page.documentElement.lang === 'pl' ? 'pl' : 'en'];
    hint.hidden = true;
    // A redraw must not lose the reader's place in a wide diagram.
    const focused = old !== null && page.activeElement === old;
    const scrolled = old?.scrollLeft ?? 0;
    oldHint?.remove();
    if (old) old.replaceWith(canvas);
    else figure.append(canvas);
    canvas.after(hint);
    alt.hidden = true;
    fit(canvas, drawing, hint);
    if (scrolled) canvas.scrollLeft = scrolled;
    if (focused) canvas.focus();
  } catch (error) {
    old?.remove();
    oldHint?.remove();
    alt.hidden = false;
    warn('Diagram not drawn:', error);
  }
}
