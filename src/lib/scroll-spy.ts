const WIDE_VIEWPORT = '(min-width: 68.75rem)';
/** Slack, in px, below a section's scroll-margin-top: a section is "in view" once its top is above that line. */
const READING_SLACK = 32;

/**
 * Progressive enhancement for the section navigation (ScrollSpyNav.astro).
 * Without this script the nav is a plain list of anchors. With it, the section in view is
 * marked with aria-current="location", and on narrow screens the strip scrolls to keep it visible.
 *
 * A scroll listener is used instead of IntersectionObserver on purpose: the question is
 * "which heading has crossed the reading line", which intersection events do not report
 * reliably for short sections.
 */
export function initScrollSpy(nav: HTMLElement): void {
  const links: HTMLAnchorElement[] = Array.from(
    nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
  );
  const targets: (HTMLElement | null)[] = links.map((link) =>
    document.getElementById(decodeURIComponent(link.hash.slice(1))),
  );
  const strip = nav.querySelector<HTMLElement>('ol');
  const nodes = Array.from(nav.querySelectorAll<SVGElement>('.node'));
  const wide: MediaQueryList = window.matchMedia(WIDE_VIEWPORT);
  let frame = 0;
  let shown = -1;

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

  function keepVisible(link: HTMLAnchorElement): void {
    if (!strip || wide.matches) return;
    const room = strip.clientWidth - link.offsetWidth;
    strip.scrollTo({ left: link.offsetLeft - room / 2 });
  }

  function update(): void {
    frame = 0;
    const active = activeIndex();
    if (active === shown) return;
    shown = active;
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    nodes.forEach((node, index) =>
      node.classList.toggle('is-active', index === active),
    );
    const link = links[active];
    if (link) keepVisible(link);
  }

  function schedule(): void {
    if (!frame) frame = window.requestAnimationFrame(update);
  }

  update();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
}
