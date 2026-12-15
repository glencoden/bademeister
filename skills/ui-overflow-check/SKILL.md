---
name: ui-overflow-check
description: Find text that overflows on a UI surface by measuring the page. Use after building or changing UI, before calling it done.
---

Run `overflow-check.js` from this folder in the page instead of looking at screenshots. With the chrome-devtools MCP: `evaluate_script` with `sourcePath`.

1. List every state your change can show that is not on the page at rest: each dialog and its confirm buttons, sheets, menus, popovers, toasts, refusals and error states. These are where overflow gets missed, because nobody looks at them twice.
2. Open each one, and the page itself, filled with the longest realistic content.
3. Run the script on each for every locale the app ships, at 320px, 390px and a desktop width. Load the page at that width before opening the state.
4. An empty list counts only when `textLength` shows the content had arrived. Near zero means it ran on a skeleton.
5. Fix what it lists and run it again.

Text shortened with an ellipsis is left out, except on a control inside a dialog, where the label is all the user has to decide by. A box that scrolls sideways on purpose is left out too. Take a screenshot only of an element the script flagged.

It does not see the value inside an input, a printed page, or a state you did not open.

Report the states, widths and locales run, and the findings left with the reason.
