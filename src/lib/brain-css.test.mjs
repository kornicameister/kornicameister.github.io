import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(
  new URL('../styles/global.css', import.meta.url),
  'utf8',
).replace(/\/\*[\s\S]*?\*\//g, '');

/** The top-level rules only: what applies at every width, without any at-rule block. */
function unconditionalRules(source) {
  const rules = new Map();
  let depth = 0;
  let start = 0;
  let open = 0;
  for (let i = 0; i < source.length; i += 1) {
    if (source[i] === '{') {
      if (depth === 0) open = i;
      depth += 1;
    } else if (source[i] === '}') {
      depth -= 1;
      if (depth > 0) continue;
      const selector = source.slice(start, open).trim();
      if (!selector.startsWith('@'))
        rules.set(
          selector,
          (rules.get(selector) ?? '') + source.slice(open + 1, i),
        );
      start = i + 1;
    }
  }
  return rules;
}

const rules = unconditionalRules(css);

// The landing page draws the brain at every width. An SVG shape without a rule falls back to its own fill, so a
// layer styled for wide screens only becomes an opaque panel on phones.
const LAYERS = [
  ['.spy--brain .depth', /opacity:\s*var\(--brain-depth-opacity\)/],
  ['.spy--brain .ruling', /opacity:\s*var\(--brain-ruling-opacity\)/],
  ['#brain-ruling path', /stroke:\s*var\(--brain-line\)/],
  ['.spy--brain .layers path', /stroke:\s*var\(--brain-line\)/],
  ['.spy--brain .ticks path', /stroke:\s*var\(--brain-line\)/],
];

for (const [selector, declaration] of LAYERS)
  test(`${selector} is styled at every width`, () => {
    assert.match(rules.get(selector) ?? '', declaration);
  });
