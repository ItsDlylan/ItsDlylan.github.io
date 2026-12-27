---
title: "I'm learning the exact words for what I ask AI to build"
description: "Vocab teaches me a few precise words a day, then checks whether they show up in my real prompts."
date: 2026-12-23
tags: [rust, laravel, open source]
draft: true
card:
  type: photo
---

"Make the edges look worn" and "add edge wear" can get you to the same place, but only one of them is short. [Vocab](https://github.com/ItsDlylan/Vocab) is what I built to teach myself the short ones, a few a day, so I can tell an agent exactly what I want.

## How studying works

New words arrive in an inbox and I approve the ones I want. I learn three at a time. A card shows a problem, and I type the word I would ask for. It's never multiple choice, because I won't get multiple choice when I'm writing a prompt.

A word I recall waits longer before it returns: 1, 3, 7, 14, 30, 60, then 120 days.

## Points only count for real use

| For | Points |
| --- | --- |
| Using a word in a Claude Code prompt when Vocab hadn't shown it in the day before | 50 |
| Recalling a due word without a hint | 10 |

Practice prompts earn nothing, because they don't show that I remembered the word.

## Does the word change anything?

You can test it. Claude Haiku answers the vague request, the same one with the word added, and the same one with the meaning written out, three times each. Claude Sonnet counts the replies that do it without knowing which version each came from.

Often the word and the plain description do equally well. The word is the shorter way to say it.

The web app was PHP first. I rewrote it in Laravel Rust, and it keeps everything in one SQLite file.
