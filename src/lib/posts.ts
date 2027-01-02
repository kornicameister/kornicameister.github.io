import type { CollectionEntry } from 'astro:content';

/** Set by astro.config.mjs; not defined when the tests import this file directly. */
declare const __PREVIEW_ALL__: boolean;

/**
 * Published posts, newest first: drafts and future-dated posts are left out,
 * unless the local preview override is on (see preview.mjs).
 */
export function visiblePosts(
  posts: CollectionEntry<'blog'>[],
  now = new Date(),
  all = typeof __PREVIEW_ALL__ !== 'undefined' && __PREVIEW_ALL__,
) {
  return posts
    .filter((post) => all || (!post.data.draft && post.data.pubDate <= now))
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}
