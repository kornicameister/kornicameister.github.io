/** Keys that move through the journey. Up and down stay with the browser, so the page still scrolls. */
export type JourneyKey = 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End';

const KEYS: readonly string[] = ['ArrowLeft', 'ArrowRight', 'Home', 'End'];

export function isJourneyKey(key: string): key is JourneyKey {
  return KEYS.includes(key);
}

/** Decode a URL fragment; a malformed one is treated as empty instead of throwing. */
function fragment(hash: string): string {
  try {
    return decodeURIComponent(hash.replace(/^#/, ''));
  } catch {
    return '';
  }
}

/** Index of the section a URL fragment names, or -1 when it names none of them. */
export function indexFromHash(hash: string, ids: readonly string[]): number {
  return ids.indexOf(fragment(hash));
}

/** The index a key leads to, or the same index at either end (no wrap-around). */
export function stepIndex(
  current: number,
  key: JourneyKey,
  count: number,
): number {
  const last = count - 1;
  switch (key) {
    case 'ArrowLeft':
      return Math.max(0, current - 1);
    case 'ArrowRight':
      return Math.min(last, current + 1);
    case 'Home':
      return 0;
    case 'End':
      return last;
  }
}

/** The text read out by the live region after a change. */
export function announcement(
  label: string,
  index: number,
  count: number,
): string {
  return `${label}, section ${index + 1} of ${count}`;
}

/** True when the key press belongs to the page (a field, a modifier) and must not move the journey. */
export function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
  );
}

/**
 * One section of /me at a time (ME_JOURNEY in site.config.mjs).
 * The HTML always holds every section; this script only marks one as current (CSS hides the others)
 * and adds previous/next links. Without the script, or with the flag off, the page is the normal scroll layout.
 * The fragment is the state: it is rewritten with replaceState, so the history does not grow.
 */
export function initJourney(body: HTMLElement): void {
  const sections = Array.from(
    body.querySelectorAll<HTMLElement>(':scope > section[id]'),
  );
  if (sections.length < 2) return;
  const ids = sections.map((s) => s.id);
  const labels = sections.map(
    (s) => s.querySelector('h2')?.textContent?.trim() ?? s.id,
  );
  const root = document.documentElement;
  let current = -1;

  const steps = document.createElement('nav');
  steps.className = 'journey-steps';
  steps.setAttribute('aria-label', 'Sections');
  const prev = document.createElement('a');
  prev.className = 'journey-prev';
  prev.rel = 'prev';
  prev.href = `#${ids[0]}`; // a hidden link still needs an address
  const progress = document.createElement('span');
  progress.className = 'journey-progress';
  const next = document.createElement('a');
  next.className = 'journey-next';
  next.rel = 'next';
  next.href = `#${ids[ids.length - 1]}`;
  const live = document.createElement('p');
  live.className = 'journey-live';
  live.setAttribute('role', 'status');
  steps.append(prev, progress, next, live);
  body.append(steps);

  function show(index: number, user: boolean): void {
    if (index === current || index < 0 || index >= sections.length) return;
    current = index;
    sections.forEach((s, i) => s.classList.toggle('is-current', i === index));
    const before = sections[index - 1];
    const after = sections[index + 1];
    prev.hidden = !before;
    next.hidden = !after;
    if (before) {
      prev.href = `#${before.id}`;
      prev.textContent = `Previous: ${labels[index - 1]}`;
    }
    if (after) {
      next.href = `#${after.id}`;
      next.textContent = `Next: ${labels[index + 1]}`;
    }
    progress.textContent = `${index + 1} / ${sections.length}`;
    document.dispatchEvent(new CustomEvent('journey:change'));
    if (!user) return;
    history.replaceState(null, '', `#${ids[index]}`);
    body.dataset.moved = '';
    live.textContent = announcement(labels[index], index, sections.length);
    const heading = sections[index].querySelector<HTMLElement>('h2');
    heading?.setAttribute('tabindex', '-1');
    heading?.focus({ preventScroll: true });
    const top = sections[index].getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight / 2)
      sections[index].scrollIntoView({ block: 'start' });
  }

  body.classList.add('is-journey');
  root.dataset.journey = 'on';
  const start = indexFromHash(location.hash, ids);
  show(start === -1 ? 0 : start, false);
  // A deep link keeps the reader where the section is; a plain load stays at the top.
  if (start > 0) sections[start].scrollIntoView({ block: 'start' });

  // Links to a section (the nodes, the strip, previous/next) go through here.
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
      'a[href^="#"]',
    );
    if (!link) return;
    const index = indexFromHash(link.hash, ids);
    if (index === -1) return;
    event.preventDefault();
    show(index, true);
  });
  // Back, forward and a hand-edited address.
  window.addEventListener('hashchange', () => {
    const index = indexFromHash(location.hash, ids);
    if (index !== -1) show(index, true);
  });
  window.addEventListener('keydown', (event) => {
    if (event.defaultPrevented || !isJourneyKey(event.key)) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    if (isTyping(event.target)) return;
    event.preventDefault();
    show(stepIndex(current, event.key, sections.length), true);
  });
}
