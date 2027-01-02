import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchDiagrams } from './diagram-loader.ts';

const settle = () => new Promise((resolve) => setTimeout(resolve, 10));
const FOLLOWING = 4;

/**
 * A page with `count` diagrams and a heading "target" that follows the first `above` of them. Drawing
 * finishes when `finish()` is called, unless `auto` is on.
 */
function setup(
  count,
  { above = 0, hash = '', navigation = 'navigate', auto = true } = {},
) {
  const log = [];
  const figures = Array.from({ length: count }, (_, n) => ({
    n,
    compareDocumentPosition: () => (n < above ? FOLLOWING : 0),
  }));
  const target = { scrollIntoView: () => log.push('scroll to target') };
  const listeners = {};
  let near;
  const view = {
    location: { hash, pathname: '/blog/post/' },
    document: { getElementById: (id) => (id === 'target' ? target : null) },
    performance: { getEntriesByType: () => [{ type: navigation }] },
    requestAnimationFrame: (callback) => setImmediate(callback),
    setTimeout,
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
    addEventListener: (type, listener) =>
      (listeners[type] ??= []).push(listener),
  };
  const calls = { loads: 0, drawn: [] };
  const waiting = [];
  const load = async () => {
    calls.loads += 1;
    return {
      draw: (figure) => {
        calls.drawn.push(figure.n);
        log.push(`draw ${figure.n}`);
        return auto ? undefined : new Promise((done) => waiting.push(done));
      },
    };
  };
  watchDiagrams(figures, load, view);
  const fire = (type, event = {}) =>
    (listeners[type] ?? []).forEach((listener) => listener(event));
  /** A click on a link to a heading of this page. */
  const click = (to = '#target') => {
    const link = { hash: to, pathname: '/blog/post/' };
    fire('pointerdown');
    fire('click', { target: { closest: () => link } });
    view.location.hash = to;
  };
  const finish = () => waiting.splice(0).forEach((done) => done());
  const scrolls = () => log.filter((line) => line.startsWith('scroll')).length;
  return {
    near: (...n) => near(...n),
    fire,
    click,
    finish,
    scrolls,
    listeners,
    calls,
    log,
  };
}

test('nothing is loaded until a diagram is near the screen', async () => {
  const { calls } = setup(2);
  await settle();

  assert.deepEqual(calls, { loads: 0, drawn: [] });
});

test('each diagram is drawn once, when it comes near; the library loads once', async () => {
  const { near, calls } = setup(3);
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
    const { near, fire, calls } = setup(3);
    near(1);
    fire(type);
    await settle();

    assert.deepEqual(calls, { loads: 1, drawn: [1, 0, 2] });
  });
}

test('a page without diagrams watches nothing', () => {
  const { listeners, calls } = setup(0);

  assert.deepEqual(listeners, {});
  assert.equal(calls.loads, 0);
});

test('a link to a heading lands on it again once the diagrams above are drawn', async () => {
  const { click, finish, scrolls, log } = setup(3, { above: 2, auto: false });
  click();
  await settle();
  assert.equal(scrolls(), 0, 'not before they are drawn');

  finish();
  await settle();

  assert.equal(scrolls(), 1);
  assert.equal(log.at(-1), 'scroll to target');
});

test('a second click on the same link lands again only if something was still to draw', async () => {
  const { click, scrolls } = setup(2, { above: 2 });
  click();
  await settle();
  click();
  await settle();

  assert.equal(scrolls(), 1);
});

test('a page opened at a heading draws what is above it and lands there', async () => {
  const { scrolls, calls } = setup(3, { above: 2, hash: '#target' });
  await settle();

  assert.deepEqual(calls.drawn, [0, 1]);
  assert.equal(scrolls(), 1);
});

for (const navigation of ['reload', 'back_forward']) {
  test(`after ${navigation} the browser keeps the reader's place`, async () => {
    const { scrolls, calls } = setup(3, {
      above: 2,
      hash: '#target',
      navigation,
    });
    await settle();

    assert.equal(scrolls(), 0);
    assert.deepEqual(calls.drawn, []);
  });
}

for (const type of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
  test(`${type} after the jump: the reader has moved on, and is left there`, async () => {
    const { click, fire, finish, scrolls } = setup(2, {
      above: 2,
      auto: false,
    });
    click();
    await settle();
    fire(type);
    finish();
    await settle();

    assert.equal(scrolls(), 0);
  });
}

test('a jump with no diagram above, or to nowhere, does nothing', async () => {
  for (const [to, above] of [
    ['#target', 0],
    ['#missing', 2],
  ]) {
    const { click, scrolls } = setup(2, { above });
    click(to);
    await settle();

    assert.equal(scrolls(), 0, to);
  }
});
