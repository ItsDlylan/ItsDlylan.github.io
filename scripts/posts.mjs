// Shared by the scripts here: reads every post and works out its stop on the trip.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
export const BLOG = 'src/content/blog';
export const stops = JSON.parse(readFileSync('src/data/trip.json', 'utf8'));
export const stopAt = (i) => stops[i] ?? `Stop ${i + 1}`;
export const localDate = (d = new Date()) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
export const front = (text) => text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] ?? '';
const field = (f, k) => f.match(new RegExp(`^${k}:[ \\t]*(.*)$`, 'm'))?.[1].replace(/\s+#.*$/, '').trim().replace(/^(["'])(.*)\1$/, '$2');
/** Oldest first, the order the trip is ridden in. */
export const readPosts = () => readdirSync(BLOG).filter((s) => existsSync(`${BLOG}/${s}/index.md`)).map((slug) => { const f = front(readFileSync(`${BLOG}/${slug}/index.md`, 'utf8')); return { slug, title: field(f, 'title'), date: field(f, 'date'), draft: field(f, 'draft') === 'true' }; }).sort((a, b) => a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug));
