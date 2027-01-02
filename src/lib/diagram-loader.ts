// Decides when a post's diagrams are drawn, and fetches Mermaid only then. Mermaid is large: a diagram
// far down the page costs nothing until the reader gets near it.

import { decodeHash } from './scroll-spy.ts';

type Drawer = { draw: (figure: HTMLElement) => unknown };

/** Events that show somebody is reading, or about to print: then every diagram is drawn. */
const READING = [
  'pointerdown',
  'keydown',
  'wheel',
  'touchstart',
  'beforeprint',
];

/** Node.DOCUMENT_POSITION_FOLLOWING */
const FOLLOWING = 4;

export function watchDiagrams(
  figures: HTMLElement[],
  load: () => Promise<Drawer>,
  view: Window & typeof globalThis = window,
) {
  if (figures.length === 0) return;
  let drawer: Promise<Drawer> | undefined;
  const drawings = new Map<HTMLElement, Promise<unknown>>();
  const drawn = new Set<HTMLElement>();
  /** Draws a figure, once; the promise ends when it is drawn or has failed. */
  const take = (figure: HTMLElement) => {
    let drawing = drawings.get(figure);
    if (!drawing) {
      drawer ??= load();
      drawing = drawer
        .then(({ draw }) => draw(figure))
        .catch((error) => console.warn('Diagram not drawn:', error))
        .then(() => drawn.add(figure));
      drawings.set(figure, drawing);
    }
    return drawing;
  };
  // Only what is on the screen: a margin would fetch Mermaid during the first load of most posts. It costs
  // the reader little, as the first click, key, wheel or touch draws the rest (below).
  const observer = new view.IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      take(target as HTMLElement);
    }
  });
  for (const figure of figures) observer.observe(figure);
  // A print does not wait for a drawing, so the rest is drawn as soon as the reader does anything.
  const rest = () => figures.forEach(take);
  for (const type of READING) {
    view.addEventListener(type, rest, { once: true, passive: true });
  }
  keepJumps(figures, drawn, take, view);
}

/**
 * A jump to a heading (a link, or an address with a fragment) is aimed before the diagrams above the
 * heading have grown, and a smooth scroll keeps that aim. So they are drawn, and then it lands again,
 * unless the reader has done something else in the meantime.
 */
function keepJumps(
  figures: HTMLElement[],
  drawn: Set<HTMLElement>,
  take: (figure: HTMLElement) => Promise<unknown>,
  view: Window & typeof globalThis,
) {
  let jumps = 0;
  const land = async (hash: string) => {
    const id = decodeHash(hash);
    const target = id ? view.document.getElementById(id) : null;
    if (!target) return;
    const above = figures.filter(
      (figure) =>
        !drawn.has(figure) &&
        figure.compareDocumentPosition(target) & FOLLOWING,
    );
    if (above.length === 0) return;
    jumps += 1;
    const jump = jumps;
    await Promise.all(above.map(take));
    // The line that says a drawing scrolls appears a frame after the drawing.
    await new Promise((resolve) =>
      view.requestAnimationFrame(() => view.requestAnimationFrame(resolve)),
    );
    if (jump === jumps) target.scrollIntoView();
  };
  for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    view.addEventListener(type, () => (jumps += 1), { passive: true });
  }
  view.addEventListener('hashchange', () => void land(view.location.hash));
  // A second click on the same link changes no hash. What is still to draw is read here, at the click:
  // it is the page the scroll is aimed at.
  view.addEventListener('click', (event) => {
    const link = (event.target as Element).closest?.('a');
    if (link?.hash && link.pathname === view.location.pathname) {
      void land(link.hash);
    }
  });
  // After a reload or "back", the browser restores the reader's own place instead.
  const [entry] = view.performance.getEntriesByType('navigation');
  const type = (entry as PerformanceNavigationTiming | undefined)?.type;
  if (type !== 'reload' && type !== 'back_forward') {
    void land(view.location.hash);
  }
}
