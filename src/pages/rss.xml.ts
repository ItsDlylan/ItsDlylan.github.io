import rss from '@astrojs/rss';
import { getPosts } from '../lib/posts';
import { site } from '../data/site';

export const GET = async () => rss({
  title: site.name, description: site.description, site: site.url,
  items: (await getPosts()).filter((p) => !p.draft).map((p) => ({ title: p.title, description: p.description, pubDate: p.date, link: `/blog/${p.slug}/`, categories: p.tags })),
});
