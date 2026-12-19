# Motion design

Date: 2026-12-19. Status: approved by the owner on 2026-12-19. The feel was picked by the owner in a working page, kept beside this file: [2026-12-19-motion-try-out.html](2026-12-19-motion-try-out.html) (the "Hand" choice in all four demos).

## Why

The owner wants motion to be one of the things people know ODS by: every click, touch, swipe, drop and page change answers the person, on phones and on the web, from a button up to a whole page.

Today most ODS motion plays after the action, with a fixed time. Only the Side Pane's handle follows the pointer. The Drawer cannot be swiped closed, the Lightbox waits for a swipe to end, list rows use the browser's plain drag, and nothing links one page to the next.

Success: a person using an ODS app feels that things are in their hand. Nothing they open makes them wait.

## The character: in your hand

1. **What you hold follows you.** A thing you press, drag or swipe moves with the pointer, can be caught while it moves, and keeps your speed when you let go.
2. **What you open is quick and does not bounce.** Menus, popovers, selects, dialogs and pages that open from a card are nearly in place in 0.15 seconds. A drawer or sheet takes 0.2, as picked in the try-out, because it is also a thing you hold.
3. **What both pages share stays still.** Headers, button rows, tab bars and titles do not move in a page change. Only the content moves, and there is never a second copy of a control on the screen.
4. **Things come from where you pressed.** A press gives way under the finger. A menu grows out of its button. A page grows out of its card and goes back into it.
5. **There is always another way.** Every swipe or drag also has a visible button and a key.
6. **Less motion means less motion.** Under the reduced-motion setting a held thing may still follow the finger, but it lands at once, and nothing springs, grows or slides by itself.

Rules 2 and 3 come from the owner's own corrections: the first menu (0.48 s, with a wobble) and the first zoom (0.5 s) were too slow, and a button row that slid with its page looked like two sets of buttons.

## Goals

- The six rules above, written as ODS cases so agents and people follow them.
- One set of named springs, used by every part and given to the native packages.
- The parts in the tables below move this way with no change to the apps that use them.
- Two new parts for page changes, so an app does not build its own.

## Non-goals

- The Slash and Paper styles. They were tried and not picked.
- New looks. Colors, sizes and layouts stay as they are, except the sheet's grab bar and the row's action button named below.
- Scroll effects. The site sections already have theirs.
- Changing the apps that use ODS. They get the new motion when they update.

## Anti-goals

This fails even if it works when:

- Anything the owner did not pick feels slower than before in daily use.
- A swipe does something a person did not mean, or fights page scrolling or the phone's own back swipe.
- An app breaks, or loses a focus, keyboard or drop path it has today, apart from the one named under ItemList.
- Motion stutters on an ordinary phone.

## Constraints

- No new dependency. Only `transform` (or `translate` and `scale`), `opacity` and `clip-path` change while something is animating.
- Works in React 18 and 19, Tailwind v3 and v4, and on a server render.
- Released props keep their meaning. Callbacks fire as often as today and at the point named below.
- Released markup may change only for the parts named in this design. The locked markup tests change only for those parts.
- Native apps keep the system's own controls and gestures (the OS-update rules of the [native design](2026-11-17-native-platforms-design.md)).
- The owner reviews every batch before it is merged or released.
- Case text: plain words, short sentences, no em dashes.

## Approaches

1. **A small motion core inside ODS, used by the parts. Picked as the recommendation.** One spring and one drag helper, about 4 KB, shared by every part. Apps change nothing. Costs: we own and test the gesture code.
2. **A library such as Motion or React Spring.** Less code to own. Adds a dependency to every app, a bigger download and a second way of doing things next to the system's CSS motion.
3. **CSS only.** The smallest. It cannot follow a finger or keep its speed, which is the whole character.

## The design

### Springs

New tokens in `designTokens.js` under `motion.spring`, each a stiffness and a damping with a mass of 1. The values are the ones in the try-out the owner approved.

| Name | Stiffness, damping | For |
|---|---|---|
| `press` | 420, 17 | A pressed thing coming back. A small overshoot |
| `switch` | 520, 30 | A switch's knob |
| `settle` | 380, 27 | A row or a toast landing after a drag |
| `sheet` | 260, 26 | A drawer or a sheet |
| `slide` | 420, 39 | Pages side by side |
| `zoom` | 900, 57 | A page opening from its card |
| `open` | 2200, 84 | Menus, popovers and select lists |

