---
title: "See which Claude Code tab needs you from its title"
description: "A script that puts the project, branch, ticket and status of each Claude Code session in its terminal tab."
date: 2026-01-19
tags: [claude code, shell, open source]
draft: true
card:
  type: code
  title: "~/.claude/tab-titles.conf"
  text: |
    # what the tab says
    TITLE_FORMAT="$TICKET #$BRANCH $STATUS"

    # take the ticket from the branch name
    TICKET_SOURCE="branch"
    TICKET_PATTERN="[A-Z]+-[0-9]+"
  highlight: "TICKET_PATTERN"
---

Once you have several Claude Code sessions open, every terminal tab looks the same. I couldn't tell which one was still working and which one was just sitting there waiting on me.

[claude-tab-titles](https://github.com/ItsDlylan/claude-tab-titles) puts the answer right in the tab: the project, the branch, the ticket and one of five statuses.

| Status | What it means |
| --- | --- |
| ready | Waiting for your first prompt |
| working | Processing your request |
| done | Finished responding |
| waiting | Idle for 60 seconds or more |
| permission | Needs your approval to continue |

## Set it up

```bash
git clone https://github.com/ItsDlylan/claude-tab-titles.git
cd claude-tab-titles
./install.sh
```

The installer adds a `claude()` wrapper to your shell and hooks to `~/.claude/settings.json`. It works in Ghostty, iTerm2, Terminal.app, Kitty and Alacritty.

## Get the ticket from your branch

If your branches look like `feature/ENG-123-add-login`, this shows `ENG-123` in the tab:

```bash
TITLE_FORMAT="$TICKET #$BRANCH $STATUS"
TICKET_SOURCE="branch"
TICKET_PATTERN="[A-Z]+-[0-9]+"
```
