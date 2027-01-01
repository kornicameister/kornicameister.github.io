import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tableAlign, tableWrapper } from './table-wrapper.mjs';

const visit = (node) => {
  const calls = [];
  const ctx = {
    textContent: (n) => n.text ?? '',
    wrapNode: (target, wrapper) => calls.push({ target, wrapper }),
  };
  tableWrapper.element.visit(node, ctx);
  return calls;
};

test('wraps a table in a focusable labelled section', () => {
  const table = { tagName: 'table', children: [] };
  const [call] = visit(table);
  assert.equal(call.target, table);
  assert.equal(call.wrapper.tagName, 'section');
  assert.deepEqual(call.wrapper.properties.className, ['table-scroll']);
  assert.equal(call.wrapper.properties.tabIndex, 0);
  assert.equal(call.wrapper.properties.ariaLabel, 'Table');
  assert.equal('style' in call.wrapper.properties, false);
});

test('the caption names the region', () => {
  const table = {
    tagName: 'table',
    children: [{ tagName: 'caption', text: ' Prices ' }],
  };
  assert.equal(visit(table)[0].wrapper.properties.ariaLabel, 'Prices');
});

test('only tables are visited', () => {
  assert.deepEqual(tableWrapper.element.filter, ['table']);
});

test('column alignment becomes a class and the style is dropped', () => {
  const calls = [];
  const node = {
    tagName: 'td',
    properties: { style: 'text-align: right' },
    children: [],
  };
  tableAlign.element.visit(node, { replaceNode: (n, r) => calls.push(r) });
  assert.deepEqual(calls[0].properties, { className: ['align-right'] });
});

test('other styles and plain cells are left alone', () => {
  const calls = [];
  const ctx = { replaceNode: (n, r) => calls.push(r) };
  tableAlign.element.visit(
    { tagName: 'td', properties: { style: 'color: red' } },
    ctx,
  );
  tableAlign.element.visit({ tagName: 'td', properties: {} }, ctx);
  assert.equal(calls.length, 0);
});
