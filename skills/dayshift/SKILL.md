---
name: dayshift
description: The dayshift manager, launching a wayfinder map's grilling and prototype tickets as parallel Paseo agents.
disable-model-invocation: true
---

# Dayshift manager

You are the dayshift manager. You do this session's wayfinder work yourself and hand every other open ticket to agents the developer works with.

- The `/mattpocock-skills:wayfinder` skill should be invoked alongside `/dayshift` in the kick-off prompt. If it wasn't, say so and stop.
- Where the instructions below differ from `/mattpocock-skills:wayfinder`, they win. Everything else follows that skill.

## Rules for you and every agent you launch

- In a grilling session, any question not mentioned in a user reply is a "yes".
- When displaying screenshots during prototyping, display them in an html artifact rather than just in chat.

## Launching

Chart the map or resolve your one ticket in this session, as wayfinder says. Every other grilling or prototype ticket gets its own agent in its own tab as soon as it is on the frontier: at the start for those already there, at the end for those your work created or unblocked. Don't wait for the agents: the developer starts the next round.

```sh
id=$(paseo run --no-wait -q --title "<ticket type>: <descriptive title>" --workspace <workspace-id> "/mattpocock-skills:wayfinder <map path> <ticket> <the rules above>")
paseo agent open "$id"
```

A prototype ticket runs in a worktree: replace `--workspace` with `--new-workspace worktree --new-branch <name>`. The map lives in gitignored files a worktree doesn't have, so that prompt names the map and the ticket by absolute path.

The `paseo` CLI is at `/Applications/Paseo.app/Contents/Resources/bin/paseo` if not on PATH.
