import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HOME, edgePath, layoutBrain, parseBrainStyle } from './brain.ts';

const section = (id, label) => ({ id, label, href: `#${id}`, kind: 'section' });
const ME_ITEMS = [
  HOME,
  section('human', 'Human'),
  section('code', 'Code'),
  section('proud', 'Proud'),
  section('focus', 'Focus'),
  section('blog', 'Blog'),
  section('contact', 'Contact'),
];

/** Rough box of a node with its label: 7 units per character plus a 12 unit gap, 14 units high. */
const box = ({ x, y, side, label }) => {
  const w = label.length * 7 + 12;
  return side === 'right'
    ? { x1: x - 6, x2: x + w, y1: y - 7, y2: y + 7 }
    : { x1: x - w, x2: x + 6, y1: y - 7, y2: y + 7 };
};
const overlap = (a, b) =>
  a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2;

test('/me draws the two split sections and no Work node', () => {
  const brain = layoutBrain('me', ME_ITEMS);
  assert.deepEqual(
    brain.nodes.map((n) => n.id),
    ['home', 'human', 'code', 'proud', 'focus', 'blog', 'contact'],
  );
});

test('/me nodes are connected: every node has an edge', () => {
  const brain = layoutBrain('me', ME_ITEMS);
  brain.nodes.forEach((_, i) =>
    assert.ok(
      brain.edges.some(([a, b]) => a === i || b === i),
      `node ${i} has no edge`,
    ),
  );
});

test('/me nodes and labels stay in the 320 x 240 box and do not overlap', () => {
  const brain = layoutBrain('me', ME_ITEMS);
  const boxes = brain.nodes.map(box);
  boxes.forEach((b, i) => {
    assert.ok(
      b.x1 >= 0 && b.x2 <= 320 && b.y1 >= 0 && b.y2 <= 240,
      brain.nodes[i].id,
    );
    boxes
      .slice(i + 1)
      .forEach((other, j) =>
        assert.ok(
          !overlap(b, other),
          `${brain.nodes[i].id} overlaps ${brain.nodes[i + 1 + j].id}`,
        ),
      );
  });
});

test('a node without a spot fails the build', () => {
  assert.throws(
    () => layoutBrain('me', [HOME, section('work', 'Work')]),
    /work/,
  );
});

const A = { x: 10, y: 10 };

test('ledger edges use horizontal and vertical runs only', () => {
  assert.equal(
    edgePath('ledger', A, { x: 110, y: 50 }),
    'M10 10L60 10L60 50L110 50',
  );
  assert.equal(
    edgePath('ledger', A, { x: 30, y: 90 }),
    'M10 10L10 50L30 50L30 90',
  );
});

test('blueprint edges have one 45 degree run and one straight run', () => {
  assert.equal(
    edgePath('blueprint', A, { x: 110, y: 50 }),
    'M10 10L50 50L110 50',
  );
  assert.equal(
    edgePath('blueprint', A, { x: 110, y: 50 }, true),
    'M10 10L70 10L110 50',
  );
});

test('a reversed blueprint edge with the flip inverted follows the same route', () => {
  const to = { x: 110, y: 50 };
  assert.equal(edgePath('blueprint', A, to), 'M10 10L50 50L110 50');
  assert.equal(edgePath('blueprint', to, A, true), 'M110 50L50 50L10 10');
});

test('weathered edges and aligned points are straight lines', () => {
  assert.equal(edgePath('weathered', A, { x: 70, y: 40 }), 'M10 10L70 40');
  assert.equal(edgePath('ledger', A, { x: 10, y: 90 }), 'M10 10L10 90');
  assert.equal(edgePath('blueprint', A, { x: 50, y: 50 }), 'M10 10L50 50');
});

test('an unknown style name is rejected', () => {
  assert.equal(parseBrainStyle('blueprint'), 'blueprint');
  assert.throws(() => parseBrainStyle('circuit'), /BRAIN_STYLE/);
});
