import type { APIContext } from 'astro';
import { robotsTxt } from '../lib/site-map';

export function GET(context: APIContext) {
  return new Response(robotsTxt(context.site!), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
