import { test } from 'node:test';
import assert from 'node:assert/strict';
import { robotsTxt, sitemapXml, staticPaths } from './site-map.ts';

const SITE = 'https://example.test';

test('/cv is left out while it is noindex and listed once it is not', () => {
  assert.deepEqual(staticPaths(true), ['/', '/me/', '/blog/']);
  assert.deepEqual(staticPaths(false), ['/', '/me/', '/cv/', '/blog/']);
});

test('the 404 page is never listed', () => {
  for (const flag of [true, false]) {
    assert.ok(!staticPaths(flag).some((path) => path.includes('404')));
  }
});

test('the sitemap holds one absolute canonical url per path', () => {
  const xml = sitemapXml(SITE, ['/', '/blog/first/']);
  assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<loc>https:\/\/example\.test\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/example\.test\/blog\/first\/<\/loc>/);
  assert.equal(xml.match(/<loc>/g).length, 2);
});

test('robots.txt allows everything and points to the absolute sitemap', () => {
  assert.equal(
    robotsTxt(SITE),
    'User-agent: *\nAllow: /\n\nSitemap: https://example.test/sitemap.xml\n',
  );
});
