# itsdlylan.github.io

My blog, built with Astro. Every post gets a picture for link previews and one for stories, drawn at build time.

## Write a post

```sh
npm run new "What I learned this week"        # title card
npm run new "What I learned this week" code   # or photo, quote, stat
npm run dev
```

Edit `src/content/blog/<slug>/index.md`. `npm run dev` shows all six designs, drafts included, and the **Link previews** view shows how the post looks in Messages, WhatsApp, Discord, X and stories. Delete the `draft: true` line and push to `main` to publish.

| Card | Shows | Fields |
| --- | --- | --- |
| `title` | The post title | none |
| `photo` | Your picture beside the title. Used by default if the folder has a `cover.jpg` or `cover.png` | none |
| `quote` | One line in large type | `text` |
| `stat` | One number | `number`, `label` |
| `code` | Up to five lines of code, one marked | `title`, `text`, `highlight` |

Chat apps remember a preview after the first paste, so check the card before you share the link.

## Change the design

Set `theme` in `src/data/site.ts` to `ascii`, `ride`, `canvas`, `beat`, `foil` or `log`. The cards change with it. Your name, intro, links and projects are in the same file.

## Commands

| Command | Does |
| --- | --- |
| `npm run build` | Builds the live site into `dist` |
| `npm run build:preview` | Builds all six designs into `dist-preview` |
| `npm run check` | Checks that every card exists, has the right size and is small enough |
| `npm run commits` | Updates the commits shown in Canvas and Log from public repositories |

GitHub Pages must use **GitHub Actions** as its source (Settings, Pages) for `.github/workflows/deploy.yml` to publish.
