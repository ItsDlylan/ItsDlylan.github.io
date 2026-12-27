// A second post on the same day gets a time as well, so it stays behind the first.
// npm run ship <slug> : makes a draft live-ready. Dates it today, checks it, builds the site and checks every card. It never commits or pushes.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { BLOG, front, localDate, readPosts, stopAt } from './posts.mjs';
const slug = (process.argv[2] ?? '').replace(/\/$/, '').split('/').pop(), file = `${BLOG}/${slug}/index.md`, stop = (m) => { console.error(m); process.exit(1); };
if (!slug || !existsSync(file)) stop(`Usage: npm run ship <slug>\n\nDrafts:\n${readPosts().filter((p) => p.draft).map((p) => `  ${p.slug}`).join('\n')}`);
const before = readFileSync(file, 'utf8'), head = front(before), body = before.slice(before.indexOf(head) + head.length + 4).trim();
if (!/^draft:\s*true\b/m.test(head)) stop(`${slug} is not a draft, so there is nothing to ship.`);
const wrong = [[/^description: "One sentence\./m, 'write the description'], [/The one line you want people to read/, 'write the quote for the card'], [/label: "what the number counts"/, 'fill in the number and label for the card'], [/a few real lines, five at most/, 'put real code on the card']].filter(([r]) => r.test(head)).map(([, m]) => m);
if (!body || /^Start here\.$/m.test(body)) wrong.push('write the post');
if (/\bTODO\b/.test(body)) wrong.push('finish the parts marked TODO');
if (wrong.length) stop(`Not ready:\n${wrong.map((w) => `  - ${w}`).join('\n')}`);
const out = readPosts().filter((p) => !p.draft), last = out.at(-1), today = localDate(), same = out.filter((p) => p.date.startsWith(today)).length; if (last && last.date.slice(0, 10) > today) stop(`${last.slug} is dated ${last.date}, which is after today. Fix that date first or the towns will shift.`);
writeFileSync(file, before.replace(head, () => head.replace(/^draft:.*\r?\n?/m, '').replace(/^date:.*$/m, `date: ${today}${same ? `T00:${String(same).padStart(2, '0')}:00Z` : ''}`).trimEnd()));
for (const s of ['build', 'check']) { const r = spawnSync('npm', ['run', '-s', s], { encoding: 'utf8', shell: process.platform === 'win32' }); if (r.status !== 0) { writeFileSync(file, before); stop(`${r.stdout ?? ''}${r.stderr ?? ''}\nnpm run ${s} failed. The post is back to being a draft.`); } }
const live = readPosts().filter((p) => !p.draft), i = live.findIndex((p) => p.slug === slug);
console.log(`Ready: "${live[i].title}" is stop ${i + 1}, ${stopAt(i)}.\nLink card: dist/cards/${slug}.png\n\nTo put it live:\n  git add ${BLOG}/${slug}\n  git commit -m "Publish ${slug}"\n  git push origin HEAD:main`);
