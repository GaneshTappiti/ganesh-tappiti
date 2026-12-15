---
title: Designing Collectible Fest Passes for Sunlight and Realtime Caps
date: 2026-12-15
slug: collectible-fest-passes-sunlight-and-realtime-limits
articleUrl: https://ganeshtappiti.ganeshtappitii.workers.dev/en/journal/collectible-fest-passes-sunlight-and-realtime-limits
---

## LinkedIn

Dark UI ticket cards look great indoors at midnight. Hold them under 10 a.m. sun at a college fest gate and the QR code vanishes.

On December 12, I shipped a pass redesign on Spark (spark.clstr.in) around three real constraints: outdoor scan speed, collectible shareability, and a 200-socket Supabase Realtime limit.

1. White-paper pass cards with deterministic styles
We switched CollectiblePassCard.tsx to a two-zone white-paper card: dark #111111 text over light pastel paper on top, and a contrasting lower identity band across a dashed tear line.
Instead of storing custom theme columns in Postgres, hashTicketCode() hashes each ticket code with 32-bit FNV-1a across 12 palettes and 10 SVG patterns. Every pass looks distinct, renders identically across web, PNG export, and confirmation emails, and flips to amber or red immediately if a ticket is pending or revoked.

2. Hiding PNG download when QR codes rotate
When an organizer enables rotating dynamic QR passes, Save Pass PNG disappears from the card. Letting an attendee download a static screenshot of a rotating QR code only causes arguments at the auditorium gate.

3. A 2-minute cutoff on background Realtime tabs
Five hundred students opening their passes at 9:00 a.m. and leaving browser tabs open in their pockets will exhaust a 200-connection WebSocket pool fast. useTicketRealtime now skips cancelled/concluded passes (>24h past ends_at) and drops the channel after 120 seconds in a hidden tab, reconnecting as soon as the attendee returns.

Campus software needs to feel good when someone posts their pass on Instagram and hold together when 400 people queue at the door.

Full engineering and design breakdown:
https://ganeshtappiti.ganeshtappitii.workers.dev/en/journal/collectible-fest-passes-sunlight-and-realtime-limits

## X Thread

1/3
Dark ticket UI looks sharp indoors and washes out in 10 a.m. sun at a college fest gate. Redesigned Spark's digital pass into a two-zone white-paper card with deterministic styles and tighter Realtime limits.

2/3
Three calls inside the redesign:
- 32-bit FNV-1a hash across 12 palettes x 10 patterns (zero extra DB columns)
- Hide Save Pass PNG when dynamic QR rotation is active
- Drop Realtime WebSockets after 120s in hidden tabs

3/3
Every rule is backed by tests in ticket-lifecycle-realtime.test.mjs and ticket-template-redesign.test.mjs.

Full breakdown:
https://ganeshtappiti.ganeshtappitii.workers.dev/en/journal/collectible-fest-passes-sunlight-and-realtime-limits
