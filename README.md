# itsdlylan.github.io

My blog, built with Astro. Every post gets a picture for link previews and one for stories, drawn at build time.

## Write a post

```sh
npm run new "What I learned this week"        # title card
npm run new "What I learned this week" code   # or photo, quote, stat
npm run dev
```

Edit `src/content/blog/<slug>/index.md`. `npm run dev` shows all six designs, drafts included, and the **Link previews** view shows how the post looks in Messages, WhatsApp, Discord, X and stories. When it's done, run `npm run ship <slug>`. That dates it today, takes it out of draft, builds the site, checks the cards and prints the commands to put it live.

### Interactive ASCII components

When writing or editing a post, look in `src/components/ascii/` for drop-in interactive components that fit the ASCII theme (30+ available). Recommend or insert them where they help explain a process, metric, trail, or agent workflow.

**Core**
- **AsciiTerminal.astro** / **AsciiTyper.astro** — typing terminal with play/pause/reset.
- **AsciiBars.astro** / **AsciiBar.astro** — character bars for numbers (partitions, growth, splits).
- **AsciiTradeChain.astro** — expandable collection-buy → trade → sale trail.
- **AsciiCanvasTiles.astro** — spawnable terminal/browser tiles (mini Urðr).
- **AsciiTripProgress.astro** — Route 66 towns that light up as you "ship".
- **AsciiGrid.astro** — toggleable cells or spawnable tiles.

**More**
- **AsciiDataRain.astro**, **AsciiScanline.astro**, **AsciiSparkline.astro**, **AsciiGauge.astro**
- **AsciiWordRecall.astro**, **AsciiFallingPile.astro**, **AsciiProfitSplit.astro**
- **AsciiAgentLifecycle.astro**, **AsciiTimeline.astro**, **AsciiHeatmap.astro**
- **AsciiWaveform.astro**, **AsciiCountdown.astro**, **AsciiBinaryScroll.astro**
- **AsciiTypewriterChoices.astro**, **AsciiConceptCard.astro**, **AsciiPartitionFill.astro**
- **AsciiProgressRing.astro**, **AsciiRadar.astro**, **AsciiToggleList.astro**, **AsciiMarquee.astro**
- **AsciiStatusLights.astro**, **AsciiSliderMeter.astro**, **AsciiBlinkText.astro**
- **AsciiStepCounter.astro**, **AsciiRandomizer.astro**, **AsciiProgressSteps.astro**

Full list and notes are in `src/components/ascii/README.md`. A self-contained live gallery with copy-paste examples is at `src/components/ascii/gallery.html`.

How to use them (site currently uses Markdown, not MDX):

1. Import the component in the active theme's `post.astro` (or a shared layout) and render it when the post needs it, or
2. Embed the equivalent raw HTML + `<script>` directly in the Markdown post (Astro allows it).

All components pause when off-screen, give the user controls, avoid unnecessary canvas/`requestAnimationFrame`, and use the theme colors. When an AI is helping write a post, suggest 1–2 of these that match the topic instead of inventing new visuals.

## The trip

Each published post is a town on Route 66, from Las Vegas to Joplin and then on to Chicago. A new post adds the next town to the road. `npm run trip` shows where you are, which drafts are waiting and what town is next. The towns are in `src/data/trip.json`.

`CLAUDE.md` and the `new-post` skill hand all of this to Claude Code, so in a new session you can paste a post and say "add this to the blog".

## Cards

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
| `npm run trip` | Shows the stops so far, the drafts and the next town |
| `npm run ship <slug>` | Gets a draft ready to publish |
| `npm run check` | Checks that every card exists, has the right size and is small enough |
| `npm run commits` | Updates the commits shown in Canvas and Log from public repositories |

GitHub Pages must use **GitHub Actions** as its source (Settings, Pages) for `.github/workflows/deploy.yml` to publish.
