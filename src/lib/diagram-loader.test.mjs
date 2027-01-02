import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchDiagrams } from './diagram-loader.ts';

function setup(count) {
  const figures = Array.from({ length: count }, (_, n) => ({ n }));
  const listeners = {};
  let near;
  const view = {
    IntersectionObserver: class {
      constructor(callback) {
        near = (...numbers) =>
          callback(
            numbers.map((n) => ({ target: figures[n], isIntersecting: true })),
          );
      }
      observe() {}
      unobserve() {}
    },
    addEventListener: (type, listener) => (listeners[type] = listener),
  };
  const calls = { loads: 0, drawn: [] };
  const load = async () => {
    calls.loads += 1;
    return { draw: (figure) => calls.drawn.push(figure.n) };
  };
  watchDiagrams(figures, load, view);
  const settle = () => new Promise((resolve) => setImmediate(resolve));
  return { near: (...n) => near(...n), listeners, calls, settle };
}

test('nothing is loaded until a diagram is near the screen', async () => {
  const { calls, settle } = setup(2);
  await settle();

  assert.deepEqual(calls, { loads: 0, drawn: [] });
});

test('each diagram is drawn once, when it comes near; the library loads once', async () => {
  const { near, calls, settle } = setup(3);
  near(1);
  near(1, 2);
  await settle();

  assert.deepEqual(calls, { loads: 1, drawn: [1, 2] });
});

for (const type of [
  'pointerdown',
  'keydown',
  'wheel',
  'touchstart',
  'beforeprint',
]) {
  test(`${type} draws the rest, so that they are there to print`, async () => {
    const { near, listeners, calls, settle } = setup(3);
    near(1);
    listeners[type]();
    await settle();

    assert.deepEqual(calls, { loads: 1, drawn: [1, 0, 2] });
  });
}

test('a page without diagrams watches nothing', () => {
  const { listeners, calls } = setup(0);

  assert.deepEqual(listeners, {});
  assert.equal(calls.loads, 0);
});
