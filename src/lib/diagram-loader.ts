// Decides when a post's diagrams are drawn, and fetches Mermaid only then. Mermaid is large: a diagram
// far down the page costs nothing until the reader gets near it.

type Drawer = { draw: (figure: HTMLElement) => unknown };

/** Events that show somebody is reading, or about to print: then every diagram is drawn. */
const READING = [
  'pointerdown',
  'keydown',
  'wheel',
  'touchstart',
  'beforeprint',
];

export function watchDiagrams(
  figures: HTMLElement[],
  load: () => Promise<Drawer>,
  view: Window & typeof globalThis = window,
) {
  if (figures.length === 0) return;
  let drawer: Promise<Drawer> | undefined;
  const pending = new Set(figures);
  const take = (figure: HTMLElement) => {
    if (!pending.delete(figure)) return;
    drawer ??= load();
    void drawer.then(({ draw }) => draw(figure));
  };
  // Only what is on the screen: a margin would fetch Mermaid during the first load of most posts. It costs
  // the reader little, as the first scroll or touch draws the rest (below).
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
}
