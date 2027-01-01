import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GLYPHS } from './glyphs.mjs';
import { PROFILE } from '../../site.config.mjs';

test('every configured profile link has a glyph', () => {
  for (const link of PROFILE.links) {
    assert.ok(GLYPHS[link.key], `no glyph for ${link.key}`);
    assert.match(GLYPHS[link.key].viewBox, /^-?\d+ -?\d+ \d+ \d+$/);
    assert.match(GLYPHS[link.key].path, /^M[\d.\s,a-zA-Z-]+$/);
  }
});

test('profile links are plain addresses without tracking parameters', () => {
  for (const link of PROFILE.links) {
    const url = new URL(link.href);
    assert.equal(url.protocol, 'https:');
    assert.equal(url.search, '');
    assert.ok(link.label.length > 0, 'the accessible name comes from the label');
  }
});
