import { test } from 'node:test';
import assert from 'node:assert/strict';
import { includeUnpublished } from './preview.mjs';
import { visiblePosts } from './posts.ts';

const NOW = new Date('2030-05-10T03:00:00Z');
const post = (id, pubDate, draft = false) => ({
  id,
  data: { pubDate: new Date(pubDate), draft },
});
const POSTS = [
  post('today', '2030-05-10'),
  post('tomorrow', '2030-05-11'),
  post('old-draft', '2030-05-01', true),
];
const ids = (posts) => posts.map(({ id }) => id);

test('hides drafts and future-dated posts by default', () => {
  assert.deepEqual(ids(visiblePosts(POSTS, NOW)), ['today']);
});

test('shows a post from the exact moment of its pubDate', () => {
  const due = [post('due', NOW.toISOString())];

  assert.deepEqual(ids(visiblePosts(due, NOW)), ['due']);
});

test('the override includes them, newest first', () => {
  assert.deepEqual(ids(visiblePosts(POSTS, NOW, true)), [
    'tomorrow',
    'today',
    'old-draft',
  ]);
});

for (const value of [undefined, '', '0', 'false', 'true']) {
  test(`PREVIEW_ALL=${value} does not enable the override`, () => {
    assert.equal(includeUnpublished({ PREVIEW_ALL: value }), false);
  });
}

for (const deploy of [
  { REQUIRE_REAL_CV: '1' },
  { GITHUB_WORKFLOW: 'deploy' },
]) {
  for (const value of ['1', '0']) {
    test(`refuses PREVIEW_ALL=${value} with ${JSON.stringify(deploy)}`, () => {
      assert.throws(
        () => includeUnpublished({ ...deploy, PREVIEW_ALL: value }),
        /PREVIEW_ALL must not be set in a deploy build/,
      );
    });
  }

  test(`a deploy build with ${JSON.stringify(deploy)} and no override passes`, () => {
    assert.equal(includeUnpublished(deploy), false);
  });
}
