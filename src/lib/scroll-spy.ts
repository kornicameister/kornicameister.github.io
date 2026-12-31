const WIDE_VIEWPORT = '(min-width: 64rem)';
/** Slack, in px, below a section's scroll-margin-top: a section is "in view" once its top is above that line. */
const READING_SLACK = 32;

/**
 * Progressive enhancement for the section navigation (ScrollSpyNav.astro).
 * Without this script the nav is a plain list of anchors. With it, the section in view is
 * marked with aria-current="location" and, on narrow screens, the list collapses into a bar.
 */
export function initScrollSpy(nav: HTMLElement): void {
  const links: HTMLAnchorElement[] = Array.from(
    nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
  );
  const targets: (HTMLElement | null)[] = links.map((link) =>
    document.getElementById(decodeURIComponent(link.hash.slice(1))),
  );
  const details = nav.querySelector<HTMLDetailsElement>('details');
  const currentLabel = nav.querySelector<HTMLElement>('[data-spy-current]');
  const wide: MediaQueryList = window.matchMedia(WIDE_VIEWPORT);
  let frame = 0;

  nav.setAttribute('data-js', '');

  function activeIndex(): number {
    let active = 0;
    targets.forEach((target, index) => {
      if (!target) return;
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      if (target.getBoundingClientRect().top <= margin + READING_SLACK)
        active = index;
    });
    return active;
  }

  function update(): void {
    frame = 0;
    const active = activeIndex();
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (currentLabel)
      currentLabel.textContent = links[active]?.textContent ?? '';
  }

  function schedule(): void {
    if (!frame) frame = window.requestAnimationFrame(update);
  }

  function syncDetails(): void {
    if (details) details.open = wide.matches;
  }

  syncDetails();
  update();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  wide.addEventListener('change', syncDetails);
  nav.addEventListener('click', (event: MouseEvent) => {
    if (details && !wide.matches && event.target instanceof Element) {
      if (event.target.closest('a')) details.open = false;
    }
  });
}
