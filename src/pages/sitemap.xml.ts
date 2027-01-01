import { getCollection } from 'astro:content';
import type { APIContext } from 'astro';
import { visiblePosts } from '../lib/posts';
import { sitemapXml, staticPaths } from '../lib/site-map';

export async function GET(context: APIContext) {
  const posts = visiblePosts(await getCollection('blog'));
  const paths = [...staticPaths(), ...posts.map((post) => `/blog/${post.id}/`)];
  return new Response(sitemapXml(context.site!, paths), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
