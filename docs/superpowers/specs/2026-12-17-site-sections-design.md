# Site sections design

Date: 2026-12-17. Status: approved by the owner. Updated the same day, with the owner's yes, to add jinhwankim.com and to make `Card` its own part. Updated again while building batch 2 (see the notes under `Hero`, `SectionIntro` and `LinkRows`). Updated again while building batch 3 (see the notes under `Card`, `CardGrid`, `MediaRow`, `PlanGrid`, `Accordion` and the cases). Updated again while building batch 4 (see the notes under `SiteSection`, `SiteHeader`, `TabbedPanels`, `CardStrip`, the `product-demo` options, the page recipes and the batch 4 line). Built from [the inventory](2026-12-17-site-sections-inventory.md).

## Why

The owner runs seven sites: oneslash.io, scindo.one, designsystem.oneslash.io, commentify.one, aaside.space, qt-translator.xyz and the portfolio jinhwankim.com. Each one built its sections by hand. The owner wants every section layout and every motion they use kept in ODS, so that anyone using ODS, the owner first, can stack sections in a new order for another site. Because the sections are made of ODS parts, every site built from them looks like ODS.

Success: a new marketing page is a list of ODS section parts, each with a layout word and a frame word. Changing a layout is a one-word change, and the content stays the same. Every layout and motion in the inventory is either built, or listed below with the reason it is left out.

## Goals

- Cover the section types in the inventory with parts or case options, in every layout the six sites use.
- Cover the 17 motions, except the ones left out on purpose (see "Left out").
- Let sections stack in any order: frame, tone and motion work on any section.
- A case per section type, each option with a "use when" line, so agents and people pick the right layout.
- Page recipes that show whole pages, including stackings like the seven sites, without naming them.

## Non-goals

- Changing the seven live sites. Moving them onto these parts is later work, one site at a time.
- A page builder fed by data. Pages are written as parts.
- Native versions. These are web parts. Native rows say there is no native match, as `SiteHeader` and `SiteFooter` do today.
- App screens. This is the `site` surface only.

## Anti-goals

This fails even if it works when:

- A part breaks a site that already uses `SiteHeader`, `SiteFooter`, `Accordion`, `SectionIntro` or `NumberedRow`.
- A section only looks right with one site's content, so it cannot be reused.
- Motion runs for a reader who asked for less motion, or something moves by itself with no way to stop it.
- A site needs GSAP, Lenis or Framer Motion to get the look.

## Constraints

These held for every earlier batch and hold here:

- No new dependency. Motion is CSS, plus `IntersectionObserver` where CSS cannot do it.
- No new color token. Glows and accents use the theme colors, so the four brand themes work.
- Released markup stays byte-identical when the new props are not used.
- The same classes work in Tailwind v3 and v4.
- Every pointer action has a keyboard way.
- Every motion uses `useReducedMotion` or `motion-reduce:` and is off for a reader who asks.
- A row in `native/mapping.js` for each new file.
- Case text: plain words, short sentences, no em dashes. Examples are for the made-up Acme and Dana Lee. Product names never appear in what is published.
- The owner reviews each batch before it is merged or released: rule text, each new part in light and dark, each option with its "use when" line.

## Approaches

1. **Section parts with a `layout` choice. Picked by the owner.** One part per section type takes the same content in every layout. Shared props for frame, tone and motion work on any section. Released parts are extended where they exist. Costs the most up front, and part names are hard to change after release.
2. **Case examples only.** No new API, quick to make. Each site copies the example and the copies drift apart, which is how things are today.
3. **One page builder fed by a list.** Quickest to stack, but rigid once a page needs something special.

## The design

### How a page is written

```tsx
<SiteHeader surface="glass" linksAlign="center" ... />
<main>
  <Hero layout="centered" media={<Figure ... />} mediaPlacement="below" />
  <SiteSection frame="panel" reveal>
    <SectionIntro layout="beside" name="About" statement="..." />
  </SiteSection>
  <SiteSection>
    <CardGrid columns={3}>
      <Card look="box" title="..." body="..." />
    </CardGrid>
  </SiteSection>
  <SiteSection>
    <SectionIntro layout="beside" name="Questions">
      <Accordion look="boxed" icon="plus" grow items={[...]} />
    </SectionIntro>
  </SiteSection>
</main>
<SiteFooter closing={<Closing ... />} largeName linkMotion="roll" ... />
```

