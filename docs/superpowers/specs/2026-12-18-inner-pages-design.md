# Inner pages design (site sections, batch 5)

Date: 2026-12-18. Status: approach and options approved by the owner in chat. Follows [the site sections design](2026-12-17-site-sections-design.md), whose goals, anti-goals and constraints all hold here. Built from the "Inner pages" table in [the inventory](2026-12-17-site-sections-inventory.md), read again on 2026-12-18.

## Why

The owner asked for every section and every page layout of the seven sites. Batches 1 to 4 cover the home pages and the project page. The inner pages still have layouts that ODS cannot show. Success: each one is a case option built only from ODS parts.

## Non-goals

- Changing the live sites, native versions, or the docs site pages for batches 1 to 4.
- New parts, tokens or dependencies.

## Approaches

1. **Options on the cases that exist, plus one new case. Picked.** People find each layout beside the ones it competes with. Costs four small prop additions.
2. **A page recipe case for inner pages.** One place to look, but it repeats cases that already exist, and a case holds at most four options.
3. **New parts per page** (a blog card, a month switcher). More API for things that small props on released parts can do.

## Options

| Case | Option | What it shows | Use when |
|---|---|---|---|
| `blog-index` | `lead` | The newest post as a wide card, picture beside words, then the rest three across | Every post has a cover, and the newest one deserves the most room |
| `long-form-page` | `with-posts` | A filterable list of posts on the left, the article, a 'Back to top' link at the end | Readers go from post to post, and the post is short enough to need no list of its own sections |
| `page-end` | `newer-older` | Two cards, the newer post and the older one | Posts are read in date order, and neither neighbor matters more |
| `changelog` | `month-row` | Entries grouped by month under a sticky row of months that follows the scroll | A few months fit on one page, and people look for a month |
| `comparison-page` | `highlight` | A 'Both', 'Acme', 'Plumvale' switch that fills one column, then three 'when to pick' cards | The table is long, and a visitor reads one side at a time |
| `section-index` | `pictures` | Open cards with a picture on top | Each place is easier to know by its look than by its line |
| `legal-page` | `plain` | One column, no list of sections | The text is short, up to about five sections |
| `support-page` (new) | `questions` | A note with the address to write to and what to include, then questions in boxes, then a privacy link | People who already have the product need help with it |

This makes 182 cases: seventeen rules and 165 design cases.

## Additions to parts

- **`Card`**: `picturePlacement` gains `start`. From `md` the picture sits beside the words, in two equal columns; on a phone it sits on top. The title is h4 size and the body is body1, since it is a lead card.
- **`PageShell`**: `asideSide?: 'end' | 'start'`, default `end`. `start` puts the aside on the left. It still shows from `xl` only.
- **`OnThisPage`**: `layout?: 'column' | 'row'`, default `column`. `row` is one sticky line under the `SiteHeader`, at every width, that scrolls sideways inside itself. Items stay links with `#id` addresses. Headings land below the header and the row.
- **`TableCell`** and **`TableHeaderCell`**: `highlighted?: boolean`, default false. Fills the cell, so a whole column stands out. A highlighted header uses the primary text color.

Released markup stays byte-identical without the new props.

## Where this differs from the live sites

- **Compare fills a column and fades nothing.** The live site fades the other side to 30% opacity, which is too faint to read.
- **Months are links, not tabs.** They move on one page and change no panel, and a link gives each month an address.
- **Changelog entries stay plain**, with no card and no line down the side. The released case says an entry is a title and a list of changes.
- **No post count, no 'Latest' label and no sign-up box on the blog.** Released rules say no to each.
- **The post filter does not take Cmd+K.** That is the site search's key.
- **'Back to top' is a link at the end**, not a Button that floats over the text.
- **Support questions use `Accordion`**, not `<details>`, as the case 'FAQ' says.

## Read and not added

- **Category page** (jinhwankim.com). Only Design Translation is open; the other three are behind a password and were not read. Its labels over large statements, numbered sections, captioned pictures and list of sections are covered by `long-form-page`.
- **Getting started** (Scindo) is covered by `product-steps`. Closing boxes are covered by `page-end`.

## Rule text that changes

- `blog-index`: `lead` shows 10 posts on page one (the lead and nine), and nine on each later page with no lead.
- `long-form-page`: `with-posts` ends on `newer-older`, and then 'Back to top'.
- `changelog`: in `month-row` each month is a level 2 heading and each entry a level 3 heading.
- `comparison-page`: `highlight` has a third card for using both, and the switch never hides or fades a column.
- `section-index`: `pictures` uses `Card look="open"`, not `LinkCard`.
- `legal-page`: the line about `OnThisPage` is for `sections` only.

## Changed while building

- **`blog-index` `lead`**: all ten cards are level 2 headings, the lead one too.
- **`long-form-page` `with-posts`**: 'Back to top' goes to an `id` on the whole page, so the keyboard moves to the top too. A filter that finds nothing shows the words searched for, as the case 'Empty search' says. A long word wraps, because the left aside of `PageShell` breaks long words.
- **`comparison-page` `highlight`**: all three columns fit on a phone (`minWidth="18rem"`). The cards come after the table.
- **`support-page`**: a `CopyField` under the `mailto:` link, for a person with no mail app, as the case 'Contact page' has.
- **`on-this-page`**: the case gained a line on `layout="row"`, and the lines a row made untrue now allow for it.
- **`TableCell`** and **`TableHeaderCell`**: `highlighted` has three states. Unset is the released markup, false is no fill with the fade ready, and true is the fill.
- **`useSlidingIndicator`**, an internal hook, gained an optional `reveal`. The row uses it to scroll sideways in its own way. Without it the hook works as before.

## Release

One minor release, 2.43.0, after the owner reviews rule text, each part change in light and dark, and each option with its "use when" line.
