import { initCvNav } from './cv-nav';
import { isMapKey, nodeAfterKey } from './map';
import { decodeHash, initScrollSpy } from './scroll-spy';

const CLOSE_DELAY_MS = 350;
/** A click this soon after the map opened was aimed at the closed drawing, not at a node that slid under the pointer. */
const SETTLE_MS = 250;

/**
 * Behaviour of the site map (src/components/SiteMap.astro). Without this script the map is plain links and CSS:
 * it opens on hover and focus (`:hover`, `:focus-within`) and every link works. With it:
 * - the overlay opens on hover, focus and tap, and closes on Escape, a tap outside, a choice, a scroll or when the
 *   pointer leaves; the state is `data-open` on the root and `aria-expanded` on the toggle button;
 * - the arrow keys, Home and End move focus between the nodes (pages first, then sections);
 * - the section in view is marked `aria-current="location"` on every link of it: by the journey on /me (through the
 *   scroll spy) and by the CV navigation on /cv, which also scrolls.
 * The hub on Home is never an overlay, so only the keys apply there.
 */
export function initMap(root: HTMLElement): void {
  const nav = root.querySelector<HTMLElement>('.map-nav');
  if (!nav) return;
  const hub = root.dataset.hub !== undefined;
  const toggle = root.querySelector<HTMLButtonElement>('.map-toggle');
  const behaviour = root.dataset.behaviour;
  let closeTimer = 0;
  let openedAt = 0;

  if (behaviour === 'cv') initCvNav(root);
  else if (behaviour === 'spy') initScrollSpy(root);

  const nodes = (): HTMLAnchorElement[] =>
    Array.from(nav.querySelectorAll<HTMLAnchorElement>('a')).filter(
      (link) => link.getClientRects().length > 0,
    );

  nav.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || !isMapKey(event.key)) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const list = nodes();
    const index = nodeAfterKey(
      event.key,
      list.indexOf(document.activeElement as HTMLAnchorElement),
      list.length,
    );
    if (index === -1) return;
    event.preventDefault();
    list[index].focus();
  });

  // The caption under the closed drawing (from 80 rem): the page, then the section in view.
  const caption = root.querySelector<HTMLElement>('.map-caption-section');
  if (caption) {
    const writeCaption = (): void => {
      const current = nav.querySelector<HTMLAnchorElement>(
        '.map-sections a[aria-current="location"]',
      );
      const label = current?.textContent?.trim() ?? '';
      caption.textContent = label ? ` \u203A ${label}` : '';
    };
    new MutationObserver(writeCaption).observe(nav, {
      attributes: true,
      attributeFilter: ['aria-current'],
      subtree: true,
    });
    writeCaption();
  }

  if (hub || !toggle) return;

  const setOpen = (open: boolean): void => {
    window.clearTimeout(closeTimer);
    if (open === (root.dataset.open !== undefined)) return;
    if (open) {
      openedAt = performance.now();
      root.dataset.open = '';
    } else delete root.dataset.open;
    toggle.setAttribute('aria-expanded', String(open));
  };
  const cancelClose = (): void => window.clearTimeout(closeTimer);
  const closeSoon = (): void => {
    cancelClose();
    closeTimer = window.setTimeout(() => {
      if (!nav.contains(document.activeElement)) setOpen(false);
    }, CLOSE_DELAY_MS);
  };

  root.dataset.enhanced = '';
  toggle.hidden = false;
  // Below the dock width the section nodes are marks only (the chips are the links), so the list is not read out.
  const sections = nav.querySelector<HTMLElement>('.map-sections');
  const narrow = window.matchMedia('(max-width: 79.99rem)');
  const markSections = (): void => {
    if (narrow.matches) sections?.setAttribute('aria-hidden', 'true');
    else sections?.removeAttribute('aria-hidden');
  };
  markSections();
  narrow.addEventListener('change', markSections);

  toggle.addEventListener('click', () =>
    setOpen(root.dataset.open === undefined),
  );
  // A tap on the compact map (its links do not take pointer events while it is closed) opens it.
  nav.addEventListener('click', (event) => {
    if (root.dataset.open === undefined) {
      event.preventDefault();
      setOpen(true);
      return;
    }
    const link = (event.target as Element).closest<HTMLAnchorElement>('a');
    if (!link) return;
    if (performance.now() - openedAt < SETTLE_MS) {
      event.preventDefault();
      event.stopPropagation(); // the CV navigation listens higher up and would scroll
      return;
    }
    // A choice: the overlay gets out of the way of the reading.
    setOpen(false);
  });
  nav.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'mouse') setOpen(true);
  });
  nav.addEventListener('pointerleave', (event) => {
    if (event.pointerType === 'mouse') closeSoon();
  });
  // Keyboard focus on a node opens the overlay. The toggle itself does not, so Escape can rest there.
  nav.addEventListener('focusin', (event) => {
    if ((event.target as Element).closest('a')) setOpen(true);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || root.dataset.open === undefined) return;
    const inside = nav.contains(document.activeElement);
    setOpen(false);
    if (inside) toggle.focus();
  });
  document.addEventListener('pointerdown', (event) => {
    const target = event.target as Node;
    if (!nav.contains(target) && !toggle.contains(target)) setOpen(false);
  });
  window.addEventListener(
    'scroll',
    () => {
      if (root.dataset.open === undefined) return;
      if (nav.matches(':hover') || nav.contains(document.activeElement)) return;
      setOpen(false);
    },
    { passive: true },
  );
  // A section of the CV is reached by scrolling, not by a script that moves focus: put focus on its heading so that
  // keyboard and screen reader users land where the page went.
  if (behaviour === 'cv')
    root.addEventListener('click', (event) => {
      const link = (event.target as Element).closest<HTMLAnchorElement>(
        'a[data-section]',
      );
      const heading = link
        ? document
            .getElementById(decodeHash(link.hash))
            ?.querySelector<HTMLElement>('h2')
        : null;
      if (!heading) return;
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    });
}
