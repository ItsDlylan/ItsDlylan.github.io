# Dylan Wicke's blog

Astro site, deployed to https://itsdlylan.github.io by `.github/workflows/deploy.yml` on every push to `main`.

Start with `npm run trip`. It shows what is live, which drafts are waiting and where the next post goes.

## The trip

The home page is a motorcycle ride along Route 66. The first post is in Las Vegas, where Dylan came from, and each published post is one town closer to Joplin, where Dylan lives now. After Joplin it carries on to Chicago.

- Towns are in `src/data/trip.json`, in riding order. A post's town comes from its place in date order, so publishing adds a stop and lengthens the road. There is nothing to edit in the scene.
- Never give a new post a date older than the newest live one. Every later post would move to a different town. `npm run ship` sets today's date.
- Add towns only to the end of the list, for the same reason.

## Adding a post

Use the `new-post` skill in `.claude/skills/new-post`.

## Where things are

- `src/themes/ascii/`: the live design. `ride.ts` is the 3D road and the conversion to characters, `dash.ts` is the R6 dash.
- `src/data/site.ts`: name, intro, links, projects, the Hire me section and which theme is live.
- `src/lib/cards.ts`: link preview and story images.

## Before pushing

Run `npm run build` and `npm run check`. A push to `main` is public straight away, so ask Dylan first. The repo is public too, drafts included.
