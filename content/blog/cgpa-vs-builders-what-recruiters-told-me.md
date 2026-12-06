---
title: 9.2 CGPA vs. 6.8 CGPA Builders: What 3 Recruiters Told Me About Campus Hiring
slug: cgpa-vs-builders-what-recruiters-told-me
category: Build
date: 2026-11-22
readTime: 4 min read
image: /assets/img/cms/journal/cgpa-vs-builders.webp
imageAlt: The hiring dilemma: 9.2 CGPA marks vs 6.8 CGPA builders
liveUrl: https://www.linkedin.com/in/ganeshtappiti/
liveLabel: Discuss on LinkedIn
excerpt: I asked three tech recruiters whether they would hire a 9.2 CGPA fresher with zero commits or a 6.8 CGPA student with 40 real hostel users. Their answers exposed the real trap in campus placements.
---

I put a simple question to three tech recruiters:

Would you hire a 9.2 CGPA fresher with zero GitHub commits, or a 6.8 CGPA student who built a buggy mess bill tracker used by 40 hostel mates?

All three gave completely different answers. Together, they explain why so many smart engineering students feel blind-sided when Phase 1 placements stall.

## Three recruiters, three completely different filters

**Recruiter 1 picked the 9.2 CGPA candidate.** Their logic was straightforward: high marks over eight semesters signal discipline, consistency, and trainability. "We can teach someone Git and production workflows in two weeks," they told me. "We can't easily teach someone to care about deadlines for four years straight."

**Recruiter 2 picked the 6.8 builder every single time.** They did not hesitate. Someone who shipped a messy tool to 40 peers has already dealt with broken edge cases, annoyed users at 11 p.m., and bug reports they could not ignore. Those instincts take months to coach into someone who has only ever passed lab exams.

**Recruiter 3 gave the answer most colleges do not say out loud.**

> "Our HR filter automatically rejects anyone below 7.5 CGPA before I even see the resume."

Read that again. At college, we tell students that real projects are everything. Then automated ATS portals filter half the batch out because of an exam they wrote in their second semester.

## What actually happens in placements right now

Earlier this month I saw two threads sitting right next to each other from Indian engineering batches. One was final-year students watching only 4–5% of their batch clear Phase 1 placement drives. Right below it, a third-year developer was asking if he should work for ₹0 as a "founding AI engineer" at an unlaunched startup just to get a line on his CV.

Both paths are traps. Placement cells cannot fix a tight junior market, and working free on vague "after funding" promises rarely turns into real mentorship.

At Raghu, I see a different split among the people who actually get callbacks. It is rarely the folks grinding 400 LeetCode problems in complete silence, and it is almost never the students submitting tutorial clones they copied off YouTube.

## Why tutorial clones get trashed in the interview room

Every week I talk to students across Tier-2 colleges who spent forty hours cloning a MERN shopping cart tutorial, and then act shocked when an interviewer skips right past it after seeing five hundred identical forks that week.

Interviewers do not want to hear about your happy path on localhost with mock records. They want to know what broke when 25 real humans hit your app at once:

- What happened to your session layer when someone left the library and hit flaky 4G mid-request?
- Why did you pick PostgreSQL or MongoDB once your tables needed real relational integrity?
- What broke when 15 roommates tapped your submit button in the exact same second?

Tutorial clones cannot answer those questions because nobody outside your laptop ever touched them.

## How to play both sides without getting filtered out

1. **Protect the floor.** If your college placement rules run on a 7.0 or 7.5 CGPA cutoff, treat that number like an API rate limit. Clear it so an automated script never throws your resume away before a human sees it.
2. **Ship something small to real people.** Build a mess bill tracker for 30 hostel mates. Build a club check-in tool that works offline outside an auditorium. Put forty real users in front of your code.
3. **Document what broke.** You get messy downtime, weird race conditions, and real tradeoffs. Talking honestly about one bug you fixed under pressure turns a nervous fresher interview into a conversation between two engineers.
