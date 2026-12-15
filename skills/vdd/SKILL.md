---
name: vdd
description: Verification driven development.
disable-model-invocation: true
argument-hint: "[verify in prod?]"
---

# When research and planning for your task is done and you're certain of what you intend to build, follow the steps below

## If the requester asks to verify in production

Production is then where your verification artifact runs. The steps stay the same, with these differences:

- Step 1: Also make sure you have a way to deploy your changes to production and to tell that what is live is your commit.
- Step 2: Build your artifact to run against production, and observe it fail or record the baseline there.
- Step 3: Your verification loop is only the quick local verification (like checks).
- Step 4: Get the review first. Then deploy, observe the deployment go well, confirm what is live is your commit, and observe your artifact pass against production.

## 1. Choose means of verification

- Understand the blast radius of your planned implementation. Consider risk over diff size.
- State the claim: what the requester or a user will observe when your work is done. Your means of verification have to check this claim directly, not a proxy for it.
- Understand which means of verification specific to the current repository would provide the necessary coverage.
- Pick your means of verification for the current task, independent of whether they are implemented or not. See a list of suggestions below (they are inspiration: come up with new ones if you need).
- Talk to the requester to set up means you picked, which are not yet implemented.

### Means of verification

- most recent documentation online
- checks (types, linter, build)
- cli (reads, connections, etc)
- watch (logs, traces, CI)
- dry runs, replay of real data through real code
- browser, sims (screenshots, devtools)
- tests (unit, integration, e2e)
- deployment

## 2. Runner

- Build a runnable verification artifact, a script, spec, command or anything enabling a reliable rerun of your means of verification.
- Run it and observe it fail. If your task must leave behaviour unchanged (a refactor, a migration, a dependency update), there is nothing to fail: run it to record the baseline your result has to match.

## 3. Implement

- Implement your task like you would without this skill, using your verification artifact as your verification loop.

## 4. Review

- Observe your verification artifact pass.
- Commit your task's changes. Don't push.
- Run the built-in `/code-review xhigh` (not third party skills like e.g. the mattpocock `code-review`) on exactly the commits of your task (`/code-review xhigh <start>..HEAD`).
- Treat each finding as a claim, not a fact. Reproduce it with your verification artifact, extending the artifact where needed, or refute it from the code, before you act on it. Fix what holds, then observe your artifact pass on the final state and commit the fixes. This is also the time for any feedback on your implementation from the requester.

## 5. Clean up

- Your verification artifact is scratch. Don't commit it.
- Stop only the processes you started, and remove the files and data you created. Tell the requester what remains.
