---
title: Spark
slug: spark
kicker: Event engine
discipline: Product · Design · Full-Stack
place: Visakhapatnam
timeline: 2026 — present
role: Product Designer & Full-Stack Engineer
stack: React 19, TanStack Start, Tailwind v4, Supabase Postgres & Edge Functions, HMAC/Dynamic QR, Direct UPI
liveUrl: https://spark.clstr.in
liveLabel: Visit spark.clstr.in
image: /assets/img/cms/projets/spark.webp
imageAlt: Spark fest ticketing platform interface on laptop
summary: Zero-commission direct-UPI campus fest ticketing, multi-station offline gate check-in, and club operations workspace built at spark.clstr.in to replace Google Forms, payment screenshots, and gate spreadsheets.
metrics:
  - 0% ticket commission on direct UPI registrations (12-digit UTR reconciliation)
  - 7 event page templates with real-viewport mobile builder preview
  - Static HMAC & rotating dynamic QR passes across multi-station offline gates
  - 120 deterministic white-paper pass styles with 2-minute Realtime tab cutoffs
  - 4-layer hardening with per-request SSR CSP nonces across 13 Edge Functions & 5 CSV exporters
  - 107 Node unit/integration tests and 10 Playwright E2E specs
---

## The problem

College clubs in India still run 500-to-2,000-student fests on a fragile duct-tape stack: a Google Form for registrations, WhatsApp screenshots for UPI verification, a shared spreadsheet at the entrance gate, and manual Canva edits for participation certificates weeks later.

When hundreds of students arrive at an auditorium gate at once, queues stall. Organizers lose track of who paid, who actually walked in, and which volunteer approved a duplicate screenshot. Generic ticketing sites solve the queue, then charge steep per-ticket commissions that student club budgets cannot absorb.

## Real constraints

- **Zero-commission economics for clubs:** Student clubs expect funds to land directly in their own UPI account with 0% platform ticket fees, backed by clean 12-digit UTR verification rather than escrow lockups.
- **Dead signal at venue gates:** Auditorium basements and open campus grounds drop to one bar of mobile data right when 400+ students line up outside.
- **Volunteer phones in outdoor sunlight:** Gate scanning runs on student volunteers' own Android phones, and attendees screenshot or share passes unless rotating QR rules stay tight.
- **Realtime socket caps:** Five hundred attendees opening live ticket pages at 9:00 a.m. and leaving tabs open in their pockets will burn through a 200-socket Supabase Realtime limit before the keynote starts.
- **Multi-role college governance:** One user might buy tickets on Friday, host an independent workshop on Saturday, and manage or transfer ownership of a verified college club by Monday.

## What I designed and built

- **7 event templates & real-viewport mobile builder (`PreviewFrame.tsx`):** Shipped seven distinct page themes (`CampusClassic`, `Competition`, `Cultural`, `Hackathon`, `Luma`, `Minimal`, and `Workshop`) inside `events.create-enhanced.tsx`, paired with a live mobile-viewport preview frame, promo codes, bundles, waitlists, direct UPI checkout with 12-digit UTR matching, and an embeddable `/widget/*` registration route.
- **4-cluster Event Operations Desks (`EventWorkspaceDeskGrid.tsx`):** Organized organizer workflows into four operational clusters (Attendance & Gate Operations, Ticketing & Sales, Attendees & Perks, and Settings & Team) spanning registrations, check-in, box office, bundles, payments, promos, leads, waitlist, reminders, certificates, sponsorships, and team permissions.
- **Multi-station & offline-resilient gate check-in (`src/lib/checkin.ts`):** Added static HMAC passes and rotating dynamic QR validation (`dynamic-qr.ts`), gate-by-gate station rules, re-entry tracking, and a local offline scan queue (`spark_offline_checkins_`) that replays scans once connectivity returns and flags un-admittable conflicts (`needsReview`) instead of looping forever.
- **Sunlight-ready collectible passes & Realtime throttling (`pass-palette.ts`, `use-ticket-realtime.ts`):** Replaced dark ticket gradients with a two-zone white-paper pass card. A 32-bit FNV-1a hash (`hashTicketCode()`) picks deterministically from 12 paper palettes and 10 SVG patterns (120 combinations with zero extra database columns), hides `Save Pass PNG` whenever dynamic QR rotation is active, skips Realtime on cancelled or concluded events, and disconnects WebSockets after 2 minutes in hidden tabs.
- **Unified campus discovery, workspaces & club governance (`src/lib/workspace.ts`):** Defaulted signup to attendee mode with a skippable academic identity modal, added host onboarding and Personal vs. Club workspace switching, enforced single-club ownership and transfer flows in Postgres, and shipped institution request reviews inside the admin console (`AdminClubsTab.tsx`).
- **Four-layer security hardening & per-request CSP nonces (`src/server.ts`):** Added write-only SQL URL and SSRF triggers without breaking legacy rows, locked all 13 Supabase Edge Functions to `spark.clstr.in` / `*.clstr.in` CORS allowlists with Svix webhook verification, injected per-request cryptographic CSP nonces for SSR hydration while keeping `/widget/*` embeddable, and routed all 5 CSV exporters through `sanitizeCsvCell()` plus PostgREST `LIKE` escaping.
- **Search & AI discovery surface:** Shipped `public/llms.txt`, automated `sitemap.xml` generation, commercial solution pages (`/pricing`, `/alternatives/google-forms`, `/features/direct-upi-payments`, `/features/qr-ticketing-checkin`), and an organizer blog hub.

## Outcome

Spark is live in production at [spark.clstr.in](https://spark.clstr.in) as the 0% direct-UPI event, ticketing, and campus acquisition engine of the Clstr ecosystem.

By the end of December 2026, the codebase backed every core invariant (single-club ownership and transfer, Personal/Club workspace isolation, dynamic QR check-in, Realtime tab throttling, per-request CSP nonces, and security audit remediations) with **107 Node unit/integration test files** and **10 Playwright end-to-end specs**.
