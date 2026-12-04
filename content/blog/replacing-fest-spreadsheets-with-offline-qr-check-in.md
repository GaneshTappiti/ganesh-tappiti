---
title: Replacing fest spreadsheets with offline QR passes on Spark
slug: replacing-fest-spreadsheets-with-offline-qr-check-in
category: Build
date: 2026-10-24
readTime: 4 min read
image: /assets/img/cms/projets/spark.webp
imageAlt: Spark event ticketing landing page on a laptop screen
liveUrl: https://spark.clstr.in
liveLabel: Visit spark.clstr.in
excerpt: College fests break when 600 students hit an auditorium gate with weak mobile signal and a Google Sheet. Here is how we built Spark around offline-ready QR check-ins and UPI.
---

If you have ever volunteered at the registration desk of a college fest, you already know how the morning goes.

Four hundred students show up at 9:15 a.m. outside an auditorium with one bar of 4G signal. Two coordinators are squinting at a Google Sheet on a laptop that is at 18% battery, manually checking UPI screenshots on WhatsApp to see who actually paid. A line builds out to the parking lot. Someone starts letting people in without checking names just to clear the crowd.

After running Hackverse 1.0 for 400+ participants and seeing that chaos firsthand, we built [Spark](https://spark.clstr.in) so student clubs never have to run an event off a Google Form again.

## Design for the worst 15 minutes at the gate

Most ticketing apps are built in air-conditioned offices assuming fast Wi-Fi and clean desktop setups. A college fest gate is the opposite:

- **Patchy network:** Auditorium basements and crowded grounds kill mobile data right when check-in starts.
- **Zero-budget hardware:** Clubs scan tickets on their own mid-range Android phones, not dedicated iPad kiosks.
- **Post-event chaos:** After the fest, organizers spend three evenings manually typing names into Canva to send participation certificates.

Every engineering choice in Spark came from those three constraints.

## The three calls that made Spark work on the ground

### 1. Cryptographic QR passes that verify cleanly

Instead of loading a heavy database query for every person standing in the sun, each ticket carries an HMAC-signed QR payload (`src/lib/checkin.ts`). Gate scanners validate the signature locally and sync check-in state cleanly without freezing the queue.

### 2. UPI payments + club-owned payouts

Students pay via UPI without jumping through five redirects. Organizers approve registrations, track seat limits, and keep control of their event revenue instead of losing a chunk to bloated enterprise ticketing tools.

### 3. Automated batch certificates

The moment an attendee checks in at the gate, their verified attendance record exists. Clubs generate and deliver personalized certificates to attendees without spending a weekend fixing typos in spreadsheets.

> Good campus software is not about adding twenty dashboard widgets. It is about making sure the volunteer at the gate does not panic at 9:15 a.m.

## What this taught me as a product engineer

Building Spark forced me to test everything on slow networks, small Android screens, and bright outdoor glare. High-contrast scanner buttons, clear audio/visual pass-or-duplicate feedback, and unambiguous error states mattered more than any animation.

If your product fails when the Wi-Fi drops, it is not finished for Indian campuses.
