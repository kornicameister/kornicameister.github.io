import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  HOME,
  brainFxCss,
  brainHoverCss,
  edgePath,
  layoutBrain,
  layoutMap,
  planFiring,
} from './brain.ts';
import { buildSiteMap } from './site-map.ts';

const items = (page, consulting = false) => {
  const model = buildSiteMap(page, { consulting });
  return [...model.pages, ...model.sections].map(
    ({ id, label, href, kind }) => ({ id, label, href, kind }),
  );
};

/** Rough box of a node with its label: 7 units per character (the depth prefix "1.01 " included) plus a 12 unit gap, 14 units high. */
const box = ({ x, y, side, label }) => {
  const w = (label.length + 5) * 7 + 12;
  return side === 'right'
    ? { x1: x - 6, x2: x + w, y1: y - 7, y2: y + 7 }
    : { x1: x - w, x2: x + 6, y1: y - 7, y2: y + 7 };
};
const overlap = (a, b) =>
  a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;

const layouts = [
  ['home', items('home')],
  ['me', items('me')],
  ['me (with Consulting)', items('me', true)],
  ['cv', items('cv')],
];

test('a map draws the four pages first, then the sections of the current page', () => {
  const brain = layoutMap('me', items('me'));
  assert.deepEqual(
    brain.nodes.map((n) => n.id),
    [
      'page-home',
      'page-me',
      'page-cv',
      'page-blog',
      'human',
      'code',
      'proud',
      'focus',
      'blog',
      'contact',
    ],
  );
});

test('a page node keeps its place on /me and /cv', () => {
  const at = (page) =>
    layoutMap(page, items(page)).nodes.slice(0, 4).map(({ x, y }) => [x, y]);
  assert.deepEqual(at('me'), at('cv'));
});

for (const [name, list] of layouts) {
  const page = name.split(' ')[0];

  test(`${name}: nodes and labels stay in the 320 x 240 box and do not overlap`, () => {
    const brain = layoutMap(page, list);
    const boxes = brain.nodes.map(box);
    boxes.forEach((b, i) => {
      assert.ok(
        b.x1 >= 0 && b.x2 <= 320 && b.y1 >= 0 && b.y2 <= 240,
        `${brain.nodes[i].id} leaves the box`,
      );
      boxes.slice(i + 1).forEach((other, j) =>
        assert.ok(
          !overlap(b, other),
          `${brain.nodes[i].id} overlaps ${brain.nodes[i + 1 + j].id}`,
        ),
      );
    });
  });
}

test('the sections of a page are connected to each other', () => {
  for (const [name, list] of layouts.slice(1)) {
    const brain = layoutMap(name.split(' ')[0], list);
    brain.nodes.forEach((node, i) => {
      if (node.kind !== 'section') return;
      assert.ok(
        brain.edges.some(([a, b]) => a === i || b === i),
        `${name}: ${node.id} has no edge`,
      );
    });
  }
});

test('the current page node is tethered to the first section of the page', () => {
  for (const page of ['me', 'cv']) {
    const brain = layoutMap(page, items(page));
    const from = brain.nodes.findIndex((n) => n.id === `page-${page}`);
    const to = brain.nodes.findIndex((n) => n.kind === 'section');
    assert.ok(
      brain.edges.some(([a, b]) => a === from && b === to),
      `${page} has no tether`,
    );
    const others = brain.edges.filter(
      ([a, b]) =>
        brain.nodes[a].kind === 'page' || brain.nodes[b].kind === 'page',
    );
    assert.equal(others.length, 1, 'only the current page node has an edge');
  }
});

test('the hub has no tether and connects all four pages', () => {
  const brain = layoutMap('home', items('home'));
  assert.equal(brain.nodes.length, 4);
  brain.nodes.forEach((_, i) =>
    assert.ok(brain.edges.some(([a, b]) => a === i || b === i)),
  );
});

test('the hub spots differ from the compact spots, so the big hub can sit in the middle', () => {
  const hub = layoutMap('home', items('home')).nodes.map((n) => [n.x, n.y]);
  const compact = layoutMap('me', items('me')).nodes
    .slice(0, 4)
    .map((n) => [n.x, n.y]);
  assert.notDeepEqual(hub, compact);
});

test('a node without a spot fails the build', () => {
  assert.throws(
    () => layoutMap('me', [...items('me'), { id: 'work', label: 'Work', href: '#work', kind: 'section' }]),
    /work/,
  );
});

test('an unknown page fails the build', () => {
  assert.throws(() => layoutMap('blog', items('blog')), /blog/);
});

test('hover css and effects can be scoped to the map', () => {
  const brain = layoutMap('me', items('me'));
  const css = brainHoverCss(brain, { scope: '.map', minWidth: '48rem' });
  assert.match(css, /^@media \(min-width:48rem\)/);
  assert.match(css, /\.map:has\(a\[data-i='0'\]/);
  const fx = brainFxCss(planFiring(brain), { scope: '.map', minWidth: null });
  assert.match(fx, /\.map\[data-fx='full'\] \.pulse/);
  assert.match(fx, /prefers-reduced-motion:no-preference/);
  assert.doesNotMatch(fx, /min-width/);
});

test('the default scope is still the side brain of the blog', () => {
  const brain = layoutBrain('blog', [HOME, { id: 'a', label: 'A', href: '/a/', kind: 'post' }]);
  assert.match(brainHoverCss(brain), /^@media \(min-width:76rem\)[^]*\.spy--brain:has/);
  assert.match(brainFxCss(planFiring(brain)), /min-width:76rem/);
});

const A = { x: 10, y: 10 };
const B = { x: 110, y: 50 };

test('an edge drops vertically first, or runs horizontally first when flipped', () => {
  assert.equal(edgePath(A, B), 'M10 10L10 50L110 50');
  assert.equal(edgePath(A, B, true), 'M10 10L110 10L110 50');
});

test('an edge between aligned points is one straight line', () => {
  assert.equal(edgePath(A, { x: 10, y: 90 }), 'M10 10L10 90');
  assert.equal(edgePath(A, { x: 90, y: 10 }, true), 'M10 10L90 10');
});

test('a reversed edge with the flip inverted follows the same route', () => {
  assert.equal(edgePath(B, A, true), 'M110 50L10 50L10 10');
});
