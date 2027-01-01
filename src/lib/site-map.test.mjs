import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAGES, buildSiteMap, sectionsOf } from './site-map.ts';

const OFF = { consulting: false };
const ON = { consulting: true };

test('the pages are Home, Me, CV and Blog, in that order, at their real paths', () => {
  assert.deepEqual(
    PAGES.map(({ label, href }) => [label, href]),
    [
      ['Home', '/'],
      ['Me', '/me/'],
      ['CV', '/cv/'],
      ['Blog', '/blog/'],
    ],
  );
});

test('exactly one page is current, the one asked for', () => {
  for (const page of PAGES) {
    const model = buildSiteMap(page.id, OFF);
    assert.deepEqual(
      model.pages.filter((p) => p.current).map((p) => p.href),
      [page.href],
    );
    assert.equal(model.pages.length, 4);
  }
});

test('/me lists its sections in reading order, without Consulting unless it is on', () => {
  assert.deepEqual(
    sectionsOf('me', OFF).map((s) => s.id),
    ['human', 'code', 'proud', 'focus', 'blog', 'contact'],
  );
  assert.deepEqual(
    sectionsOf('me', ON).map((s) => s.id),
    ['human', 'code', 'proud', 'focus', 'consulting', 'blog', 'contact'],
  );
});

test('/cv lists experience, certifications, skills and education', () => {
  assert.deepEqual(
    sectionsOf('cv', OFF).map((s) => [s.id, s.label]),
    [
      ['experience', 'Experience'],
      ['certs', 'Certifications'],
      ['skills', 'Skills'],
      ['education', 'Education'],
    ],
  );
});

test('Home and Blog have no sections', () => {
  assert.deepEqual(sectionsOf('home', ON), []);
  assert.deepEqual(sectionsOf('blog', ON), []);
  assert.deepEqual(buildSiteMap('home', ON).sections, []);
});

test('a section link is a fragment of the current page; a page link is a path', () => {
  const model = buildSiteMap('cv', OFF);
  assert.ok(model.sections.every((s) => s.href === `#${s.id}`));
  assert.ok(model.sections.every((s) => s.kind === 'section' && !s.current));
  assert.ok(model.pages.every((p) => p.kind === 'page' && p.href.startsWith('/')));
});

test('node ids are unique even when a section and a page share a name (Blog)', () => {
  const model = buildSiteMap('me', OFF);
  const ids = [...model.pages, ...model.sections].map((l) => l.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.includes('blog') && ids.includes('page-blog'));
});

test('every section of the map exists as an id in the page source', () => {
  const sources = {
    me: readFileSync(new URL('../pages/me.astro', import.meta.url), 'utf8'),
    cv: readFileSync(new URL('../pages/cv.astro', import.meta.url), 'utf8'),
  };
  for (const page of ['me', 'cv']) {
    for (const { id } of sectionsOf(page, ON)) {
      assert.match(
        sources[page],
        new RegExp(`id="${id}"`),
        `${page} has no element with id="${id}"`,
      );
    }
  }
});
