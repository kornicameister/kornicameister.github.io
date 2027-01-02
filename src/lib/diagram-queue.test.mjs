import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDrawer } from './diagram-queue.ts';

function setup() {
  let change;
  const scheme = { addEventListener: (type, listener) => (change = listener) };
  const painted = [];
  const draw = createDrawer({
    scheme,
    ready: Promise.resolve(),
    paint: async (figure) => {
      painted.push(figure);
      if (figure === 'broken') throw new Error('no drawing');
    },
    warn() {},
  });
  return { draw, change: () => change(), painted };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 20));

test('a change of the colour scheme draws every drawn figure again', async () => {
  const { draw, change, painted } = setup();
  draw('first');
  await draw('second');
  change();
  await settle();

  assert.deepEqual(painted, ['first', 'second', 'first', 'second']);
});

test('one that fails does not stop the ones after it', async () => {
  const { draw, painted } = setup();
  draw('broken');
  await draw('fine');

  assert.deepEqual(painted, ['broken', 'fine']);
});
