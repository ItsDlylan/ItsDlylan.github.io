---
title: "Our price job adds 147,000 rows a day, and then it started crawling"
description: "Three attempts at fixing slow Postgres inserts, tested in a single day by agents in their own sandboxes. Weekly partitions won."
date: 2026-12-24 # placeholder that keeps your order, set it to the day you publish
tags: [postgres, tcg elevate, ai agents]
draft: true
card:
  type: stat
  number: "147,000"
  label: "new rows a day, and the inserts started crawling"
---

Our daily price scraping job inserts about 147,000 rows. It worked fine for months while we were starting to build up market data. Then we started peeking into the tens of millions of rows, and the inserts started crawling.

I went through three attempts to fix it, each one building on the last.

## First: COPY FROM STDIN

Postgres has `COPY FROM STDIN` for bulk loading, so I started there. It was faster by 1 minute, but it was still getting hammered by index maintenance across 10M+ rows.

## Then: a staging table and a swap

Load into a staging table, drop the indexes, bulk load, rebuild, then swap. This worked, but the failure modes were ugly, and I didn't want to maintain that for only a minute of time saved.

## What actually solved it: weekly partitions

Range partitioning by week, based on the recorded date. Each partition holds around 1 million rows with small local indexes, with room to grow as more TCG sets come out and I support more TCGs.

Daily inserts now only touch the current week's partition. Reads are faster too, because Postgres prunes the partitions it doesn't need automatically.

## How it took a day instead of a week

I've been following Andrej Karpathy's [AutoResearch](https://github.com/karpathy/autoresearch) project for a bit now. The idea is that you give an AI agent an isolated environment, a maximum time per experiment and a clear metric, then let it iterate.

I had already built git worktree tooling that spins up isolated environments with their own databases. So when this problem started showing its true colors, I just pointed Claude Code at each approach inside of its own sandbox, with real benchmarks against production scale data. Try, measure, discard the bad experiments, try again.

Three approaches were identified and tested in a single day. AI didn't write the perfect code on the first try. The feedback loop was tight enough to fail fast and move on. Then we tried each approach on the daily scraper to see which one measured up.

You can build anything that comes to mind right now, so find ways to adapt your workflow to experiment. You might just surprise yourself.
