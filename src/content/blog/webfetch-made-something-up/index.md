---
title: "WebFetch added something that wasn't in the paper"
description: "Claude Code's parent agent only sees a summary of the page, so it can't tell when the summary is wrong. I made a tool that checks."
date: 2026-12-26 # placeholder that keeps your order, set it to the day you publish
tags: [claude code, ai agents]
draft: true
card:
  type: quote
  text: "The result that is not correct still looks correct to the parent agent."
---

I've done many hundreds of fetches with the WebFetch tool in Claude Code, and I noticed one where the tool added content that wasn't in the original paper. Did it affect the total quality of the multi-agent research? No, but it's still noteworthy.

## What WebFetch does with a page

1. The tool gets the web page.
2. It changes the page to markdown.
3. A "small fast model" reads the markdown and answers your prompt.
4. Only that answer goes back to the parent agent.

So your parent agent never reads the web page. It only gets an answer about the web page.

Thariq Shihipar said they are working on removing "Haiku from WebFetch now that automode is default." On what replaces it: "still WIP I think trying no summarized responses." I'm glad Anthropic is working on this change.

## One in hundreds is still a problem

One error in hundreds is small, but the count isn't what bothers me. There is no warning when it fails. The result that is not correct still looks correct to the parent agent, and it has no way to find the error.

You can't solve that with more attention. You have to solve it with a procedure.

## So I made a different tool

It uses a team of Sonnet 5 agents. One agent reads the page and makes an extract. A second agent compares that extract against the actual page, not against the first agent's judgement.

By the time the parent agent gets the data, it has been checked against the source instead of trusted on arrival. This uses more tokens, but the cost is worth it when the answer guides a real decision.

## If you're using WebFetch today

- **Write the extraction prompt carefully.** "Summarize this page" and "Give the exact text of section X" are different instructions, and they give the parent agent different quality of data.
- **Verify at the boundary.** After a summary goes into the parent agent, you can't see a difference between the summary and the source.
