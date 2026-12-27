import type { APIRoute } from 'astro';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { getPosts, PREVIEW, type Post } from '../lib/posts';
import { homeCard, renderCard, skins, type Format, type Theme } from '../lib/cards';
import { site } from '../data/site';

export async function getStaticPaths() {
  const posts = await getPosts();
  const themes = (PREVIEW ? Object.keys(skins) : [site.theme]) as Theme[];
  return themes.flatMap((theme) => [...posts, homeCard(posts.length)].flatMap((post) =>
    (['og', 'story'] as Format[]).map((format) => ({
      params: { ...(PREVIEW ? { theme } : {}), card: format === 'og' ? post.slug : `${post.slug}-story` },
      props: { post, theme, format },
    }))));
}

/** Unchanged cards are reused between builds. The key covers everything that can change the picture. */
const DIR = 'node_modules/.cache/cards';
const code = Promise.all(['src/lib/cards.ts', 'src/lib/seed.ts', 'src/lib/draw.ts', 'src/lib/ascii.ts', 'src/data/glyphs.json', 'src/data/commits.json', 'src/data/site.ts'].map((f) => readFile(f)));

export const GET: APIRoute<{ post: Post; theme: Theme; format: Format }> = async ({ props: { post, theme, format } }) => {
  const { entry, cover, ...data } = post;
  const hash = createHash('sha256').update(JSON.stringify([{ ...data, date: post.slug === 'home' ? '' : data.date }, theme, format]));
  for (const f of await code) hash.update(f);
  if (post.coverPath) hash.update(await readFile(post.coverPath));
  const file = `${DIR}/${hash.digest('hex').slice(0, 24)}.png`;
  let png = await readFile(file).catch(() => null);
  if (!png) { png = await renderCard(post, theme, format); await mkdir(DIR, { recursive: true }); await writeFile(file, png); }
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
