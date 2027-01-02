import type { CollectionEntry } from 'astro:content';
import { includeUnpublished } from './preview.mjs';

/**
 * Published posts, newest first: drafts and future-dated posts are left out,
 * unless the local preview override is on (see preview.mjs).
 */
export function visiblePosts(
  posts: CollectionEntry<'blog'>[],
  now = new Date(),
  env = process.env,
) {
  const all = includeUnpublished(env);
  return posts
    .filter((post) => all || (!post.data.draft && post.data.pubDate <= now))
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}
