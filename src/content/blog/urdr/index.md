---
title: "Urðr runs a fleet of coding agents on one canvas"
description: "A macOS app where each agent gets its own worktree, database and dev URL, so they can share a repo without colliding."
date: 2026-05-31
tags: [urdr, ai agents]
draft: true
card:
  type: title
---

[Urðr](https://urdr.ai) is the desktop app I'm building for running many coding agents at the same time. The name is Old Norse for fate, and it rhymes with "word". It started out as AgentCanvas, and it's the first product I'm bringing to market.

## Every agent is a tile

Terminals, live browsers, diffs, notes and tasks sit on a single canvas. Each tile shows its agent, environment, branch and database, so I don't have to keep track of which terminal is on which branch in my head.

## Agents can't step on each other

Each agent gets its own git worktree, its own seeded database and its own dev URL. Two agents can work on the same repo, open a browser each, and see only their own change.

## "Done" gets checked in a browser

An agent will happily tell you it's done when the page doesn't even render. So the agents drive the browser tiles, click through the change and take a screenshot before they ask for me.

## Task status comes from the work

A task moves through these steps based on the work attached to it, and nobody updates it by hand:

`raw → researched → planned → executing → review → done`

I'm still the one who closes it.

It runs on your Mac with any CLI agent and any model. You can request early access at [urdr.ai](https://urdr.ai).
