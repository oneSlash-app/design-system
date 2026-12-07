# Design Cases, Batch 13: Design

Date: 2026-12-06. Status: waiting for the owner's yes.

## Why

The products have moved on since batch 12. A scan of Scindo, Commentify, the Commentify site, the oneSlash site, the ODS docs and the portfolio on 2026-12-06 found about 60 situations that no case covers. The owner picked 16 of them. Ten show up in two or more products. Six are in one product but are common in any app.

## Goals

- Ship one new rule and fifteen new design cases as `oneslash-design-system` 2.35.0.
- Add only the parts these cases need.
- End at a private review page with numbered calls and a pick for each. Nothing merges or releases before the owner says yes.

## Not in this batch

- No product is changed. Two findings are reported only: the Commentify site hero swaps its headline on a timer, against `landing-hero`; drag reorder and pane resizing in Commentify have no keyboard way.
- The rich text editor with a toolbar. It needs a large part and gets its own release.
- The other scanned gaps, listed at the end.

## What would make this a failure

- A new case that contradicts a released one. The ones at risk: `bulk-actions` (dragging is never the only way), `import-checklist` (the Button does not turn into "Importing… 1/2"), `connection-status`, `load-failure`, `undo-action`, `message-row`, `message-composer`, `agent-changes-review`, `master-detail`, `filter-menu`, `tag-filter`, `theme-switcher`, `product-demo`, `tool-server-connect`.
- A released part whose markup changes when the new props are not used.
- A drag that only a mouse can do.
- Product names or product copy in anything published.

## Approaches

1. **One batch, parts inside it (picked).** Sixteen cases and their parts in one branch, one review page, one release. Batch 11 did this with 15 cases and `Diff`. One review for the owner, and the parts are shaped by the cases that use them.
2. **Parts first, cases after.** Release the drag and word-change parts as 2.35.0, then the cases as 2.36.0. Two reviews, and the parts would be reviewed with no case to judge them by.
3. **Two smaller batches** (the ten shared gaps, then the six). Smaller reviews, but the split is arbitrary and the second half waits for nothing.

## The cases

Ids, titles and options are my proposal. Each one is a numbered call on the review page. Ids never change after release.

| # | id | kind | surface | title | options |
|---|---|---|---|---|---|
| 1 | `list-order` | design | app | List order | Drag handle with a drop line; "Move Up" and "Move Down" in the row's More menu |
| 2 | `move-to-folder` | design | app | Move to a folder | "Move to" menu on the item; drop on a folder in the sidebar |
| 3 | `draft-suggestion` | design | app, agent | Writing suggestion on a draft | One: the rewrite above the field with changed words marked, "Use Suggestion" and "Dismiss" |
| 4 | `long-job` | design | app | Long job and its result | In a Modal that stays open; in a line on the page while the person works on |
| 5 | `linked-item-arrival` | design | app | Arrival at a linked item | In a filtered list; at one message in a thread |
| 6 | `own-agent-setup` | design | site, app | Setup for your own agent | A section on a site; a settings page with steps per client |
| 7 | `not-ready-option` | design | app | Option that is not ready yet | A tile in a set; a choice in a list |
| 8 | `behind-its-source` | design | app | Copy that is behind its source | Made from a thread ("Update"); imported from another tool ("Sync Again") |
| 9 | `category-filter` | design | site | Category filter on an index | Two to four categories; five or more |
| 10 | `motion-can-stop` | rule | site, app | Motion stops for a reader who asks, and anything that starts by itself can be paused | One |
| 11 | `older-messages` | design | app, agent | Older messages | "Show Earlier Messages" Button; load when the top is reached |
| 12 | `archived-item` | design | app | Archived item | The item, read-only with "Unarchive"; the archive list |
| 13 | `long-text-in-a-thread` | design | app, agent | Long text in a thread | A long message cut short; a long paste held as a chip |
| 14 | `edit-conflict` | design | app | Edit conflict | Keep my text and reload; both versions side by side |
| 15 | `record-summary` | design | app, agent | Generated summary | One, with its age, working, failed and "Try Again" |
| 16 | `refresh-failure` | design | app | Refresh that failed | One: the old list stays, a line above it says so, "Try Again" |

Result: 17 rules and 158 design cases, 175 in all. Recount from `dist/cases.json`.

My calls inside the table:

- Case 13 holds two moments (reading and writing) in one case, to keep the batch at 16. It can split into two cases at review.
- Case 7 lets nobody pick an option the product does not act on. The products today record the choice anyway.
- Case 11 leads with the Button, because it works by keyboard and under reduced motion with no extra part.
- Case 4 must agree with `import-checklist`: the count shows in a line of its own, never in the Button label.
- Case 1 and case 2 both give a way with no drag. `bulk-actions` already demands it.

## Parts

Left to the builder, within these limits: no new dependency, no new color token, byte-identical when unused, the same class names in Tailwind v3 and v4, a keyboard way for every pointer action, and a row in `native/mapping.js` for each new file.

- **Reorder.** A list whose rows can be dragged to a new place, with a drop line, a handle that takes Space and the arrow keys, and a polite announcement of the new place. Widen `ItemList` if it fits, else a new part.
- **Drop target.** A sidebar row that takes a dropped item and shows that it will. Widen `Navigation` items if it fits.
- **Changed words.** A helper beside `diffLines` that compares words, and a way for `Diff` or a small new part to show them in a line of text. Added and removed are never shown by color alone.
- **Others as found.** The plan lists every part gap it meets and sorts each into "now" or "later", as batches 11 and 12 did.

## How it is built

Same as batches 1 to 12:

- A case is `cases/<id>/case.js` plus one `.tsx` per option. `npm run build` validates and writes `dist/`.
- Each case gets `seenIn` and a `notBuiltYet` line checked at `origin/main`. Both stay out of published output.
- Examples are 100% ODS, written for Acme, with Dana Lee and the standing words and formats.
- Work happens in a worktree on a branch cut from `origin/main` at 2.34.1.
- Checks: `npm test`, `npm run check:contrast`, `npm run build`, Storybook build, interaction tests and visual tests.
- After release: docs site pages, then a re-sync of the five Claude design system artifacts (now at 2.33.0).

## Left out, for a later batch

- Chat and agents: link preview in a message, quote of a selection, task from a message, sub-tasks, several agents on one request, agent role gallery, custom commands, consent to AI data use, report of a message.
- Settings and data: webhooks, connect with a pasted token, a connect that came back with an error, what a connected source brings in, a reply that posts on another platform, machine-made labels, trend list with a sparkline.
- Sites: work gallery, install page, token reference page, color theme picker, resume page, guideline page, link preview image, "works with" logo row, announcement pill, how-it-works flow.
