/** Exclusive accordion for the experience timeline: one panel open at a time, reactivating closes it. */
export function initAccordion(root: HTMLElement): void {
  const buttons = Array.from(
    root.querySelectorAll<HTMLButtonElement>('button[aria-controls]'),
  );
  root.setAttribute('data-js', '');

  function panelOf(button: HTMLButtonElement): HTMLElement | null {
    return document.getElementById(button.getAttribute('aria-controls') ?? '');
  }

  function setOpen(button: HTMLButtonElement, open: boolean): void {
    button.setAttribute('aria-expanded', String(open));
    const panel = panelOf(button);
    if (panel) panel.toggleAttribute('inert', !open);
  }

  buttons.forEach((button) => {
    setOpen(button, button.getAttribute('aria-expanded') === 'true');
    button.addEventListener('click', () => {
      const wasOpen = button.getAttribute('aria-expanded') === 'true';
      buttons.forEach((other) => setOpen(other, false));
      if (wasOpen) return;
      setOpen(button, true);
      const item = button.closest<HTMLElement>('li');
      const panel = panelOf(button);
      if (!item || !panel) return;
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      const duration =
        parseFloat(getComputedStyle(panel).transitionDuration) || 0;
      const reveal = (): void =>
        item.scrollIntoView({
          behavior: reduced ? 'auto' : 'smooth',
          block: 'start',
        });
      if (duration === 0) reveal();
      else panel.addEventListener('transitionend', reveal, { once: true });
    });
  });
}
