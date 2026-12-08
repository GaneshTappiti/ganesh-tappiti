---
title: Hardening Spark Across 4 Layers Without Breaking Live College Fests
slug: hardening-spark-without-breaking-live-fests
category: Build
date: 2026-12-08
readTime: 5 min read
image: /assets/img/cms/projets/spark.webp
imageAlt: Spark fest ticketing platform interface on a laptop screen
liveUrl: https://spark.clstr.in
liveLabel: Visit spark.clstr.in
excerpt: A student ticketing app handles UPI receipts, CSV exports, QR passes, and embeddable widgets. Here is how I locked down Spark's database, Edge Functions, SSR headers, and UI sinks in one pass without breaking live events.
---

When you build a ticketing app for college fests, your first priority is survival at the auditorium gate. QR scanning has to work on patchy 4G. UPI checkouts cannot stall. Certificates need to go out after the event wraps.

Then real clubs start uploading custom event links, exporting attendee lists into Excel, embedding registration widgets on college club sites, and inviting co-organizers over email. Suddenly, every convenience feature has an abuse path attached to it.

On November 29, I ran a full defense-in-depth hardening pass across [Spark](https://spark.clstr.in): database triggers, 13 Supabase Edge Functions, SSR headers in `src/server.ts`, and 25 frontend modules. The rule for the whole sprint was simple. Lock down every write and render path without breaking a single active fest or legacy record.

## 1. Guarding the database without locking out old rows

The quickest way to break a live database during a security pass is running a strict constraint that fails against older rows.

In `20261128000100_security_hardening_rls_urls_and_search_path.sql`, I kept every URL check inside `BEFORE INSERT OR UPDATE` triggers on `clubs`, `colleges`, and `events` instead of rewriting existing records. Legacy data stays untouched. New or edited links get rejected at rest if someone tries to sneak in `javascript:`, `vbscript:`, `data:text/html`, or ASCII control characters.

Two other database fixes mattered just as much:

- **Push subscription ownership:** Broad anonymous `UPDATE` and `DELETE` RLS policies on `push_subscriptions` were replaced with authenticated owner checks and an endpoint-scoped `delete_push_subscription()` function.
- **Push endpoint SSRF filtering:** `is_safe_push_endpoint()` requires strict `https://` URLs with real domain authorities and blocks `localhost`, `metadata.google.internal`, `.local`/`.internal` suffixes, integer/hex-encoded hosts, and private or link-local IPv4 ranges.

Every migration also shipped with a paired rollback file. If a club admin hit an unexpected validation edge case mid-fest, I wanted a clean two-minute revert path.

## 2. Fail-closed Edge Functions and strict origins

Spark runs certificate generation, AI helpers, email delivery, team invites, and Resend webhooks inside Supabase Edge Functions (`supabase/functions/`).

The catch with serverless functions is how easy it is for a helper endpoint to stay too permissive. Over 13 Edge Functions, I tightened four boundaries:

- **Allowlisted CORS origins:** Replaced wildcard headers with `ALLOWED_ORIGIN_PATTERNS` locked to `spark.clstr.in`, `*.clstr.in`, and local development ports.
- **Template URL SSRF checks:** In `generate-certificates/helpers.ts`, `isPrivateOrLoopbackHost()` blocks private IP ranges, metadata endpoints, IPv6 literals, and single-label hosts before the server fetches a custom certificate background.
- **Signed webhooks with body caps:** `resend-webhook/index.ts` verifies Svix signatures using `decodeSvixSecret()` and caps incoming webhook payloads at 256 KB.
- **Escaped email templates:** `send-team-invite/index.ts` runs dynamic club names and invite details through `escapeHtml()` and strips control characters from email subjects via `sanitizeSubjectText()`.

## 3. Keeping `/widget/` embeddable while locking down everything else

Blanket headers look great on a security scanner until they kill a product feature.

Spark lets college clubs embed a live registration widget directly inside their own fest websites under `/widget/$slug`. A global `X-Frame-Options: SAMEORIGIN` header and `frame-ancestors 'self'` Content Security Policy would break every embedded club page overnight.

In `src/server.ts`, `applySecurityHeaders()` splits the policy by route. Every normal route gets `X-Frame-Options: SAMEORIGIN` and `frame-ancestors 'self'`. Routes starting with `/widget/` strip `X-Frame-Options` and set `frame-ancestors *` while keeping strict `default-src 'self'`, `object-src 'none'`, `nosniff`, and explicit `connect-src`/`frame-src` rules for Supabase and Razorpay.

## 4. The quiet bugs hiding in CSV exports and search filters

Most frontend security bugs in admin dashboards are boring. That is why people miss them.

Look at two ordinary things every event organizer touches:

1. **Downloading an attendee CSV:** If an attendee enters `=cmd|'/C calc'!A0` or `   =HYPERLINK(...)` in a registration field, Excel or Google Sheets can execute that cell as a formula when a coordinator opens the export. I moved all five CSV exporters (`EventRegistrationsTab.tsx`, `EventLeadsTab.tsx`, `stations.ts`, `admin.tsx`, and `invoice-generator.ts`) onto one shared helper in `src/lib/csv.ts`. `sanitizeCsvCell()` prefixes any leading `=`, `+`, `-`, `@`, `\t`, or `\r` (even after whitespace padding) with an apostrophe and applies RFC-4180 quoting.
2. **Searching registrations by email or name:** Passing raw search terms straight into PostgREST `.or(...)` clauses lets commas, parentheses, or unescaped `%` and `_` characters alter query filters. `quotePostgrestValue()` and `quotePostgrestLikeValue()` in `src/lib/url-safety.ts` strip control characters, escape SQL `LIKE` wildcards, and quote every filter literal before it leaves the browser.

In the same pass, `sanitizeExternalUrl()`, `sanitizeInstagramUrl()`, and `sanitizeAppNavigationUrl()` became the single gate for club links, WhatsApp invites, Instagram handles, and push notification click targets.

## Lock it down with tests so regressions stay loud

Fixing 40 edge cases once is easy to undo three weeks later during a late-night feature push.

To make the rules stick, I added `tests/security-hardening-comprehensive.test.mjs` alongside `.github/CODEOWNERS`. The test suite checks payload neutralization on `sanitizeCsvCell()`, scheme blocking on `sanitizeExternalUrl()`, same-origin checks on `sanitizeAppNavigationUrl()`, wildcard escaping on `quotePostgrestLikeValue()`, and even scans source files to verify all five CSV exporters still import `@/lib/csv`.

Good product engineering for Indian campuses means two things happening at once. A fresher should be able to buy a Rs. 99 fest pass in 20 seconds on slow hostel Wi-Fi. And a malicious link or formula string in a registration box should go nowhere when an organizer opens the dashboard the next morning.
