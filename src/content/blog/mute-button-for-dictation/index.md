---
title: "I built a mute button for talking to my AI in meetings"
description: "WhisprMute mutes my mic in Discord and Google Meet while I dictate, then unmutes me when I stop."
date: 2026-01-18
tags: [swift, macos, open source]
draft: true
card:
  type: title
---

I dictate code, messages and notes with Wispr Flow. I'm also in meetings. Every time I started dictating, my teammates heard me talking to my AI assistant, and I had to remember to mute first and unmute after.

So I built [WhisprMute](https://github.com/ItsDlylan/WhisprMute), a macOS menu bar app that does it for me.

## How it knows I'm dictating

It watches the macOS system log. `log stream` on the `com.apple.coremedia` subsystem shows when Wispr Flow starts and stops recording, so there is no polling and no delay from it.

## How it mutes without stealing focus

Dictation goes into whatever app is in front, so the mute can't bring another window forward.

- **Discord** has a local RPC socket, and WhisprMute sets the mute state through it.
- **Google Meet** runs in Chrome, so WhisprMute finds the Meet tab over the Chrome DevTools Protocol and clicks the button there.

Chrome 136 and later blocks remote debugging on your default profile. WhisprMute works around that with a separate debug profile cloned from yours.

## The part that's easy to miss

If I was already muted before I started dictating, it leaves me muted. It only unmutes the apps it muted itself.

Zoom is in development. Slack, Teams and Webex are planned.
