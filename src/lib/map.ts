/** Keys that move focus between the nodes of the map. Escape is handled separately (it closes the overlay). */
export type MapKey =
  'ArrowLeft' | 'ArrowRight' | 'ArrowUp' | 'ArrowDown' | 'Home' | 'End';

const KEYS: readonly string[] = [
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Home',
  'End',
];

export function isMapKey(key: string): key is MapKey {
  return KEYS.includes(key);
}

/**
 * The index of the node a key leads to, in reading order (the pages, then the sections). No wrap-around, like the
 * journey. `current` is -1 when focus is not on a node: forward lands on the first node, backward on the last.
 * Returns -1 when there are no nodes.
 */
export function nodeAfterKey(
  key: MapKey | string,
  current: number,
  count: number,
): number {
  if (count === 0) return -1;
  const last = count - 1;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return current < 0 ? 0 : Math.min(last, current + 1);
    case 'ArrowLeft':
    case 'ArrowUp':
      return current < 0 ? last : Math.max(0, current - 1);
    case 'Home':
      return 0;
    case 'End':
      return last;
    default:
      return current;
  }
}
