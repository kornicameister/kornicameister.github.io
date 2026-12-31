const KNOWN_EXTRA = ['hero'];

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function scrollToId(id: string, smooth: boolean): void {
  const target = document.getElementById(id);
  if (!target) return;
  target.scrollIntoView({
    behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto',
    block: 'start',
  });
}

/**
 * Behaviour of the CV page navigation, modelled on the original CV site:
 * an observer with a zero-height line at the viewport middle picks the current section,
 * rail clicks scroll smoothly, and the current section is written to the URL fragment.
 * Differences from the original are switched by data-history and data-hash (site.config.mjs).
 */
export function initCvNav(nav: HTMLElement): void {
  const links = Array.from(
    nav.querySelectorAll<HTMLAnchorElement>('a[data-section]'),
  );
  const ids = links.map((link) => link.dataset.section ?? '');
  const targets = ids
    .map((id) => document.getElementById(id))
    .filter((el): el is HTMLElement => el !== null);
  const pushHistory = nav.dataset.history === 'push';
  const deterministicHash = nav.dataset.hash !== 'legacy';
  let current = '';

  function setCurrent(id: string): void {
    if (id === current) return;
    current = id;
    links.forEach((link) => {
      const active = link.dataset.section === id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const url = `${location.pathname}#${id}`;
    if (pushHistory) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setCurrent(entry.target.id);
      }
    },
    { root: null, rootMargin: '-50% 0px -50% 0px', threshold: 0 },
  );
  targets.forEach((target) => observer.observe(target));

  nav.addEventListener('click', (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[data-section]');
    if (!link) return;
    event.preventDefault();
    scrollToId(link.dataset.section ?? '', true);
  });

  const known = (id: string): boolean =>
    ids.includes(id) || KNOWN_EXTRA.includes(id);
  const hashId = (): string => decodeURIComponent(location.hash.slice(1));

  window.addEventListener('popstate', () => {
    if (known(hashId())) scrollToId(hashId(), true);
  });

  // Direct links. Unknown hashes are left alone; #hero is the top of the page.
  if (location.hash && known(hashId())) {
    if (deterministicHash) {
      window.addEventListener('load', () => scrollToId(hashId(), false), {
        once: true,
      });
    } else {
      window.setTimeout(() => scrollToId(hashId(), true), 100);
    }
  }
}
