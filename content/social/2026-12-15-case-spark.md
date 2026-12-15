---
title: Spark Case Study — Turning Campus Fest Duct Tape Into a Production Event Engine
date: 2026-12-15
slug: case-spark
articleUrl: https://ganeshtappiti.ganeshtappitii.workers.dev/en/work/spark
---

## LinkedIn

Most college fests in India still run on four disconnected tools: a Google Form, WhatsApp UPI screenshots, an entrance spreadsheet, and a late-night Canva sprint for certificates.

Over the past few months, and especially across a heavy December sprint, we turned Spark (spark.clstr.in) from a simple QR ticketing MVP into a full campus event engine. I just updated the Spark case study with everything that changed under the hood:

1. Gate check-in built for dead auditorium Wi-Fi
Volunteers scan on their own Android phones, not dedicated kiosks. `checkin.ts` now handles static HMAC passes, rotating dynamic QR tokens, multi-gate station rules, and local offline queue replay that flags invalid scans for manual review instead of retrying forever.

2. White-paper collectible passes + Realtime quota guards
Dark ticket UI washes out under 10 a.m. sunlight. We rebuilt passes on bright pastel paper using a 32-bit FNV-1a hash across 12 palettes and 10 SVG patterns (120 distinct styles, zero extra DB columns), hid PNG downloads when rotating QR is enabled, and cut off background tab WebSockets after 2 minutes so 500 morning arrivals don't exhaust a 200-socket Realtime cap.

3. Attendee-first onboarding & Personal/Club workspaces
Students sign up as attendees first, upgrade to host in one step, and toggle cleanly between a Personal Workspace and a verified Club Workspace—with single-club ownership enforced at the database layer.

4. Four-layer security & 102 automated test files
Write-only SQL triggers blocking unsafe URLs and SSRF push targets, 13 locked-down Supabase Edge Functions, route-split CSP headers for `/widget/*` club embeds, formula-safe CSV exports across 5 exporters, and 92 Node test files + 10 Playwright E2E specs keeping the rules honest.

Full Spark case study (problem, real constraints, architecture, and verified proof):
https://ganeshtappiti.ganeshtappitii.workers.dev/en/work/spark
