// The order of drawing: one at a time (Mermaid keeps global state), and again when the colours change.

export function createDrawer({
  scheme,
  ready,
  paint,
  warn = console.warn,
}: {
  /** The media query of the dark colour scheme. */
  scheme: Pick<MediaQueryList, 'addEventListener'>;
  /** Nothing is drawn before this. */
  ready: Promise<unknown>;
  paint: (figure: HTMLElement) => Promise<unknown>;
  warn?: (...args: unknown[]) => void;
}) {
  const drawn = new Set<HTMLElement>();
  let queue = ready;
  const enqueue = (figure: HTMLElement) => {
    queue = queue
      // A pause, so that the page can answer between two drawings.
      .then(() => new Promise((resolve) => setTimeout(resolve)))
      .then(() => paint(figure))
      .catch((error) => warn('Diagram not drawn:', error));
  };
  scheme.addEventListener('change', () => drawn.forEach(enqueue));
  /** Draws a figure; the promise ends when it is drawn or has failed. */
  return (figure: HTMLElement) => {
    drawn.add(figure);
    enqueue(figure);
    return queue;
  };
}
