import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SLOTS, codeTheme, classTransformer } from './code-highlight.mjs';

// Shiki calls the hooks with a context that has addClassToHast.
const ctx = {
  addClassToHast(node, cls) {
    node.properties.class = [node.properties.class, cls]
      .filter(Boolean)
      .join(' ');
  },
};
const node = (style) => ({ properties: { style } });

test('a token colour becomes a class and the style attribute is gone', () => {
  const [name, colour] = SLOTS[1];
  const span = node(`color:${colour}`);
  classTransformer.span.call(ctx, span);
  assert.equal(span.properties.class, `tok-${name}`);
  assert.equal('style' in span.properties, false);
});

test('the default colour gets no class but loses its style', () => {
  const span = node('color:#000000');
  classTransformer.span.call(ctx, span);
  assert.equal(span.properties.class, undefined);
  assert.equal('style' in span.properties, false);
});

test('pre loses its style and gets the code-block class', () => {
  const pre = node('background-color:#000000;color:#000000');
  classTransformer.pre.call(ctx, pre);
  assert.equal(pre.properties.class, 'code-block');
  assert.equal('style' in pre.properties, false);
});

test('every slot has a unique colour, a scope in the theme and a CSS rule', () => {
  const colours = SLOTS.map(([, colour]) => colour);
  assert.equal(new Set(colours).size, colours.length);
  const css = readFileSync(
    new URL('../styles/code.css', import.meta.url),
    'utf8',
  );
  for (const [name, colour] of SLOTS) {
    assert.ok(css.includes(`.tok-${name} `), `css for ${name}`);
    assert.ok(
      codeTheme.settings.some(
        (s) => s.settings.foreground === colour && s.scope,
      ),
      `theme scope for ${name}`,
    );
  }
});
