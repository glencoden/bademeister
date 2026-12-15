---
name: update-deps
description: Update node package dependencies.
disable-model-invocation: true
---

Run checks once before you start.

## 1. pnpm

Set `packageManager` in "package.json" to the latest pnpm version. Install that version in corepack. Commit.

## 2. Minors and patches

Run `pnpm update -r` (or `pnpm update`). It may not update all minor and patch versions (e.g. major version is "0" or a package is pinned for no good reason). So you may have to update some packages manually. Lastly, commit.

## 3. Majors, one at a time

Work from `pnpm outdated -r` showing only majors. Have a subagent per major version bump investigate it's changes against its usage in the repo. If the update is useful and can be done by no or minimal changes to the repo's code, make it. Err on the side of making the update. One commit per major version updated.

TypeScript and Node are exceptions. Suggest updates to these packages to the developer, if you have a good reason. Security being the most important.