Every section sits in a `SiteSection`. The section part inside it chooses the layout. `SiteSection` chooses the frame, tone, glow and motion.

### Shared: `SiteSection` (new)

One wrapper for every section. Props:

| Prop | Values | Covers |
|---|---|---|
| `frame` | `open` (default), `panel`, `rails` | Inset panels (rounded, 8px from the window edge), open page, hairline rails on each side and between sections |
| `tone` | `page` (default), `inverse` | A dark section on a light page, made by putting the theme's `.dark` class on the section. On a page already in dark mode it looks like the page. Owner's call: dark on light only, so no theme file changes |
| `toneTurn` | boolean | The section turns from `page` to `inverse` when its top reaches 25% from the top of the window (motion 5), and turns back on the way up. The header follows (see `SiteHeader`) |
| `glow` | `none`, `soft`, `rings` | A slow drifting glow in the theme accent, or dashed rings (motion 10) |
| `reveal` | boolean | Children marked with `data-reveal` fade and rise in, one after another (motion 6) |
| `fadeUnderHeader` | boolean | Content blurs and fades as it rises under the header (motion 3) |
| `underHeader` | boolean | The section starts under the header, so its color, glow or panel shows behind a `clear` or `clear-until-scrolled` bar. It pulls the section up by the header's height and adds the same height as top padding. It must sit directly under the bar: put it first in a `PageShell` with `sections`, not inside the padding of a plain `PageShell`. Added in batch 2, in place of `Hero overlay` |
| `spacing` | `section` (default), `none` | `none` drops the section's own top and bottom padding, for a section that is one window-height `Hero`. It also sets `--os-hero-inset` (0px, or 1rem in a panel) so the hero can fill the window exactly. In a panel, `none` adds `py-2` so the 8px inset shows on every side, as on oneSlash. Added in batch 2 |
| `id`, `aria-labelledby` | | Anchor links and a landmark name |

`reveal` uses one `IntersectionObserver` per section. `fadeUnderHeader` uses CSS scroll-driven animation where the browser has it, and does nothing where it does not. Both are off with reduced motion.

Changes made in batch 4:

- **`toneTurn` turns by position, not by an observer.** The section turns when its top is at or above 25% of the window height, as oneslash.io does. One scroll and resize read per frame decides it. An `IntersectionObserver` missed jump scrolls and ignored its margin inside a cross-origin frame, such as an artifact. The tone is kept in React state, not toggled on the DOM, so a re-render does not drop it.
- **It eases over 600ms, not 800ms.** There is no 800ms token and the batch adds none. The curve is `ease-section`. With reduced motion the tone still changes, at once.
- **The section tells the header with a window event, `os-tone-change`.** See `SiteHeader`.
- **`fadeUnderHeader` keys on the bottom edge of each block.** It fades the section's direct children. A block is sharp until its bottom edge is 160px from the top of the window, and is fully faded at 60px. oneslash.io starts from the block's top edge, which would blur a tall grid a reader is still reading. A short block fades about as on oneslash.io, so the look differs slightly on tall blocks.
- **`toneTurn` and `fadeUnderHeader` are not used on the first section under the header**, as the page recipes do. A `toneTurn` section stays dark when it leaves at the top.
- **The fade follows the scroll both ways, and holds its end state once the block has left.** It uses `animation-fill-mode: forwards`, because `both` leaves a filter on every block before its range. Its range is set with the `animation-range-start` and `animation-range-end` properties, since Tailwind v3.4 miscompiles the `animation-range` shorthand and the browser drops it. It runs only where the browser has scroll-driven animation, and not with reduced motion.

### Header: `SiteHeader` (extend)

