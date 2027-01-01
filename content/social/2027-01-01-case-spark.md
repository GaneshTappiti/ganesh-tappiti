---
title: Spark Case Study Refresh — Zero-Commission Campus Ticketing & 117 Automated Test Files
date: 2027-01-01
slug: case-spark-v2
articleUrl: https://ganeshtappiti.ganeshtappitii.workers.dev/en/work/spark
---

## LinkedIn

Most college fests get stuck choosing between two bad options: Google Forms plus manual UPI screenshot checks, or consumer ticketing platforms that take a cut out of every student pass.

Over the final two weeks of December, we shipped a major set of upgrades across Spark (spark.clstr.in), our zero-commission campus event engine. I just updated the Spark case study with what is now live in production:

1. 0% ticket commission on direct UPI
Clubs collect payments straight into their own accounts using 12-digit UTR verification, backed by an organized 4-cluster Event Operations Desk (Gate & Attendance, Sales & Promos, Waitlists & Certificates, Team & Sponsors).

2. Seven event templates with a real-viewport mobile builder
Added a Luma-inspired editorial template alongside six campus-focused themes, plus a real-viewport mobile preview frame inside the event wizard so organizers see exactly what students get on budget Android screens.

3. Single-club ownership, institution requests, and Personal vs. Club workspaces
Students sign up as attendees by default, upgrade to host without friction, switch cleanly between Personal and verified Club workspaces, and transfer club ownership with database-level guardrails.

4. Per-request SSR CSP nonces & 117 automated test files
Hardened SSR inline hydration with per-request cryptographic CSP nonces, added `llms.txt` and comparison pages for organizer discovery, and expanded automated coverage to 107 Node test files and 10 Playwright E2E specs.

Read the updated Spark case study:
https://ganeshtappiti.ganeshtappitii.workers.dev/en/work/spark
