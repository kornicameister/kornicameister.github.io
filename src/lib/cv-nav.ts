import { decodeHash, keepVisible } from './scroll-spy';

function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Scroll to a section. The hero is the top of the page; an instant scroll is never animated. */
function scrollToId(id: string, smooth: boolean): void {
  const behavior: ScrollBehavior =
    smooth && !prefersReducedMotion() ? 'smooth' : 'instant';
  if (id === 'hero') {
    window.scrollTo({ top: 0, behavior });
    return;
  }
  document.getElementById(id)?.scrollIntoView({ behavior, block: 'start' });
}

/**
 * Behaviour of the CV page navigation, modelled on the original CV site:
 * an observer with a zero-height line at the viewport middle picks the current section,
 * rail clicks scroll smoothly, and the current section is written to the URL fragment.
 * Differences from the original are switched by data-history and data-hash (site.config.mjs).
 * Differences that are not switchable: the hero clears the current section, and a malformed
 * fragment is ignored.
 */
export function initCvNav(nav: HTMLElement): void {
  const links = Array.from(
    nav.querySelectorAll<HTMLAnchorElement>('a[data-section]'),
  );
  const ids = links.map((link) => link.dataset.section ?? '');
  const strip = nav.querySelector<HTMLElement>('ol');
  const pushHistory = nav.dataset.history === 'push';
  const deterministicHash = nav.dataset.hash !== 'legacy';
  const known = (id: string): boolean => ids.includes(id) || id === 'hero';
  // Captured before the observer can rewrite the fragment.
  const initialId = decodeHash(location.hash);
  let loadScrollPending = Boolean(initialId) && known(initialId);
  let current = '';

  function writeUrl(id: string): void {
    const url = `${location.pathname}${location.search}${id ? `#${id}` : ''}`;
    if (pushHistory && id) history.pushState(null, '', url);
    else history.replaceState(null, '', url);
  }

  function setCurrent(id: string): void {
    if (id === current) return;
    current = id;
    links.forEach((link) => {
      const active = link.dataset.section === id;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
      if (active) keepVisible(strip, link);
    });
    // While the load scroll is pending, the observer must not rewrite the fragment.
    if (!loadScrollPending) writeUrl(id);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        setCurrent(entry.target.id === 'hero' ? '' : entry.target.id);
      }
    },
    { root: null, rootMargin: '-50% 0px -50% 0px', threshold: 0 },
  );
  ['hero', ...ids].forEach((id) => {
    const target = document.getElementById(id);
    if (target) observer.observe(target);
  });

  nav.addEventListener('click', (event: MouseEvent) => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[data-section]');
    if (!link) return;
    event.preventDefault();
    scrollToId(link.dataset.section ?? '', true);
  });

  window.addEventListener('popstate', () => {
    const id = decodeHash(location.hash);
    if (known(id)) scrollToId(id, true);
  });

  // Direct links. Unknown hashes are left alone.
  if (loadScrollPending) {
    const finish = (smooth: boolean): void => {
      scrollToId(initialId, smooth);
      loadScrollPending = false;
      // The observer may have reported the target section meanwhile; make the URL say so.
      window.requestAnimationFrame(() => writeUrl(current));
    };
    if (deterministicHash) {
      if (document.readyState === 'complete') finish(false);
      else window.addEventListener('load', () => finish(false), { once: true });
    } else {
      window.setTimeout(() => finish(true), 100);
    }
  }
}
