// After a build: every post must point at a card that exists, is the right size and is small enough for chat apps.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import sharp from 'sharp';

const dir = process.argv[2] ?? 'dist', LIMIT = 400_000, bad = [];
const pages = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
let checked = 0;
for (const page of pages) {
  const html = readFileSync(`${dir}/${page}`, 'utf8'), get = (k) => html.match(new RegExp(`<meta property="${k}" content="([^"]*)"`))?.[1];
  const image = get('og:image'); if (!image) { if (/og:title/.test(html)) bad.push(`${page}: no og:image`); continue; }
  for (const k of ['og:title', 'og:description', 'og:url']) if (!get(k)) bad.push(`${page}: no ${k}`);
  for (const [file, w, h] of [[new URL(image).pathname, 1200, 630], [new URL(image).pathname.replace('.png', '-story.png'), 1080, 1920]]) {
    const path = dir + file; if (!existsSync(path)) { bad.push(`${page}: ${file} is missing`); continue; }
    const m = await sharp(path).metadata(), size = statSync(path).size; checked++;
    if (m.width !== w || m.height !== h) bad.push(`${file}: ${m.width}×${m.height}, expected ${w}×${h}`);
    if (size > LIMIT) bad.push(`${file}: ${Math.round(size / 1000)} KB, over ${LIMIT / 1000} KB`);
  }
}
if (!checked) bad.push(`No cards found in ${dir}`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log(`${checked} cards on ${pages.length} pages are fine`);
