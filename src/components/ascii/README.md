# ASCII Interactive Components

Drop-in Astro components for interactive ASCII-themed visuals in blog posts.

## Components

- **AsciiTerminal.astro** / **AsciiTyper.astro** — Typing terminal with play/pause/reset. Pass `lines` and optional `title`/`speed`.
- **AsciiBars.astro** / **AsciiBar.astro** — Character bars (partitions, metrics). Configurable labels, max, style (`block`/`shade`/`dot`).
- **AsciiTradeChain.astro** — Expandable card trail (collection buy → trade → sale).
- **AsciiCanvasTiles.astro** — Spawn Terminal/Browser tiles (mini AgentCanvas).
- **AsciiTripProgress.astro** — Route 66 towns that light up as you "ship".
- **AsciiGrid.astro** — Toggleable cells or spawnable tiles. `mode="toggle"` or `mode="spawn"`.

## Usage

Because the site currently uses Markdown (not MDX), the cleanest paths are:

1. Import the component in a theme's `post.astro` (or a shared layout) and render it conditionally, or
2. Embed the equivalent raw HTML + `<script>` directly inside a Markdown post (Astro allows it).

All components:
- Pause work when scrolled off-screen (Intersection Observer)
- Prefer CSS animations / controlled intervals over `requestAnimationFrame`
- Give the user explicit controls
- Use stable sizing to avoid layout shift
- Match the ASCII theme colors (`#050505`, `#f1efe8`, `#ffb800`, `#a19e94`)

Inspired by Sam Rose's tips for high-quality interactive posts.
