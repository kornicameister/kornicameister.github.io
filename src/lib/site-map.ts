import { CV_NOINDEX } from '../../site.config.mjs';

/** Pages of the site that search engines may list, in the order of the main navigation. /404 is never listed. */
export function staticPaths(cvNoindex: boolean = CV_NOINDEX): string[] {
  return ['/', '/me/', ...(cvNoindex ? [] : ['/cv/']), '/blog/'];
}

export function sitemapXml(site: string | URL, paths: string[]): string {
  const urls = paths
    .map((path) => `  <url><loc>${new URL(path, site).href}</loc></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt(site: string | URL): string {
  return `User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`;
}
