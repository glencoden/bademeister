---
name: update-paseo
description: Update the repo's Paseo worktree setup.
disable-model-invocation: true
---

## 1. Worktree

Spawn a Paseo worktree of this repo the way Paseo does, its setup included. In it, do everything a development task needs: run the app, sign in, write data, run checks, tests and e2e, and get a commit back onto the main branch. Note what fails, what needs a manual step, and what reaches into the main checkout, another worktree or a shared environment.

## 2. Paseo

Read up on Paseo's current features and conventions (docs, changelog, `paseo --help`). Note what the repo's setup doesn't use yet and would help.

## 3. Fix

Fix what the worktree was missing and implement what you found would help. Remove the worktrees you spawned and tell the requester what you changed.
