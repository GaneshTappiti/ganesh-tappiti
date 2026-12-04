---
title: Spark
slug: spark
kicker: Event engine
discipline: Product · Full-Stack
place: Visakhapatnam
timeline: 2026 — present
role: Product Designer & Full-Stack Engineer
stack: React 19, TanStack Start, Tailwind v4, Supabase, HMAC QR Verification, UPI
liveUrl: https://spark.clstr.in
liveLabel: Visit spark.clstr.in
image: /assets/img/cms/projets/spark.webp
imageAlt: Spark fest ticketing platform interface on laptop
summary: Replacing Google Forms, payment screenshots, and gate spreadsheets with QR passes, offline check-in, and batch certificates for college fests.
metrics:
  - Cryptographic HMAC QR passes for physical gate scanners
  - Offline-resilient gate check-in for crowded campus venues
  - Built-in UPI checkout & registration approvals
  - Automated batch certificates tied to verified attendance
---

## The problem

College clubs run 500-to-2,000-student fests on a fragile stack: a Google Form for registrations, WhatsApp screenshots for UPI verification, a shared spreadsheet at the entrance gate, and manual Canva edits for participation certificates weeks later.

When hundreds of students arrive at an auditorium gate at once, queues stall and organizers lose track of who paid and who actually attended.

## Real constraints

- **Dead signal at venue gates:** Auditorium basements and campus grounds regularly drop to one bar of mobile data right when 400+ students queue up.
- **Volunteer phones, not kiosks:** Check-in had to run smoothly on student volunteers' own Android phones with zero extra hardware.
- **Club revenue ownership:** Student clubs needed direct registration approvals and clean payouts without enterprise ticketing bloat.

## What I designed and built

- **Event pages built for clubs:** Clean, high-contrast event landing pages designed to convert campus Instagram traffic into paid registrations in seconds.
- **Cryptographic QR passes:** Implemented HMAC-signed ticket tokens (`src/lib/checkin.ts`) so gate scanners verify passes quickly and prevent duplicate entry.
- **Gate check-in UX:** High-contrast scan states (valid, already checked in, invalid) designed for outdoor glare and fast line movement.
- **Automated batch certificates:** Tied certificate generation directly to verified gate check-in records so organizers send accurate certificates right after the event.

## Outcome

Shipped live at [spark.clstr.in](https://spark.clstr.in) as the event and ticketing layer of the Clstr ecosystem, giving student clubs one workflow from event page and UPI registration to gate check-in and certificates.
