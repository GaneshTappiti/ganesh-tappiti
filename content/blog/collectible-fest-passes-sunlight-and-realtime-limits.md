---
title: Designing Collectible Fest Passes for Sunlight and Realtime Caps
slug: collectible-fest-passes-sunlight-and-realtime-limits
category: Design
date: 2026-12-15
readTime: 4 min read
image: /assets/img/cms/projets/spark.webp
imageAlt: Spark fest ticketing platform interface on a laptop screen
liveUrl: https://spark.clstr.in
liveLabel: Visit spark.clstr.in
excerpt: Dark ticket cards wash out in outdoor queues, and open tabs burn WebSocket quotas. Here is how I redesigned Spark's pass around deterministic white-paper styles, PNG export guards, and 2-minute Realtime disconnects.
---

Dark UI looks clean in a late-night Figma review. Hold that same phone screen under 10 a.m. sunlight outside a college auditorium while a volunteer tries to scan your QR code on a scratched Android lens, and the aesthetic falls apart fast.

On December 12, I shipped a full pass redesign on [Spark](https://spark.clstr.in) inside `CollectiblePassCard.tsx`. The goal was straightforward: give every student a pass they actually want to save, make it readable outdoors, and stop 400 open browser tabs from knocking over our Realtime quota during a single fest morning.

## Why white paper beats dark gradients at the gate

We moved Spark's digital ticket to a two-zone white-paper layout inspired by physical event badges.

The upper zone sits on a bright pastel-paper surface (`#fffdf3`, `#fff6fe`, `#f9fff8`) with `#111111` ink and a framed QR block. Across a dashed tear line, a contrasting identity band holds the pass holder's name, date, venue, and short ticket code.

There is zero mystery about why this works better on campus. Dark backgrounds reflect sky glare off glass screens and force students to crank brightness to 100% while waiting in line. High-contrast paper surfaces stay legible at normal brightness and print cleanly onto PDF without wasting half a cartridge of ink.

## 120 pass combinations with zero extra database columns

Students love sharing event passes on Instagram Stories when the card feels personal instead of generic. Adding a theme picker inside the registration flow, though, would slow down checkout and clutter the schema.

In `src/components/tickets/pass-palette.ts`, `hashTicketCode()` runs a 32-bit FNV-1a hash over each attendee's ticket code. That single integer picks one of 12 curated colorways (`sky-paper`, `lavender-paper`, `rose-paper`, `acid-mint`, `periwinkle-cloud`, and seven others) and one of 10 SVG backdrop patterns (`dots`, `grid`, `stripes`, `waves`, `tiles`, `halo`, `mesh`, `cross`, `doodles`, `clean`).

Because the mapping is deterministic:

- The exact same card renders on the web pass page, inside `exportPassAsPng()`, and in confirmation emails from `send-ticket-email/index.ts`.
- Pending or invalid passes ignore the randomized theme and switch immediately to amber (`pending`) or red (`revoked`) status palettes, so gate volunteers catch an unapproved ticket in half a second.

`TiltPassCard.tsx` wraps the card in spring-physics 3D tilt substepped at `1 / 240`s, flattening automatically for `print` media and disabling motion when `prefers-reduced-motion: reduce` is set.

## Hiding the download button when QR codes rotate

Spark supports both static HMAC QR passes and rotating dynamic QR codes (`isDynamicQREnabled`).

If you let an attendee tap `Save Pass PNG` on a rotating QR event, they walk up to the auditorium gate at 9:30 a.m. holding an expired screenshot from the night before. Arguments start at the front of the queue.

`CollectiblePassCard.tsx` checks `isDynamicQREnabled` directly and removes the `Save Pass PNG` button whenever dynamic QR rotation is active, leaving only print/live pass access. Small UI rule. Huge reduction in gate-day confusion.

## Protecting the 200-socket Realtime cap

Live passes subscribe to Supabase Realtime on three tables (`registrations`, `check_in_logs`, and `certificates_generated`) so the card updates the moment a volunteer scans you in and surfaces your certificate right after the fest.

Naive subscriptions have an ugly math problem. Five hundred students open their tickets at 9:00 a.m., get scanned in, lock their phones, and leave the tab running in their pocket all afternoon. On a 200-socket Realtime limit, late arrivals stop receiving live updates.

`useTicketRealtime` (`src/hooks/use-ticket-realtime.ts`) and `shouldSubscribeTicketRealtime()` (`src/lib/ticket-lifecycle.ts`) fix that leak with two hard stops:

1. **Skip dead states:** Passes marked `rejected` or `cancelled`, or events more than 24 hours past `ends_at` (`TICKET_REALTIME_GRACE_HOURS`), never open a WebSocket at all.
2. **Two-minute background cutoff:** When `document.visibilityState` turns `hidden`, a `120000` ms timer removes the Supabase channel. Returning to the tab or focusing the window (`reconnectIfDormant`) reopens the socket and invalidates the `ticket` and `certificate` React Query caches immediately.

Every rule is covered in `tests/ticket-lifecycle-realtime.test.mjs` and `tests/ticket-template-redesign.test.mjs`.

Good event software respects two realities at the same time: people care how their pass looks when they screenshot it for their friends, and infrastructure limits care what happens when 400 people forget to close a browser tab.
