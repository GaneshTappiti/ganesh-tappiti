---
title: Spark
slug: spark
kicker: Event engine
discipline: Product · Design · Full-Stack
place: Visakhapatnam
timeline: 2026 — present
role: Product Designer & Full-Stack Engineer
stack: React 19, TanStack Start, Tailwind v4, Supabase Postgres & Edge Functions, HMAC/Dynamic QR, UPI
liveUrl: https://spark.clstr.in
liveLabel: Visit spark.clstr.in
image: /assets/img/cms/projets/spark.webp
imageAlt: Spark fest ticketing platform interface on laptop
summary: Campus fest ticketing, multi-station offline gate check-in, and batch certificate engine built at spark.clstr.in to replace Google Forms, payment screenshots, and gate spreadsheets.
metrics:
  - Static HMAC & rotating dynamic QR passes across multi-station gates
  - Offline local scan queue & replay with conflict-review tracking
  - 120 deterministic white-paper pass styles with 2-minute Realtime tab cutoffs
  - 4-layer hardening across Postgres triggers, 13 Edge Functions, SSR CSP, and 5 CSV exporters
  - Personal & Club workspace switcher with single-club ownership & verification
  - 92 Node unit/integration tests and 10 Playwright E2E specs
---

## The problem

College clubs in India still run 500-to-2,000-student fests on a fragile duct-tape stack: a Google Form for registrations, WhatsApp screenshots for UPI verification, a shared spreadsheet at the entrance gate, and manual Canva edits for participation certificates weeks later.

When hundreds of students arrive at an auditorium gate at once, queues stall. Organizers lose track of who paid, who actually walked in, and which volunteer approved a duplicate screenshot.

## Real constraints

- **Dead signal at venue gates:** Auditorium basements and open campus grounds drop to one bar of mobile data right when 400+ students line up outside.
- **Volunteer phones, not dedicated kiosks:** Gate scanning has to run on student volunteers' own Android phones under harsh outdoor sunlight.
- **Realtime socket caps:** Five hundred attendees opening live ticket pages at 9:00 a.m. and leaving tabs open in their pockets will burn through a 200-socket Supabase Realtime limit before the keynote starts.
- **Untrusted inputs across club workflows:** Clubs upload external links, embed registration widgets on college sites, and export attendee CSVs. Every convenience feature opens an abuse path if left unchecked.
- **Clean separation between students, hosts, and clubs:** One person might buy tickets on Friday, host an independent workshop on Saturday, and run an official verified college club by Monday.

## What I designed and built

- **Event pages, UPI registration & embeddable widgets:** Built club-ready event pages on TanStack Start (React 19, Vite, Nitro SSR) with promo codes, waitlists, bundles, UPI reconciliation, and an embeddable `/widget/*` registration route.
- **Multi-station & offline-resilient gate check-in (`src/lib/checkin.ts`):** Added support for both static HMAC-signed passes and rotating dynamic QR codes (`dynamic-qr.ts`), gate-by-gate station validation, re-entry tracking, and a local offline scan queue (`spark_offline_checkins_`) that replays scans once connectivity returns and flags un-admittable conflicts (`needsReview`) instead of looping forever.
- **Sunlight-ready collectible passes & Realtime throttling (`pass-palette.ts`, `use-ticket-realtime.ts`):** Replaced dark ticket gradients with a two-zone white-paper pass layout. A 32-bit FNV-1a hash (`hashTicketCode()`) picks deterministically from 12 paper palettes and 10 SVG backdrop patterns (120 combinations with zero extra database columns), hides `Save Pass PNG` whenever dynamic QR rotation is active, skips Realtime on cancelled or concluded events, and disconnects WebSockets after 2 minutes in hidden browser tabs.
- **Attendee-default onboarding & Personal/Club workspaces (`src/lib/workspace.ts`):** Updated signup to default to attendee mode with a skippable academic identity modal (`academic-identity-modal.tsx`), added a direct host upgrade path (`host-event-modal.tsx`), enforced single-club ownership rules in Postgres, and shipped a Personal vs. Club workspace switcher alongside a club verification console (`AdminClubsTab.tsx`).
- **Background Web Worker certificate batches (`src/workers/certificate-batch.worker.ts`):** Tied Canvas-rendered PDF certificate generation and streamed ZIP packaging directly to verified check-in logs, paired with automated Resend email and WhatsApp delivery.
- **Four-layer security hardening:** Added write-only SQL URL/SSRF triggers on clubs, events, and push endpoints without breaking legacy rows, locked all 13 Supabase Edge Functions to `spark.clstr.in` / `*.clstr.in` CORS allowlists with Svix webhook verification, split `X-Frame-Options` and CSP rules so `/widget/*` embeds keep working while app pages block clickjacking, and routed all 5 CSV exporters through a shared `sanitizeCsvCell()` helper plus PostgREST `LIKE` escaping.

## Outcome

Spark is live in production at [spark.clstr.in](https://spark.clstr.in) as the event, ticketing, and campus acquisition engine of the Clstr ecosystem.

As of December 2026, the codebase backs every critical flow—attendee-to-host upgrades, single-club ownership, dynamic QR check-in, Realtime tab throttling, and four-layer security invariants—with **92 Node unit/integration test files** and **10 Playwright end-to-end specs**.
