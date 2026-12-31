import type { CollectionEntry } from 'astro:content';

/** Published posts, newest first: drafts and future-dated posts are left out. */
export function visiblePosts(
  posts: CollectionEntry<'blog'>[],
  now = new Date(),
) {
  return posts
    .filter((post) => !post.data.draft && post.data.pubDate <= now)
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}
