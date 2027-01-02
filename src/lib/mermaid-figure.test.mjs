import { test } from 'node:test';
import assert from 'node:assert/strict';
import { diagramAlt, mermaidFigure } from './mermaid-figure.mjs';

test('the fence line carries the text alternative', () => {
  assert.equal(diagramAlt('alt="A calls B"'), 'A calls B');
  assert.equal(
    diagramAlt('  alt="Żądanie: 1 > 0, więc „tak”"  '),
    'Żądanie: 1 > 0, więc „tak”',
  );
});

for (const [name, meta] of Object.entries({
  'no fence text': undefined,
  'an empty alternative': 'alt=""',
  'a blank alternative': 'alt="   "',
  'a misspelled key': 'Alt="A calls B"',
  'missing quotes': 'alt=A',
  'a quote inside': 'alt="say "hi""',
  'extra text': 'alt="A" wide',
})) {
  test(`rejects ${name}`, () => {
    assert.throws(() => diagramAlt(meta), /alt="/);
  });
}

const visit = (className, meta) => {
  const replaced = [];
  const code = {
    type: 'element',
    tagName: 'code',
    properties: { className },
    data: { meta },
    children: [{ type: 'text', value: 'flowchart LR\n  A-->B\n' }],
  };
  mermaidFigure.element.visit(
    { type: 'element', tagName: 'pre', properties: {}, children: [code] },
    {
      textContent: (node) => node.children.map((c) => c.value).join(''),
      replaceNode: (node, next) => replaced.push(next),
    },
  );
  return replaced;
};

test('a mermaid block becomes a figure: visible text, hidden source', () => {
  const [figure] = visit(['language-mermaid'], 'alt="A calls B"');

  assert.deepEqual(figure, {
    type: 'element',
    tagName: 'figure',
    properties: { className: ['diagram'] },
    children: [
      {
        type: 'element',
        tagName: 'p',
        properties: { className: ['diagram-alt'] },
        children: [{ type: 'text', value: 'A calls B' }],
      },
      {
        type: 'element',
        tagName: 'pre',
        properties: { className: ['diagram-source'], hidden: true },
        children: [{ type: 'text', value: 'flowchart LR\n  A-->B\n' }],
      },
    ],
  });
});

test('other code blocks are left alone', () => {
  assert.deepEqual(visit(['language-js']), []);
  assert.deepEqual(visit(undefined), []);
});
