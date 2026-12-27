---
title: "What broke when I let coding agents plan their own work"
description: "Seven bugs from Wickeban, my first agent orchestrator, with the cause and the fix for each."
date: 2026-03-22
tags: [ai agents, claude code, rust]
draft: true
card:
  type: stat
  number: 7
  label: "bugs from letting coding agents plan their own work, and how I fixed them"
---

Before Urðr I built Wickeban, a fork of Vibe Kanban where agents wrote plans, split them into tasks and worked through the list on their own. I don't use it anymore, but it taught me a lot about what goes wrong when you let agents run without you. I went back through the commit history, and these are the seven bugs worth passing on.

## 1. The planner edited files

I asked for a plan and gave the agent every tool, so of course it tried to write code. I got a pile of permission requests where the plan should have been.

**Fix:** run planning with `--permission-mode=plan`, so it can only read.

## 2. An agent asked a question and nobody was there

In an unattended run, `AskUserQuestion` waits for a person who isn't coming.

**Fix:** deny it immediately. The agent gets the refusal and keeps planning.

## 3. Failed specs were marked ready

The function that wrote specs returned nothing, so the caller moved every task to Ready, including the ones that failed. Agents then started work with no spec.

**Fix:** return whether it worked, and send failures to a person.

## 4. A symlink is not isolation

I pointed planning workspaces at the main repo with symlinks to save time, which meant an agent that went off plan could have changed the real code.

**Fix:** a real git worktree and branch for every run, cleaned up afterwards.

## 5. A long plan arrived in pieces

I scanned each chunk of output for the line that says the plan is finished. A big plan makes that line long enough to be split across two chunks, so I missed it.

**Fix:** join the chunks first, then split on newlines.

## 6. A restart left tasks stuck

If the server restarted while a plan was being processed, the task stayed on "generating" forever.

**Fix:** look for those tasks at startup and run the remaining steps again. Each step skips itself if it's already done.

## 7. Listing tasks filled the context

The tool that listed tasks returned every full description. So an agent that only wanted a title had to read all of them.

**Fix:** the list returns the id, title, status and dates. A second tool returns one task in full.
