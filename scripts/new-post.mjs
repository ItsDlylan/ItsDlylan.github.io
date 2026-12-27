// npm run new "Post title" [title|photo|quote|stat|code]
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const CARDS = {
  title: '', // The title alone is the card, so nothing to fill in.
  photo: 'card:\n  type: photo # put cover.jpg or cover.png in this folder\n',
  quote: 'card:\n  type: quote\n  text: "The one line you want people to read"\n',
  stat: 'card:\n  type: stat\n  number: "0"\n  label: "what the number counts"\n',
  code: 'card:\n  type: code\n  title: "file.ts"\n  text: |\n    // a few real lines, five at most\n    const example = true;\n  highlight: "example" # the line to mark\n',
};
const [title, card = 'title'] = process.argv.slice(2);
if (!title || !(card in CARDS)) { console.error(`Usage: npm run new "Post title" [${Object.keys(CARDS).join('|')}]`); process.exit(1); }
const slug = title.normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').replace(/ð/g, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 7).join('-');
if (!slug) { console.error('The title needs at least one letter or number.'); process.exit(1); }
const dir = `src/content/blog/${slug}`;
if (existsSync(dir)) { console.error(`${dir} already exists.`); process.exit(1); }
const now = new Date(), date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
mkdirSync(dir, { recursive: true });
writeFileSync(`${dir}/index.md`, `---\ntitle: ${JSON.stringify(title)}\ndescription: "One sentence. It shows under the title when the link is pasted."\ndate: ${date}\ntags: []\ndraft: true # delete this line to publish\n${CARDS[card]}---\n\nStart here.\n`);
console.log(`${dir}/index.md\nRun npm run dev to see the post and its link preview, then npm run ship ${slug} when it is done.`);