| New prop | Values | Covers |
|---|---|---|
| `surface` | `solid` (today, default), `glass`, `clear-until-scrolled`, `clear` | Glass bar with blur over the page (motion 1), clear at the top then glass after 8px (motion 2), no bar (oneSlash) |
| `linksAlign` | `start` (today, default), `center` | Links in the middle of the bar |
| `followTone` | boolean | Colors invert over an `inverse` section. The bar reads the tone of the page under its bottom edge, on scroll, on resize and when a `toneTurn` section turns, and moves over 200ms (the slide duration, nearest to oneslash.io's 0.35s). That is for `solid`, `glass` and `clear`. On `clear-until-scrolled` the bar keeps its own 600ms transition and adds color to it |
| `linkMotion` | `none` (default), `roll` | Letters roll on hover (motion 7) |

Links on a phone always go in the menu, as today. Glass is 80% page color with `backdrop-blur`, and a hairline when `surface` is not `clear`.

Changes made in batch 4:

- **`followTone` needs no new markup on released `tone="inverse"` sections.** It reads the `--os-mode` value of the page under its bottom edge.
- **The read skips fixed layers.** The open menu, its scrim, toasts and banners are fixed, so the read looks past them. A fixed section-like element would be skipped too, which is unlikely.
- **The open phone menu does not turn.** Only the bar follows the page.

### Hero: `Hero` (new)

Content: `pill` (a short news line, can be a link), `mark` (a large logo or app icon), `title`, `lede`, `actions`, `note` (the line that removes a doubt), `media`, `foot` (the row at the bottom of a window-height hero, such as an app count and 'Scroll down').

| Prop | Values |
|---|---|
| `layout` | `centered`, `left`, `split` |
| `mediaPlacement` | `below` (default for `centered` and `left`), `beside` (the default for `split`, which keeps its media beside the words). A `CardGrid` of tiles can be the `media`, as on jinhwankim.com |
| `height` | `content` (default), `window` |
| `titleSize` | `page` (default, `text-h3 md:text-h2`, as `PageHeader level={1}`), `display` (`text-h3 md:text-h1`, as oneSlash). Weight stays the theme's 400 |
| `titleMotion` | `none` (default), `rise` |

`Hero` always renders the page's one h1.

Changes made in batch 2, against the first draft of this table:

- **The overlay is `SiteSection underHeader`, not `Hero overlay`.** The section draws the color, glow and panel that show behind the bar, so the section moves under it. The owner's call (a hero that runs under the header) is kept.
- **The lead is `lede`**, as in `Closing` and `PageHeader`.
- **`foot` and `titleSize` are new props.** oneSlash has the foot row and both title sizes.
- **A window-height hero lives in a `SiteSection spacing="none"`.** Its minimum height is `calc(100svh - var(--os-header-offset, 0px) - var(--os-hero-inset, 0px))`. The header offset is the bar's height, which `SiteHeader` publishes. The hero inset comes from the section (0px, or 1rem in a panel). The hero has its own inner padding. The same formula holds with or without `underHeader`. The first draft used a `--os-hero-offset` variable set to 0 under the header. That counted the bar twice and made the hero taller than the window, so it is dropped. On a phone with a long title the hero grows past the window and nothing is cut off.
- **`rise` on first paint.** The server markup puts a CSS keyframe, `os-line-rise` in `tokens.css`, on each line. A title in view rises on first paint with no script and no blink. It runs only with `prefers-reduced-motion: no-preference` and on screen. After hydration, only lines below the fold are marked pending and hidden. They rise when they come into view, as in `SiteSection reveal`. With scripts off, or with reduced motion, every line is shown.
- **A screen reader reads one heading.** Each line is its own mask span with a space between lines, so the h1 reads as one sentence, once. `titleMotion="rise"` takes `title` as an array of lines, and each line rises from behind a mask (motion 4). Lines are the author's, not measured, so no text splitting is needed. Store badges are `actions` content, not a prop.

Released option ids keep their look (owner's call). The released `landing-hero/centered` keeps its id and its left-aligned words, and is retitled 'Words in one column, left'. The new layouts come in as new options, such as `centered-words`, built on `Hero`. The same holds for every released case below: new parts appear in new options, and released examples are not rewritten.

The `landing-hero` rule changes: centered words are allowed when the heading is two lines or less and the lead is three lines or less. The rule against changing heading words on a timer stays.

### Statement: `SectionIntro` (extend)

| New prop | Values | Covers |
|---|---|---|
| `layout` | `stacked` (today, default), `beside`, `centered` | Label in a left column that stays while you scroll, centered intro. In `beside`, `children` go in the right column, so a list or `Accordion` sits beside the label. `SiteSection` makes no columns |
| `quiet` | string | A second line in the quiet text color (Commentify) |
| `titleMotion` | `none`, `rise` | As in `Hero`, with the same first-paint rule. Use it once on a page |
| `nameStyle` | `plain` (default), `pill` | The label as a pill |

### Numbered link rows: `LinkRows` (new)

The numbered rows under the oneSlash statement are a new part, `LinkRows`, not a prop on `NumberedRow`. The oneSlash rows are one line each, a number such as '(01)' and a label with an arrow, in a ruled list. `NumberedRow` is a large article with a heading and body text, so a prop would make one part do two jobs. `NumberedRow` stays as released.

Props: `items` (`label`, `href`, `external`) and `numbered`. The row fills from the edge the pointer came in by (motion 8). From the keyboard, focus fills it from the top. With reduced motion the fill does not slide and the row shows its final state. When the list has an `aria-label`, it is wrapped in a `<nav>` with that name, since a named list of site links is navigation. Without it, the list is a plain `ul`.

### Cards: `Card` (new)

One card for every layout: a grid, the masonry grid, hero tiles and the moving strip. Before this, each case built its plain cards by hand from `Surface`, `Heading` and `Paragraph`.

| Prop | Values |
|---|---|
| `look` | `box` (panel color), `open` (no card color) |
| `wordsAt` | `top` (default), `foot` |
| `picturePlacement` | `top` (default), `foot` |

Content: `icon` or `number`, `picture`, `label` (a small line above the title), `title`, `meta` (a quiet line under the title, such as the client), `body`, `tag` (such as 'Pro'), `locked` (a lock tag with words the author gives, such as 'Password'), `accent` (the card in the accent color), `checks` (a list with checks, for compare cards), `href`.

- `picture` is an image, which keeps its own shape unless `pictureRatio` is set, or a panel of real UI (the demo card).
- With `href`, the whole card is one link named by its title. The picture is not a separate link.
- Hover is ODS's picture grow (motion 14), the same on every site. jinhwankim.com's fade to half is not kept, so all cards behave the same.

`LinkCard` stays as released. Its row with an arrow is a different shape, and released cases use it, including the next card at the end of a project page.

Changes made in batch 3:

- **`Card` brings its own picture grow.** This doc said the grow was already in `LinkCard`. It is not: `LinkCard` changes its fill and nudges its arrow. So `Card` adds the grow, and `LinkCard` stays as released.
- **The picture grows only when the card has `href`.** Motion on hover promises a link, so a card that is not a link stays still. The grow sits behind `motion-safe:`, since the first draft's classes still grew under reduced motion in Tailwind v3.
- **16px from the picture to the words, 8px between lines.** The inventory measured 12px for the first gap, but there is no 12px spacing token. The step after the picture should be larger than the step between lines, so it is 16px (`large`).
- **An accent card sets all its words in the primary text color.** The secondary color is under 4.5:1 on the accent fill in dark mode. The fill is `bg-background-accent200`.
- **An accent card always has the box's corners and padding**, even with `look="open"`. An accent fill with no padding looks broken.
- **A box card that is a link takes `LinkCard`'s hover fill** (`hover:bg-background-accent200`), when it is not the accent card. It gives the same cue as `LinkCard` to a card with no picture.
- **An accent card that is a link has no hover fill.** No accent token is darker than `accent200`, and `accent300` is lighter (white in the default light theme), so the card would fade into the page. The owner ruled this in review.
- **`tag` takes any element**, not only words, since a `Tag` with an icon or a color needs one. Its note says to pass a static `Tag`.

### Card layouts: `CardGrid` (new)

Layout only. The cards inside are `Card`s.

| Prop | Values |
|---|---|
| `columns` | 2, 3, 4. One column on a phone, two on a tablet. In `masonry`, two on a phone |
| `ruled` | boolean. Hairlines between cards, for cards with `look="open"` |
| `layout` | `grid` (default), `masonry` |

- One `accent` card per grid at most. The `feature-grid` limit of six cards stays.
- `masonry` lets each card keep its own height. Cards stay in list order in the page, placed with grid rows that span their height, so a screen reader and the Tab key read across the rows, as the eye does. The spans are measured with `ResizeObserver`. Before the script runs, or without it, the cards sit in a plain grid. No `grid-auto-flow: dense`, which would change the order.
- A grid of two large then four small cards (Q/T bento) is two `CardGrid`s in a row with `ruled`.

Changes made in batch 3:

- **In a grid, cards in one row are the same height.** Each card stretches to the height of its row. Without this, box cards had uneven heights and `wordsAt="foot"` did nothing.
- **Masonry cards are 24px to 31px apart.** The script sets the row gap to 0 once it has measured, and each card spans its height plus 24px in 8px rows. The first draft kept a 24px row gap, which put 24px to 55px between cards.
- **`ruled` works with the `grid` layout only.** Hairlines across rows mean nothing in a masonry.
- **`layout` gains `flow`**, for steps in order. From `lg` the cards sit in one row with an arrow between each; below `lg` they sit in a column with an arrow down. It is for 2 to 4 cards, and `columns` is not used. The arrows are hidden from a screen reader. No part drew arrows, and the `own-agent-setup` `flow` option needs them.

### Feature cards: `feature-grid` options (case only)

Added in batch 3, as a change to this doc. The two card layouts in the inventory get their own options, built from `Card` and `CardGrid`:

- `points`: cards that make a point, read in order. A number or an icon on top, the words at the foot, and one accent card.
- `pictures`: cards with a small picture and a 'Pro' tag where a feature comes with a paid plan, in a ruled grid with no card color.

This fills the case's four options (`cards`, `rows`, `points`, `pictures`), so `MediaRow` gets no option here.

### Words beside a picture: `MediaRow` (new)

`side` (`start`, `end`), `alternate` (sides switch each row when several are stacked), content of title, body, a list of icon rows or one check line, and `media`. Covers the ODS docs principles, the Q/T iPhone section and the `feature-grid` rows option. Two devices with a link between them is a case example built from two `Figure`s, not a prop.

Changes made in batch 3:

- **`alternate` is on `MediaRows`, a wrapper for a stack of rows.** It switches the side of each `MediaRow` placed right inside it. A row that sets its own `side` keeps it.
- **`MediaRow` ships with no case option in this batch.** `feature-grid` has room for two more options, and the two card layouts need them (see `feature-grid`, above). `MediaRow` first appears in the batch 4 page recipes `rails` and `docs`.

### Works with: `LogoRow` (new)

`layout`: `wrap` (logos with names, no boxes), `boxed` (square boxes), `ruled` (one row with hairlines, three across on a phone). The `feature-grid` rule against logos stays, and points here.

### Moving strip: `CardStrip` (new)

A row of cards wider than the page that moves by itself (motion 11). It stops under the pointer and on focus. It has a 'Pause' Button a keyboard can reach. It does not move with reduced motion, and becomes a row that scrolls sideways.

Changes made in batch 4:

- **It is a CSS keyframe, not a frame loop.** The keyframe is `os-strip-move`. It takes 10 seconds a card, about 36px a second at 340px cards with a 16px gap, which matches Scindo's 0.6px a frame.
- **It draws as many copies as the viewport needs, and moves by one set.** The copies are hidden from screen readers and `inert`, so Tab and a screen reader meet each card once. The strip moves by the width of one set, `--os-strip-set`, so a row of three or four cards on a wide screen has no gap. The first draft drew the list twice, which left a gap.
- **Under reduced motion it is a still row that scrolls sideways, with no Pause button.** Nothing moves, so there is nothing to pause. The copies and the button appear after hydration, so in server HTML there are neither. This can shift the layout a little on load.
- **Paused, it is the still row.** 'Pause' takes the keyframe off, and the row scrolls sideways from where it stopped. So Tab and the arrow keys reach every card. 'Play' goes on from the same place.
- **It is named with a required `aria-label`**, like `TabbedPanels` and `LinkRows`.
- **`customer-quotes` keeps its rule against a moving carousel.** `CardStrip` is for cards, not quotes.

### Tabs and panels together: `TabbedPanels` (new)

The design named a `TabbedPanels` part, but none existed. `tabbed-panels` was a case built from `TabsContainer`, `Tab` and `TabPanel`. Batch 4 adds the part. It puts the tabs and their panels together, with `layout="top"` (default) or `layout="side"`. The side layout puts the tabs down the left from `md`, with a row of chips that scrolls sideways on a phone, and the panel beside them. To draw the side list, `TabsContainer` gains `layout: 'top' | 'side'`. Released `TabsContainer` and `Tab` markup stays byte-identical without it. Case examples cannot use `className`, so the layout has to live in a part.

### Steps on a timer: `useAutoAdvance` (new)

A hook that moves through steps on a timer and returns the index, a play and pause toggle, and props that hold the timer on hover and focus. A step shows for at least 6 seconds, so `interval` is raised to 6000 if it is lower. Scindo's 4.5 seconds is raised to 6. The hold ends when the focused element goes away, so removing a focused tab or prompt cannot leave the timer stuck. It is exported from `index.ts` like `useReducedMotion`, with no native row.

### Product at work: `product-demo` options (case only)

These are too tied to their content to be one part. They are new options on the `product-demo` case, built from `TabbedPanels`, `StepList`, `Button` and `Surface`:

- `prompts`: example questions as Buttons that play a scripted answer below.
- `clickable-app`: a still of the app whose sidebar can be clicked, with chips on a phone.
- `steps-beside`: steps on the left, a panel on the right that changes with the step. Changed in batch 4: it is its own case, `product-steps`, with one option, `beside`.

Anything that changes on a timer (motion 13) uses a new `useAutoAdvance` hook that gives a 'Pause' Button, stops on hover and focus, and stops with reduced motion.

Changes made in batch 4:

- **`steps-beside` became the case `product-steps`.** `product-demo` had two options, so it had room for two. With `prompts` and `clickable-app` it is full, and a design case has at most four options. `product-steps` is a new case to review.
- **`clickable-app` is `TabbedPanels layout="side"` in a `Surface`**, with app areas as tabs and released parts in each panel. It has no timer.
- **`prompts` keeps each question to 28 characters and each answer to 220.** `Button` truncates a long label, so a long question would be cut on a 375px phone. An answer plays at oneSlash's timings and ends by 4580ms, under 5 seconds, so it needs no 'Pause'. There is no text field.
- **The `tabbed-panels` rule has a timer exception.** Its rule "Do not change the tab on a timer" allows a product demo with a 'Pause' Button first, each step shown for at least 6 seconds. Its lines "not for a site's sections or an app's areas" and "no tab icon" get the same exception for product demos, and the `product-demo` 'Example' Tag line covers every option, so the published text does not contradict the new options.
- **The `motion-can-stop` rule has a line for `fadeUnderHeader`.** Its rule "Do not tie content to scroll" now allows content that fades as it leaves under the header. The fade is off with reduced motion, and it never hides something the reader still needs.
- **Copied example data is guarded.** Examples cannot import other examples, so the prompts demo in `product-first` and the projects in `work-index` are copies. Node tests check that the copies match their source. To allow this, the released `work-index/masonry` example now exports its `projects` list. That is additive, and one word of its published text changed.

### Product list: `product-cards` option (case only)

`staggered`: two columns at different heights, tall and wide tiles take turns. Built from `Grid` and `LinkCard`.

Changed in batch 3: **`staggered` is built from `Grid` and `Card`, not `LinkCard`.** Each tile is an open `Card` with `href`, and the tiles take turns between a tall (4:5) and a wide (5:4) picture. `LinkCard` crops every picture to 16:9, so the tiles could not take turns. Rows still line up, so a wide tile leaves a gap under it.

### Quotes and setup

`customer-quotes` covers quotes today. Setup gets two new options on `own-agent-setup`: `step-cards` (numbered cards side by side with code to copy) and `flow` (boxes with arrows). Built from released parts.

Changes made in batch 3:

- **Both are built from `Card` and `CardGrid`**, with `CopyField` for the address, not from released parts only.
- **`step-cards` puts one `CopyField` above the numbered cards**, not code in each card. `Card` has no place for a control, and adding one is a design change for the owner to make.
- **`flow` uses the new `CardGrid layout="flow"`** for the arrows (see `CardGrid`).
- **`flow` sits in `PageShell sections` with a `SiteSection`.** In the plain page column, words broke mid-word at 1024px.

### Pricing: `PlanGrid` (new)

| Prop | Values |
|---|---|
| `layout` | `boxes`, `columns` (open columns with hairlines and a very large price) |
| `highlight` | `border`, `raised` |

Each plan: name, price, period, `tag` (such as 'Save 33%'), features, action. The action is optional. The `pricing-section` case gets the `columns` option.

Changes made in batch 3:

- **`raised` uses the elevated fill and the overlay shadow**, the one shadow token, plus a hairline ring in dark mode, where the shadow has no edge. Menu and Drawer do the same.
- **One highlighted plan is the rule, but it is not enforced.** The prop note says so. No other part warns at runtime.
- **`columns` shows the same three plans as `cards`.** The plans test reads both examples.

### Questions: `Accordion` (extend)

| New prop | Values | Covers |
|---|---|---|
| `look` | `ruled` (today, default), `boxed` | Separate boxes |
| `icon` | `chevron` (today, default), `plus` | Plus that turns into a cross |
| `grow` | boolean | The panel grows over 600ms instead of showing at once (motion 9) |

`grow` keeps the panel in the page with `grid-template-rows` from 0fr to 1fr and `inert` while closed, so a closed answer is not read or focused. Heading beside the list is `SectionIntro layout="beside"` with the `Accordion` as its `children`. The `faq` rule against `<details>` stays.

Changes made in batch 3:

- **`grow` takes 600ms, not 500ms.** There is no 500ms duration token, and the batch adds no token. It uses the section duration and the `ease-section` easing.
- **The growing grid sits inside the answer's region, and `hidden` stays on the region.** In Tailwind v3, a `grid` class wins over `[hidden]`, so a closed answer would show. In server HTML and with no script, a closed answer is `hidden`, as without `grow`. Once the script runs it closes by height and is `inert`.
- **A boxed item has `Card`'s box padding** (`p-large md:p-xxlarge`) on the parts that act, so the whole top of a box toggles. The box keeps its fill and corners with no padding of its own. The button takes the top and sides, and the bottom too when closed. The answer takes the sides and bottom, with `Card`'s title-to-body gap above it. The owner picked this in review.
- **The `faq` case gets a `boxed` option**: `SectionIntro layout="beside"` with a boxed `Accordion` that grows, with the plus. It sits in `PageShell sections` with a `SiteSection`, for the same reason as `flow`.

### Closing: `Closing` (new)

`layout`: `band` (today's `page-end` band), `centered`. Content: title, lead, actions, note, `mark`. `glow` comes from `SiteSection`. Can be passed into `SiteFooter`.

### Footer: `SiteFooter` (extend)

| New prop | Covers |
|---|---|
| `closing` | Closing words and a Button inside the footer |
| `largeName` | The brand name very large across the foot. Named `largeLogo` in the first draft; renamed by the owner before release, since it draws the name, not the logo |
| `brandBeside` | Brand, one line and legal links in a column beside the link columns |
| `linkMotion="roll"` | Letters roll on hover (motion 7) |
| `badge` | A small badge next to the brand |

The `site-footer` rule changes: a footer may hold the page's closing words and one Button. It still holds no other heading.

### Project page: `long-form-page` option (case only)

`case-study`: a category label, a large title and a lead, `FactsRow`, one wide `Figure`, then sections that open with `SectionIntro` (a small label over a large statement) and hold one wide `Figure`, two `Figure`s side by side, or two-across demo `Card`s. Decisions are `NumberedRow`s, which are already plain items. It ends with outside links and a `LinkCard` to the next project.

Changed in batch 3: **`case-study` opens with `PageHeader level={1}`, not `Hero`.** Its eyebrow is the category label over the title, and its facts are the `FactsRow`, five across from `md`. `Hero` has no label.

### Work list: `work-index` (new case)

Options: `grid` (`CardGrid` of open `Card`s) and `masonry` (`CardGrid layout="masonry"`). Both can sit under `category-filter` tabs and use `locked` for work behind a password.

Changed in batch 3: **the whole card is the link, named by its title.** On jinhwankim.com only the picture is a link, named by its alt text. ODS keeps one link per card with a name a reader can use. The case's note on what is not built yet says so.

### Hover motion

Card lift, arrow nudge, underline draw and picture grow (motion 14) are already in `LinkCard` and `Link`. `Card` uses the same picture grow.

Changed in batch 3: the picture grow was not in `LinkCard` after all. `Card` adds it, for link cards only (see `Card`).

### Page recipes

Two new cases hold whole pages as options, each made only of the parts above. A design case has at most four options, so the pages are split by what they do. `site-home-page` holds the pages that sell a product: `panels`, `product-first`, `features` and `rails`. `content-home-page` holds the pages that do not sell: `docs` and `portfolio`. The split and the names are the builder's, and the owner may rename them.

| Option | Stacking |
|---|---|
| `panels` | Window-height hero in a panel, statement beside its label, point cards, product list, quotes, questions in boxes, closing inside a footer with a large logo |
| `product-first` | Centered hero with the app below, logo row, statement, moving strip, prompts demo, setup, pricing columns, ruled questions, closing in the footer |
| `features` | Centered hero with a pill and the app, feature cards with pictures, setup card, pricing boxes, centered closing, brand-beside footer |
| `rails` | Rails frame, centered hero with glow, ruled logo row, ruled bento grids, media rows, pricing boxes, closing with glow, one-row footer |
| `docs` | Hero with a large mark, media rows, section links, one-row footer |
| `portfolio` | Hero in a panel with words left and four open `Card` tiles under them, filter tabs, a masonry grid of project cards, no footer. The four tiles use `CardGrid layout="masonry"` so they stay two across on a phone, which is not what masonry is for. This is a deliberate choice and an open call for the owner |

Each says when to use it.

## Left out, and why

| What | Why |
|---|---|
| Heading words that change on a timer (motion 12) | Breaks the released rule. A screen reader reads all the phrases |
| Smooth scroll that replaces the browser's (motion 15) | Needs Lenis. Fights the reader's own scroll settings |
| Arrow keys jump between sections (motion 16) | Stops the keyboard from scrolling in small steps |
| Floating window, tilting icon (motion 17) | Moves without end for decoration. `Hero media` can still hold a still window |
| Gradients of Aaside and Q/T | Become `glow` in theme colors. No new color token |
| jinhwankim.com's picture fade on hover | ODS keeps one picture hover, the grow, so cards behave the same on every site |
| Masonry columns in the page one after another (jinhwankim.com) | Reading order would go down a column, not across the rows |

## Batches

Each batch is its own minor release, after the owner's review.

1. **Top and bottom of every page.** `SiteSection` (frame, tone, glow, reveal), `SiteHeader` (`surface` with all four values, `linksAlign`, `linkMotion`), `SiteFooter` extensions, `Closing`. Header and footer share one letter-roll helper. Builder's call. Cases: `site-header`, `site-footer`, `page-end`.
2. **Openers.** `Heading` gains h1, h2 and h3 sizes from the existing type scale, with no new token (owner's call at the batch 1 review). `Hero` with `titleMotion`, `SiteSection underHeader` and `spacing`, `SectionIntro` layouts, and `LinkRows`. Cases: `landing-hero`, a new `section-statement` case.
3. **Middles.** `Card` first, then `CardGrid` (with `masonry` and `flow`), `MediaRow` and `MediaRows`, `LogoRow`, `PlanGrid`, `Accordion` extensions (`look`, `icon`, `grow`). Cases: `feature-grid` (`points`, `pictures`), new `works-with`, `pricing-section` (`columns`), `faq` (`boxed`), `product-cards` (`staggered`), `own-agent-setup` (`step-cards`, `flow`), new `work-index`, `long-form-page` `case-study`. `MediaRow` has no case option until batch 4.
4. **Moving parts and pages.** `CardStrip` (of `Card`s), `TabbedPanels`, `useAutoAdvance`, `product-demo` options (`prompts`, `clickable-app`) and the new case `product-steps`, `toneTurn`, `SiteHeader followTone`, `fadeUnderHeader`, and the page recipes in two cases, `site-home-page` and `content-home-page`, `portfolio` included. This makes three new cases: 181 in all, seventeen rules and 164 design cases.
5. **Inner pages.** Added on 2026-12-18 with the owner's yes. See [its own design](2026-12-18-inner-pages-design.md).

## Left to the builder

- Exact class names, spacing and type sizes, taken from existing parts.
- Easing: one shared curve close to the oneSlash one, `cubic-bezier(0.625, 0.05, 0, 1)`. It and the keyframes for glow, roll and rise ship through `tokens.css`, `theme.css` or the presets. `index.css` is not in the package's exports, so consumers never load it.
- Test names, stories and visual snapshots, as for earlier parts.
- The browser bundle and MCP server pick up the new parts and cases through the normal build.
