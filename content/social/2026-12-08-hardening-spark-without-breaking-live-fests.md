---
title: Hardening Spark Across 4 Layers Without Breaking Live College Fests
date: 2026-12-08
slug: hardening-spark-without-breaking-live-fests
articleUrl: https://ganeshtappiti.ganeshtappitii.workers.dev/en/journal/hardening-spark-without-breaking-live-fests
---

## LinkedIn

Last week I ran a full security pass on Spark, our college fest ticketing app. One rule guided the whole sprint: break zero live events.

When student clubs run fests on Spark (spark.clstr.in), they upload custom links, export attendee CSVs, and embed registration widgets on club sites. Every convenience feature creates an abuse path.

Here is what actually needed locking down across four layers:

1. Database triggers without breaking legacy rows
In Postgres, I put URL scheme checks inside BEFORE INSERT OR UPDATE triggers on clubs, colleges, and events. Older records stay intact. Any new or edited write carrying javascript:, vbscript:, data:text/html, or control characters gets rejected at rest. Push endpoints also go through is_safe_push_endpoint() to block localhost, metadata hosts, and private IPv4 ranges.

2. 13 Supabase Edge Functions
Swapped wildcard CORS headers for explicit spark.clstr.in and *.clstr.in allowlists, added SSRF host checks before fetching custom certificate templates, enforced Svix signature verification with a 256 KB cap on Resend webhooks, and escaped HTML in team invite emails.

3. Split framing headers in SSR
Clubs embed Spark registration widgets under /widget/*. Blocking framing globally breaks those club pages. So src/server.ts sends X-Frame-Options: SAMEORIGIN and frame-ancestors 'self' everywhere else, while /widget/ drops X-Frame-Options and keeps strict CSP connect/script rules.

4. CSV exports and search filters
An attendee typing =cmd|'/C calc'!A0 into a registration form turns an innocent organizer CSV export into a spreadsheet formula injection bug. We routed all 5 CSV exporters through one sanitizeCsvCell() helper, and escaped PostgREST LIKE wildcards (% and _) before filter queries leave the browser.

Good campus software survives patchy 4G at the gate and messy inputs in the admin dashboard.

Full technical breakdown (with exact files and test checks):
https://ganeshtappiti.ganeshtappitii.workers.dev/en/journal/hardening-spark-without-breaking-live-fests

## X Thread

1/3
Hardened Spark (our college fest ticketing app) across Postgres, 13 Edge Functions, SSR headers, and React UI sinks. The constraint: lock down every write path without breaking live events or legacy rows.

2/3
Four fixes that actually mattered:
- Write-only SQL triggers blocking javascript:/SSRF push URLs
- Route-split CSP so /widget/* stays embeddable on club sites
- Shared CSV formula escaping across all 5 exporters
- PostgREST LIKE wildcard escaping

3/3
Every rule is backed by automated source-scan and payload tests in tests/security-hardening-comprehensive.test.mjs.

Full engineering teardown:
https://ganeshtappiti.ganeshtappitii.workers.dev/en/journal/hardening-spark-without-breaking-live-fests
