---
title: "I built a mute button for talking to my AI in meetings"
description: "WhisprMute mutes my mic in Discord and Google Meet while I dictate, then unmutes me when I stop."
date: 2026-01-18
tags: [swift, macos, open source]
draft: true
card:
  type: title
---

I dictate everything with Wispr Flow: code, messages, notes. I'm also in meetings, so every time I started dictating, my teammates got to listen to me talk to my AI assistant. I had to remember to mute first, then remember to unmute after.

So I built [WhisprMute](https://github.com/ItsDlylan/WhisprMute), a macOS menu bar app that just does it for me.

## How it knows I'm dictating

It watches the macOS system log. If you run `log stream` on the `com.apple.coremedia` subsystem, you can see when Wispr Flow starts and stops recording, so I never have to poll for it.

## How it mutes without stealing focus

This was the tricky part. Dictation goes into whatever app is in front, so I can't bring another window forward just to hit mute.

- **Discord** has a local RPC socket, and WhisprMute sets the mute state through it.
- **Google Meet** runs in Chrome, so WhisprMute finds the Meet tab over the Chrome DevTools Protocol and clicks the button there.

Chrome 136 and later blocks remote debugging on your default profile. WhisprMute works around that with a separate debug profile cloned from yours.

## The part that's easy to miss

If I was already muted before I started dictating, it leaves me muted. It only unmutes the apps it muted itself.

Zoom is in development, and Slack, Teams and Webex are planned.
