import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';

export const PREVIEW = process.env.PREVIEW === '1';
const covers = import.meta.glob<{ default: ImageMetadata }>('/src/content/blog/*/cover.{png,jpg,jpeg,webp}', { eager: true });

export type Post = {
  slug: string; no: number; title: string; description: string; date: Date; tags: string[]; draft: boolean;
  minutes: number; words: number; cover?: ImageMetadata; coverPath?: string;
  card: NonNullable<CollectionEntry<'blog'>['data']['card']>; entry: CollectionEntry<'blog'>;
};

/** Newest first. `no` counts up from your first post. Drafts only appear in the preview. */
export async function getPosts(): Promise<Post[]> {
  const all = (await getCollection('blog')).filter((e) => PREVIEW || !e.data.draft).sort((a, b) => +a.data.date - +b.data.date || a.id.localeCompare(b.id));
  return all.map((entry, i) => {
    const path = Object.keys(covers).find((k) => k.includes(`/blog/${entry.id}/`));
    const words = (entry.body ?? '').split(/\s+/).length;
    const d = entry.data;
    return {
      slug: entry.id, no: i + 1, title: d.title, description: d.description, date: d.date, tags: d.tags, draft: d.draft, words,
      minutes: Math.max(1, Math.round(words / 230)), cover: path ? covers[path].default : undefined, coverPath: path?.slice(1),
      card: d.card ?? { type: path ? 'photo' : 'title' }, entry,
    };
  }).reverse();
}

export async function postPaths() {
  const posts = await getPosts();
  return posts.map((post, i) => ({ params: { slug: post.slug }, props: { post, newer: posts[i - 1], older: posts[i + 1] } }));
}

export const fmt = (d: Date, o: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' }) =>
  d.toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
export const iso = (d: Date) => d.toISOString().slice(0, 10);

/** '' on the live site, '/v/<theme>' in the preview, so themes can link without knowing where they are. */
export const rootOf = (url: URL) => url.pathname.match(/^\/v\/[a-z]+/)?.[0] ?? '';
