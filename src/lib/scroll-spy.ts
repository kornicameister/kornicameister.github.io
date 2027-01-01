const WIDE_VIEWPORT = '(min-width: 76rem)';
/** Slack, in px, below a section's scroll-margin-top: a section is "in view" once its top is above that line. */
const READING_SLACK = 32;

/** Decode a URL fragment; a malformed one is treated as empty instead of throwing. */
export function decodeHash(hash: string): string {
  try {
    return decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    return '';
  }
}

/** Scroll a horizontal strip so that the link is centred. Does nothing when the strip does not scroll. */
export function keepVisible(
  strip: HTMLElement | null,
  link: HTMLElement,
): void {
  if (!strip || strip.scrollWidth <= strip.clientWidth) return;
  const room = strip.clientWidth - link.offsetWidth;
  strip.scrollTo({ left: link.offsetLeft - room / 2 });
}

/**
 * Progressive enhancement for the section navigation (ScrollSpyNav.astro).
 * Without this script the nav is a plain list of anchors. With it, the section in view is
 * marked with aria-current="location", and on narrow screens the strip scrolls to keep it visible.
 *
 * A scroll listener is used instead of IntersectionObserver on purpose: the question is
 * "which heading has crossed the reading line", which intersection events do not report
 * reliably for short sections. Above the first section nothing is current; at the very
 * bottom of the page the last section is.
 */
export function initScrollSpy(nav: HTMLElement): void {
  const links: HTMLAnchorElement[] = Array.from(
    nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'),
  );
  const targets: (HTMLElement | null)[] = links.map((link) =>
    document.getElementById(decodeHash(link.hash)),
  );
  const strip = nav.querySelector<HTMLElement>('ol');
  const wide: MediaQueryList = window.matchMedia(WIDE_VIEWPORT);
  const nodes = Array.from(nav.querySelectorAll<SVGElement>('.node'));
  let frame = 0;
  let shown = -2;
  // The link the reader asked for (click or fragment). At the very bottom of the page the last sections cannot
  // all reach the reading line; the requested one stays current while it is on screen.
  let requested = -1;

  function activeIndex(): number {
    // Journey mode (src/lib/journey.ts): one section is shown, so the reading line means nothing; the journey decides.
    if (document.documentElement.dataset.journey === 'on')
      return targets.findIndex((t) => t?.classList.contains('is-current'));
    const atEnd =
      window.scrollY > 0 &&
      window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2;
    if (atEnd) {
      const asked = targets[requested];
      if (asked) {
        const top = asked.getBoundingClientRect().top;
        if (top >= 0 && top < window.innerHeight) return requested;
      }
      return links.length - 1;
    }
    let active = -1;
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
    if (active === shown) return;
    shown = active;
    // Several links can point at one section (the chips and the nodes of the map): all of them are marked.
    const activeTarget = targets[active];
    links.forEach((link, index) => {
      if (activeTarget && targets[index] === activeTarget)
        link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    nodes.forEach((node, index) =>
      node.classList.toggle('is-active', index === active),
    );
    // The strip that scrolls is the first list (the chips, or the plain list of a page without a map).
    const link = links.find((_, index) => targets[index] === activeTarget);
    if (link && !wide.matches) keepVisible(strip, link);
  }

  function schedule(): void {
    if (!frame) frame = window.requestAnimationFrame(update);
  }

  links.forEach((link, index) =>
    link.addEventListener('click', () => {
      requested = index;
      schedule();
    }),
  );
  // Any manual scrolling ends the request.
  for (const type of ['wheel', 'touchmove', 'keydown'])
    window.addEventListener(
      type,
      () => {
        requested = -1;
      },
      { passive: true },
    );
  requested = links.findIndex(
    (link) => decodeHash(link.hash) === decodeHash(location.hash),
  );
  update();
  document.addEventListener('journey:change', schedule);
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
}
