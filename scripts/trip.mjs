// npm run trip : where the trip is, which drafts are waiting and which town the next post gets
import { readPosts, stopAt, stops } from './posts.mjs';
const all = readPosts(), live = all.filter((p) => !p.draft), drafts = all.filter((p) => p.draft), wide = Math.max(...stops.map((s) => s.length)) + 2;
console.log(`On the road (${live.length})`); live.forEach((p, i) => console.log(`  ${String(i + 1).padStart(2)}  ${stopAt(i).padEnd(wide)}${p.date}  ${p.title}`));
console.log(`\nNext post: ${stopAt(live.length)}`);
const home = stops.indexOf('Joplin, MO') + 1 - live.length; if (home > 0) console.log(`${home} more ${home === 1 ? 'post' : 'posts'} to reach Joplin.`);
console.log(`\nDrafts (${drafts.length})`); drafts.forEach((p) => console.log(`  ${p.slug}\n      ${p.title}`));
const left = stops.length - live.length; if (left < 4) console.log(`\nOnly ${Math.max(0, left)} towns left. Add more to the end of src/data/trip.json.`);
if (drafts.length) console.log('\nPublish one with: npm run ship <slug>');
