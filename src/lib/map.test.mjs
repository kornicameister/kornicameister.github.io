import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isMapKey, nodeAfterKey } from './map.ts';

// Rows: [key, current index, count, expected index]. There is no wrap-around, like the journey.
const CASES = [
  ['ArrowRight', 0, 5, 1],
  ['ArrowDown', 2, 5, 3],
  ['ArrowLeft', 3, 5, 2],
  ['ArrowUp', 1, 5, 0],
  ['ArrowLeft', 0, 5, 0],
  ['ArrowUp', 0, 5, 0],
  ['ArrowRight', 4, 5, 4],
  ['ArrowDown', 4, 5, 4],
  ['Home', 3, 5, 0],
  ['End', 1, 5, 4],
  // Focus is not on a node yet (-1): the first arrow forward lands on the first node, backward on the last.
  ['ArrowRight', -1, 5, 0],
  ['ArrowLeft', -1, 5, 4],
];

for (const [key, current, count, expected] of CASES) {
  test(`${key} from ${current} of ${count} goes to ${expected}`, () => {
    assert.equal(nodeAfterKey(key, current, count), expected);
  });
}

test('with no nodes there is nowhere to go', () => {
  assert.equal(nodeAfterKey('ArrowRight', -1, 0), -1);
});

test('only arrows, Home and End move between nodes; Escape and Tab do not', () => {
  for (const key of ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'])
    assert.ok(isMapKey(key), key);
  for (const key of ['Escape', 'Tab', 'Enter', ' ', 'a'])
    assert.ok(!isMapKey(key), key);
});

test('the script and the stylesheet switch between chips and dock at the same width', () => {
  const css = readFileSync(new URL('../styles/map.css', import.meta.url), 'utf8');
  const script = readFileSync(new URL('./map-init.ts', import.meta.url), 'utf8');
  const dockFrom = [...css.matchAll(/min-width: (\d+(?:\.\d+)?)rem\) \{\n  \.map--dock \{/g)].map((m) => m[1]);
  assert.deepEqual(dockFrom, ['80'], 'one dock breakpoint in map.css');
  assert.match(script, /max-width: 79\.99rem/);
  assert.equal(
    [...css.matchAll(/max-width: (\d+\.\d+)rem/g)].every((m) => m[1] === '79.99'),
    true,
    'every narrow rule in map.css ends at 79.99rem',
  );
});
