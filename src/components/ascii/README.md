# ASCII Interactive Components

Drop-in Astro components for interactive ASCII-themed visuals in blog posts.

## Core set

- **AsciiTerminal.astro** / **AsciiTyper.astro** — Typing terminal with play/pause/reset.
- **AsciiBars.astro** / **AsciiBar.astro** — Character bars (partitions, metrics).
- **AsciiTradeChain.astro** — Expandable card trail.
- **AsciiCanvasTiles.astro** — Spawn Terminal/Browser tiles.
- **AsciiTripProgress.astro** — Route 66 towns lighting up.
- **AsciiGrid.astro** — Toggleable or spawnable grid.

## Expanded set

- **AsciiDataRain.astro** — Falling character rain.
- **AsciiScanline.astro** — CRT scanline + glitch button.
- **AsciiSparkline.astro** — Mini sparkline from numbers.
- **AsciiGauge.astro** — Simple percentage gauge.
- **AsciiWordRecall.astro** — Type-the-word quiz (vocab).
- **AsciiFallingPile.astro** — Characters pile up on click.
- **AsciiProfitSplit.astro** — Buy → sell profit visualization.
- **AsciiAgentLifecycle.astro** — Spawn → isolate → merge steps.
- **AsciiTimeline.astro** — Event timeline.
- **AsciiHeatmap.astro** — Character heatmap.
- **AsciiWaveform.astro** — Animated waveform bars.
- **AsciiCountdown.astro** — Incrementing progress to a target.
- **AsciiBinaryScroll.astro** — Scrolling binary stream.
- **AsciiTypewriterChoices.astro** — Types text then shows choices.
- **AsciiConceptCard.astro** — Click-to-flip concept card.
- **AsciiPartitionFill.astro** — Slider that fills a partition bar.
- **AsciiProgressRing.astro** — Character progress ring.
- **AsciiRadar.astro** — Shifting radar-style bars.
- **AsciiToggleList.astro** — Clickable checklist.
- **AsciiMarquee.astro** — Scrolling text marquee.
- **AsciiStatusLights.astro** — Cycling status indicators.
- **AsciiSliderMeter.astro** — Labeled meter with slider.
- **AsciiBlinkText.astro** — Blinking accent text.
- **AsciiStepCounter.astro** — Advancing step list.
- **AsciiRandomizer.astro** — Click to randomize a pattern.
- **AsciiProgressSteps.astro** — Horizontal progress steps.

## Domain-specific (high probability)

- **AsciiInventoryGrid.astro** — Clickable TCG inventory / stock grid.
- **AsciiShowSchedule.astro** — Show / booth schedule you can mark done.
- **AsciiProfitWaterfall.astro** — Multi-step buy → fees → sell → net waterfall.
- **AsciiWorktreeIsolation.astro** — Spawn isolated worktrees / sandboxes.
- **AsciiAgentMessageFlow.astro** — Agent-to-agent message flow.
- **AsciiVideoTimeline.astro** — Clip stack / timeline (Takt-style).
- **AsciiPartitionTimeline.astro** — Weekly partitions filling over time.
- **AsciiTerminalTabs.astro** — Multi-pane terminal tabs.
- **AsciiContentPipeline.astro** — draft → card → ship → posted pipeline.
- **AsciiGoalProgress.astro** — Progress toward a numeric goal (followers, capital, etc.).

## Gallery

See `gallery.html` in this folder for a self-contained page with live examples of many components and variations. Open it in a browser or copy the HTML blocks into a Markdown post.

## Usage

Because the site currently uses Markdown (not MDX):

1. Import the component in a theme's `post.astro` (or a shared layout) and render it conditionally, or
2. Embed the equivalent raw HTML + `<script>` directly inside a Markdown post (Astro allows it).

All components:
- Pause work when scrolled off-screen (Intersection Observer) where relevant
- Prefer CSS animations / controlled intervals over `requestAnimationFrame`
- Give the user explicit controls
- Use stable sizing to avoid layout shift
- Match the ASCII theme colors (`#050505`, `#f1efe8`, `#ffb800`, `#a19e94`)

When an AI is helping write a post, recommend 1–2 components from this list that match the topic.
