---
title: Prompting Gets You on Localhost. 35 Real Users Expose Everything Else.
slug: when-48-hour-ai-apps-hit-35-check-ins
category: Build
date: 2026-11-29
readTime: 4 min read
image: /assets/img/cms/journal/ai-apps-35-users.webp
imageAlt: Two student engineers debugging code on campus steps: prompting gets you on localhost, system design keeps you in production
liveUrl: https://github.com/GaneshTappiti
liveLabel: View GitHub work
excerpt: A student showed me a ticketing app he built in 48 hours with Cursor and Claude. Under 35 concurrent check-ins, the backend choked in 8 seconds. Here is why AI builds still fall over without engineering judgment.
---

AI did not kill junior software engineering this year. It just stripped away the illusion about who actually understands how systems behave under load.

At Raghu, a student showed me a campus ticketing app he put together in 48 hours using Cursor and Claude. The landing page looked clean. The UI felt quick. On localhost with one user, everything worked cleanly.

Then we ran a live stress test with 35 concurrent check-ins.

Total collapse.

## What broke in eight seconds

The PostgreSQL connection pool choked in eight seconds. Auth tokens had zero expiration or refresh logic. Half his state lived in `localStorage` with no cache invalidation, so refreshing a page showed stale ticket statuses.

When the Node server crashed, he stared at the stack trace and completely froze. I asked him what threw the error. He could not trace it, because he had not written the backend. He had prompted it into existence file by file until the terminal stopped turning red.

Modern coding assistants generate a thousand lines of boilerplate in twelve seconds. That speed is genuinely useful. Race conditions just do not care how clean your prompt was.

## The bottleneck shifted from writing to reviewing

When AI can spit out a working-looking interface or API route in minutes, writing the first draft stops being the hard part. Catching what the draft silently broke becomes the job.

Left unchecked, a generated app almost always hides the same cracks:

- **Broken edge states:** Forms that submit happily twice on a slow connection, or buttons with zero loading locks.
- **Unbounded database work:** Queries fired inside loops, missing indexes, or connections opened per request with no pooling.
- **Auth gaps:** Client-side route checks masquerading as security instead of server-enforced row or token validation.
- **Missing empty and error paths:** Pages that assume every fetch resolves with clean JSON on fast Wi-Fi.

Prompting gets you an MVP on localhost. System design keeps it alive when 400 students push through an auditorium gate at once.

## The loop I actually use to ship fast

I use AI coding tools every day while building Clstr and Spark. The difference between shipping toys and shipping production code is refusing to treat generation as the final step:

1. **Design the data and failure paths first.** Decide who owns state, how concurrency works, and what happens offline before asking an editor to write a handler.
2. **Build in small slices.** Never accept 600 generated lines across four files you haven't read.
3. **Inspect and try to break it.** Throttle your network to slow 3G, fire parallel requests, inspect query counts, and read the logs yourself.
4. **Fix with precision.** The best builders I know are moving up the stack from "Can I generate a page?" to "Can I spot what is wrong, explain why, and fix it fast?"

Your tools can write syntax faster than you ever will. Understanding why something failed at 35 users is still entirely yours.
