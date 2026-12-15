---
name: review-docs
description: Prune a repository's docs of bloat and drift, then fix the instructions that let it in.
disable-model-invocation: true
argument-hint: "[paths or notes on what to look at]"
---

Committed docs fail in two ways. They **bloat**, because every task adds a sentence and none removes one, and agents are poor at intuiting what not to say. They **drift**, because the code moves and the sentence stays, and an agent obeys a stale sentence a human would have ignored. Both come from one root: a doc recording a **fact about current state** dressed as something durable. Such a fact is redundant while the code is clear and wrong once the code moves.

This is a review across several turns. Survey and verify, report, and stop for the developer's call. Prune only on their go. The developer decides what the docs are for; you hold them to it.

## The gate

A doc earns a sentence only when it says what the repo cannot show. Judge every sentence against these, in order:

1. **Recoverable?** If a careful reader could recover it from the code and the file tree, it goes.
2. **Home in code?** A reason lives as close to the thing it governs as it can: in a name where a name can carry it, else in a comment at the declaration. A doc takes a reason only when it has no single home: a constraint across modules, or an absence (something deliberately not built, which no declaration can carry).
3. **Undone by accident?** A constraint belongs in a doc when someone meeting the code cold would plausibly "fix" it the other way in ordinary work. A choice only a deliberate project decision could reverse (a vendor, a framework) protects nothing and anchors agents; it goes.
4. **Mechanism, never evidence.** "A cache read refreshes the timer" stays true; "97% of gaps are under five minutes" rots. Measurements, dates, balances, baselines and attributions go, in docs and in code comments alike.
5. **Built, not imagined.** A glossary term or a doc entry names something that exists or is in active build. Speculation lives uncommitted.

A ledger of temporary things has its own bar: an entry names the ceiling it breaks at or the alternative to build when time allows. A rough edge with neither is a known issue, not interim. A product wish is a ticket.

## Phase 1: survey

Find every committed doc: `AGENTS.md` / `CLAUDE.md`, root `*.md`, `docs/**`, any glossary, any `docs/agents` or skill configuration, repo-local skills under `.claude/skills`, and READMEs inside packages (`find . -name '*.md' -not -path '*/node_modules/*'`). Everything committed and read by an agent counts; weight a file by how often it is loaded, so an always-read `AGENTS.md` line costs more than a paragraph in a package README. Then measure before reading:

- Word count per file now and at a few points in its history, by date rather than by commit count (`git show $(git rev-list -1 --before=<date> HEAD):<path> | wc -w`), so a six-week-old doc still shows a growth curve.
- Share of recent commits that touch docs (`git log --since=90.days --oneline -- <docs>` against all commits).
- The **instruction texts** that govern the docs: the section of `AGENTS.md` that names them, each doc's preamble, any maintenance protocol. These are what Phase 5 amends; note their exact wording now.

Read everything once, end to end. Writing starts in Phase 3.

## Phase 2: verify

Check claims against the repo, every one you can test cheaply:

- **Citations resolve.** Every identifier, path, script, env var and skill a doc names exists (`grep -rl`). A referenced skill or command lives in the installed plugins or `~/.claude/skills`.
- **Glossary terms appear in code.** A term with zero occurrences is speculative or stale.
- **Reasons already in code.** For each doc entry carrying a reason, look for the comment at the declaration. A doc entry that duplicates a code comment goes.
- **Duplicates across files.** The same rule stated in two docs, or in a doc and `AGENTS.md`. Each pair is a sync hazard.
- **Numbers and dates.** `grep -nE '20[0-9]{2}-[0-9]{2}-[0-9]{2}|[0-9]+ ?%'` across docs and code comments.
- **Template leftovers.** Files identical to a plugin's seed template, columns that map a value to itself, "edit this to match" lines, references to skills nobody installed. Diff against the installed plugin version (`~/.claude/plugins/installed_plugins.json` names it), since several versions may be cached.
- **Tables that say nothing.** A status column with one value, a file index the tree already is.
- **Pre-emptive patches.** "Don't re-audit", "proceed silently", allowlists: text aimed at a past agent misbehaviour. Each belongs with the tool it defends (the script's own allowlist) or is a gate to state positively.
- **Procedures a tool already prints.** Before calling a procedure duplicated, run or read the tool: a lint rule that prints the fix makes the doc's copy redundant only if it really does.

Verify before you count. A claim you did not test with a command is reported as unverified, never as a finding.

Also read the other direction: a doc that stays accurate because its subject sits outside the repo (dashboard settings, regions, where secrets live, test identities) is doing its job. Name it in the report as the model to hold the others to.

## Phase 3: report and stop

Lead with the root pattern you found and the growth numbers, then findings grouped by file under two headings, bloat and drift, worst file first. One or two sentences per item; roll many items of one kind into one line with a count rather than listing each. Keep the report readable in one sitting, around a thousand words, and hold the long tail for Phase 4. Say what is working. State the gate above as you would apply it here, in the repo's own terms, and name the judgement calls that are the developer's: strategic entries, product todos, docs to move out of the repo, anything you would delete that someone chose to write.

Where the gate clashes with a doc's stated purpose (a file whose job is "decisions in force" meets test 3's exclusion of vendor choices), report the clash as a call, with the purpose quoted: the developer decides whether the doc's charter or the gate gives way.

Make a recommendation on each call. Then stop and wait. The developer may challenge the gate; take the challenge seriously, since a gate too strict loses the one sentence that would have saved an afternoon.

## Phase 4: prune

On the developer's go, work doc by doc on the branch they name:

- Delete what fails the gate. Shorten a kept entry to the constraint, the ceiling and the direction.
- Where a reason has no home in code yet, add the comment at the declaration, then delete the entry. Follow the repo's comment conventions.
- Move speculative and planning material to the repo's uncommitted scratch location; `git rm --cached` anything a move staged under an ignored path.
- Move an allowlist into the script that consumes it.
- Delete files identical to their templates; fold a one-line bridge into `AGENTS.md`.
- Fix every dangling anchor and cross-reference, then grep for references to what you deleted.
- Run the repo's formatter, typecheck and lint if it has them.

Commit only when asked. Report word counts before and after per file, what you deleted on purpose and left alone on purpose, and the instruction each removal traces back to.

## Phase 5: amend the instructions

Every removal in Phase 4 was allowed by an instruction. Rewrite those texts so the next agent writes less:

- The sentence that says "update the doc as part of the task" gets its other half: first remove what the change made redundant, and the default after a change is to write nothing.
- Each doc's preamble states its own gate in two or three tests an agent can apply, and the hierarchy name, comment, then doc.
- A ledger's protocol admits an entry only with a ceiling or an alternative, and deletes the entry in the same change as its code.
- The glossary says a term names something built.
- Any channel by which a skill or plugin writes decisions into the docs is closed by name, so a setup re-run does not reopen it.
- A doc of decisions that keeps attracting agent-written entries is closed to agents outright: an agent proposes an entry in its recap, with the reason, and the developer writes it. Judgement tests alone do not hold, because an agent that just built a feature passes its own entry through them.

Keep each instruction short enough to be obeyed. Then re-run Phase 2's cheap checks once more over the amended files.
