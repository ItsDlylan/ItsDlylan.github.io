import { getPosts, iso } from '../lib/posts';
import { site } from '../data/site';

export const GET = async () => {
  const posts = (await getPosts()).filter((p) => !p.draft);
  const urls = [`<url><loc>${site.url}/</loc></url>`, ...posts.map((p) => `<url><loc>${site.url}/blog/${p.slug}/</loc><lastmod>${iso(p.entry.data.updated ?? p.date)}</lastmod></url>`)];
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>`, { headers: { 'Content-Type': 'application/xml' } });
};
