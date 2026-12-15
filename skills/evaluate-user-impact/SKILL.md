---
name: evaluate-user-impact
description: Before a release, check how real production usage meets the changes that are about to go live.
disable-model-invocation: true
---

# Evaluate user impact

The changes under evaluation are everything that would reach users with the next release: uncommitted changes in the worktree plus the commits ahead of what is live. Find the live commit from the deployment itself (hosting, backend deploy), not from the default branch.

## 1. Map

Map each change to the user-facing features it touches. Then answer the questions below for each feature, against production. You have read access to every environment. Answer each question with evidence: a query, a log, a count, a real record.

1. **Who reaches this code in production?** List every real origin that runs it: each role, each surface, internal and staff tools, playgrounds, admin paths, automated callers. Check the new behavior against each one, especially the ones the spec never mentions.
2. **What shape is the existing data?** Query the real distribution of the records the change reads, migrates or sorts: old records, rarely used states (withdrawn, partial, uncalled, comped), languages, nulls, legacy configuration. Replay the new logic on real rows and look at the output across that distribution, not for a single sample.
3. **Who sits at the extremes?** For every threshold, timeout, limit and ordering rule the change adds or moves, find the real users at both ends: the heaviest, the fastest, the longest idle, the one with the most records.
4. **What is in flight when the deploy lands?** Open sessions, running events, open tabs on the old client, scheduled jobs, records created under the old rules. Work out what each one hits on its first request after the deploy.
5. **When it refuses or fails, what does the user see, and who finds out?** Follow the error path to the screen: the message, the moment it appears (mid-event, mid-conversation), and whether anything alerts the developer before a user complains.

## 2. Forecast

The map shows where usage stands on release day. Now play the week after the release forward.

- Measure production as it stands today against the new rules: how far users already are toward every limit, threshold and trigger the release introduces, and how fast they move toward it at their current pace of use.
- Group users into cohorts by that distance and pace, each with a count and one real user as its example. The cohort closest to a rule gets the most attention, however small it is.
- Walk each cohort's example through their next sessions on the new behavior. Name which rule they meet first, on which day, in the middle of what, and what they experience at that moment.
- A cohort that starts the release close to a limit is a finding, even though nothing is broken for it on release day.

The forecast is done when every cohort has a stated outlook for its first week.

## Report

Lead with the forecast: the cohorts that will run into something, how many users, when, and what they will experience, with the evidence. For each, say what to do before release (guard, migrate, grandfather, message, stage, or accept the risk). List map questions with nothing to report in one line each.