The build writes each one three ways: a CSS `--os-spring-<name>` easing made with `linear()` and its `--os-spring-<name>-duration`, for motion that starts from rest; a number pair for the parts' own code; and the same pair for Swift, Kotlin and `tokens.json`. `--os-duration-*` and `--os-ease-*` stay as they are. Compose asks for a damping ratio, so the Kotlin value is `damping / (2 × √stiffness)`. A browser without `linear()` gets the closest existing easing through `@supports`.

### The core (internal, not exported)

- `internal/spring.ts`: runs a value to a target from any place and speed, and can be stopped and started again. Lands at once under reduced motion.
- `internal/drag.ts`: pointer drag for mouse, touch and pen. It starts after 6px, keeps one axis and gives up when the person is scrolling. It reports speed from the last 90ms, cancels cleanly, and stops the click that follows a drag. A sideways touch that starts within 24px of the window's edge is left to the phone's own back swipe.
- `prefersReducedMotion` from [the held fix](https://github.com/oneSlash-app/design-system/pull/143) is shared by both.

### When the app decides

Drawer, ItemList and `Pager` are controlled: the app decides what happens. They share one contract.

- The callback fires once, on release, whether the person swiped or pressed the button.
- When the app's change arrives, the thing goes the rest of the way from where it is, at the speed it was thrown.
- If no change has arrived 0.1 seconds after the release, it springs back to where it started. So a Drawer is back in place under an "unsaved changes" question.
- A change that comes later still works: the thing then goes from its resting place, as if a button had been pressed.

Values that change on every frame are written straight to the element's style, not through React state. The server draws the resting state.

### Press and open

| Part | Now | New |
|---|---|---|
| Button, IconButton, MenuItem, Tag | Shrinks to 97% around its center | Shrinks under the point pressed, leans with the finger by up to 9px on Button and IconButton, and springs back. The press adds to any position the app gave the control and never replaces it. The shrink is 93% up to 120px wide and eases to 98% for wide rows, so a full-width Button does not lurch. From the keyboard it shrinks around the center |
| Card, LinkCard and LinkRows with a link | Nothing on press | The same press, at 98%, with no lean |
| Switch | Click only | Can also be dragged. The change fires once, on release, as a click does today |
| Popover, Select, PeoplePicker | Fade and scale, 100 to 150ms | `open` spring, from half size, out of the point pressed (the trigger's center from the keyboard). A list as wide as its field grows in height only, so its text does not stretch sideways |
| Modal, SearchDialog, Tooltip | Fade and small scale, 150ms | No change. They already follow rule 2 |
| Tabs and SegmentedControl | The pill slides in 200ms | No change, plus the held reduced-motion fix |

A loading or disabled control does not move, as today. A press that turns into a scroll lets go at once. Text fields, checkboxes and radios do not change.

### Hold, swipe and drop

| Part | New |
|---|---|
| Drawer | The header can be dragged toward the side the panel came from. Let go past 45% of the panel, or flick, and it calls `onClose`. A bottom sheet shows a small grab bar below md. Opening and closing use `sheet`, and it stays on the page until it has finished leaving. The spring passes its stop by a few pixels, so the panel's color reaches past the window's edge and no gap shows |
| Toaster | A toast can be swiped sideways to dismiss, by touch or pen. The others slide up to close the gap. Its timer is paused while it is held |
| ItemList, `onReorder` | Dragging the handle lifts the row, the others make room as it passes, and it lands with your speed. It works by touch for the first time. Near the edge of a scrolling list, the list scrolls. `onReorder` is called once, on release. Keyboard moves slide the same way. A row dragged by its handle can no longer be dropped on a folder. Dragging it by its body still does that |
| ItemList, new `rowAction` | `{ label, icon, onAction }`: draws a small button at the end of each row, and the same action by swiping the row by touch or pen. `onAction(id)` is called on release. When the app takes the row out of `items`, the row leaves the way it was thrown and the others close the gap. Not drawn unless it is passed |
| DropZone, Composer | When a file is dragged over, the box swells by 1% and its icon lifts. On a drop it settles back. A refused file makes no extra movement: the error text says it |
| Lightbox | The picture follows the finger and the next one comes in beside it. A 40px swipe still steps, as today. The buttons, the title and the caption stay still. At an end it stretches a little and comes back. The video rules stay |

Dragging a row by its body with a mouse stays as it is today, the browser's own drag, because that is how a row is dropped on a folder (`MenuItem` with `onDropItem`). Only the handle uses the new drag.

Left out from the try-out: the page behind a sheet does not step back. The Drawer sits inside the app's page, so shrinking the page would shrink the Drawer too. The scrim still deepens as the sheet rises.

### Pages and sections

**`Pager`**, a new part for things side by side: projects, months, steps, records.

```tsx
<Pager index={i} onIndexChange={setI} count={projects.length} getLabel={(i) => projects[i].name}
  renderPage={(i) => <Project {...projects[i]} />} />
```

- It draws the current page, and the next one only while it moves. Pages slide with the finger by touch or pen, or by changing `index`, so the app's own Previous and Next buttons work it.
- It draws no buttons. The app puts them outside the `Pager`, so they cannot move. The docs and the case show this.
- A swipe past 42% of the width, or a flick, goes one page. `onIndexChange` is called on release.
- Focus stays on the button pressed. The new page's name and place ("Field Notes, 3 of 4") are read out. The leaving page cannot be focused.
- While it slides, the `Pager` is as tall as the taller of the two pages. Then it takes the new page's height at once.
- A swipe that starts in something that scrolls sideways (a table, a code block, a strip), a slider or a text field belongs to that thing.

**`OpenFrom`**, a new part for a list that opens into a page in the same screen.

```tsx
<OpenFrom openId={openId} list={<Cards />} page={openId && <Project id={openId} />} />
```

- The page grows out of the list item marked `data-open-id={id}` and closes back into it, with the `zoom` spring. If that item is not on the screen, the page fades in.
- It has no scroller of its own. It works with whatever scrolls around it, the window or a panel. A page opens at its top, and closing puts the scroll back where it was.
- The list stays mounted while the page is open, hidden and not focusable, so its state is kept. Focus goes to the page's first heading on opening, and back to the item on closing.

Both are for pages that live in one screen. **Moving between real addresses** (Next.js routes) needs the browser's view transitions, which freeze the screen until the new page is ready. That can break "nothing makes them wait" on a slow page, so batch 3 starts with a short test in the docs site. If it holds, it ships as a small helper that skips the motion when the next page takes longer than 0.2 seconds to be ready. If not, it is left out and the owner is told.

**Result, 2026-12-19: left out.** On the docs site a page that took 0.6 seconds froze the screen for 0.215 seconds in Chromium and 0.262 in WebKit, and then showed no motion. The browser also moves the whole window, so buttons and the site header slide too.

**Parts that use the same slide:** Lightbox; Calendar (the days slide, the month name and arrows stay still); TabbedPanels (with tabs on top, the panel slides toward the tab picked, and can be swiped). When TabbedPanels steps by itself, or has its tabs at the side, panels swap as they do today. `TabPanel` used on its own does not change.

### Native

The system already gives sheets, lists, menus and page changes this character, so ODS adds no gestures there. It adds:

- `ODSSpring` (Swift) and `OdsSpring` (Kotlin), the seven springs, for an app's own content.
- A table in the native guide of which system feedback goes with which moment: a light tap when a dragged row passes another, a success or error tap for a result, nothing for an ordinary press. It uses `sensoryFeedback` on Apple and `performHapticFeedback` on Android.
- The six rules in words for each platform.

The web gets no vibration. iPhones do not allow it, and it would feel different on each phone.

### Cases

- New rule `motion-in-your-hand`: the six rules, each with what to do and not do.
- Updated rule `motion-can-stop`: a held thing may follow the finger under reduced motion.
- New cases: `step-between-records` (buttons with `Pager`, or plain links) and `open-from-a-card` (`OpenFrom`, a Drawer, or a new page).
- Updated cases: `list-order`, `archived-item`, `side-pane`, `image-viewer`, `move-to-folder`.

## Batches

Each is its own release, with a review page the owner can press and swipe on a phone, in light and dark. The docs site pages for a batch follow its release.

1. **2.44.0, press and open.** Springs, the core, the held reduced-motion fix, the press and open table, the two rules.
2. **2.45.0, hold, swipe and drop.** The hold table and its cases.
3. **2.46.0, pages and sections.** The route test, `Pager`, `OpenFrom`, Lightbox, Calendar, TabbedPanels and their cases.
4. **2.47.0, native.** The springs, the feedback table and the guides.

## How it is checked

- Unit tests for the spring and the drag: landing, catching, flicking, cancelling, the click after a drag, reduced motion.
- Browser tests for each row of the tables by mouse, touch and keyboard, including "the app says no" and an interrupted move. They run in Chrome and in WebKit, Safari's engine, which the project does not test today.
- Tests of the spring numbers for rule 2: `open` and `zoom` are 95% in place within 0.15 seconds and never pass their stop by more than 1%.
- Visual snapshots of resting states change only for the grab bar.
- A real iPhone is a gate, not an extra. Test browsers cannot show whether a swipe fights page scrolling or the back swipe, so no batch is released before the owner has tried its review page on one.

## Left to the builder

File layout, names inside the core, how a row's neighbors are measured, and how the CSS springs are sampled.
