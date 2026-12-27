---
title: "How to know your profit after trading the same Pokémon card three times"
description: "In TCG Elevate, a card’s cost moves to the cards you got for it, so profit is right several trades later."
date: 2026-12-27
tags: [tcg elevate, laravel, pokémon]
draft: true
card:
  type: title
---

You trade a PSA 10 for five cards. Then you trade two of those for something else. What did you make?

Most vendors can't answer that, because the purchase price is written down next to a card they no longer have. I built [TCG Elevate](https://tcgelevate.com) for vendors at card shows, and this is one of the problems it is built around.

## The cost follows the cards

When you trade a card, its cost moves to the cards you received, and each one carries a share of it. Trade two of those away and their share moves again. The profit on every trade in the chain uses the cost carried from the one before.

## Wiggle room

Because the app knows what a card cost you, it can show how far you can drop the price before you lose money. That's the number you want while a customer is standing in front of you.

## It has to work at the booth

You build a trade on your phone, with market prices on both sides. Prices are TCGplayer market prices, refreshed every day.

It supports Pokémon and One Piece now. The waitlist is open at [tcgelevate.com](https://tcgelevate.com).
