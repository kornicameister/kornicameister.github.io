import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { visiblePosts } from '../../lib/posts';

export async function GET(context: APIContext) {
  const posts = visiblePosts(await getCollection('blog'));
  return rss({
    title: 'Tomasz Trębski, blog',
    description: 'Articles by Tomasz Trębski.',
    site: new URL('/blog/', context.site),
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.teaser ?? post.data.description,
      pubDate: post.data.pubDate,
      link: `/blog/${post.id}/`,
    })),
  });
}
