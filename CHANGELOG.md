# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

## [2.48.1] - 2026-12-31

### Changed

- The `chart` case: the `stacked` option counts Month by week, in four bars, and gains the rule to keep stacked bars to 14 or fewer. Daily bars for a month were too thin on a phone to tell the sources apart. `BarChart` is unchanged.

## [2.48.0] - 2026-12-31

### Added

- `BarChart`: `labels` with two to four `series` stacks several sources in one column. A list under the plot names each source with its total, and a day with a source missing draws no bar. The fills differ by pattern, not by color.
- The `chart` case has a third option, `stacked`. The case now allows stacked bars for that option only.

### Changed

- `BarChartProps` is now a type with two shapes, so an interface can no longer `extends` it. Use `type X = BarChartProps & { ... }`.

## [2.47.2] - 2026-12-24

### Fixed

- `SiteHeader`: below `md`, a bar with no Menu IconButton (no `links`, no `actions` and no `sectionLinks`) now starts 16px in, not 8px. The 8px is right for the IconButton, which has its own padding, but it put a brand with no button beside it too close to the edge of the window, and out of line with the `nav` row under it. A bar with a Menu, and every bar from `md`, is unchanged.

## [2.47.1] - 2026-12-19

### Changed

- `ItemList`: each row is memoized. Choosing another row, or any other update, renders only the rows that changed. On a list of 2000 rows that can be reordered, one update takes about 5 ms, from 34 to 46 ms. Nothing in how the list looks or behaves changes. To keep it when you use `rowAction`, pass its `icon` as a component (`Archive`), not as a new element on every render.

## [2.47.0] - 2026-12-19

### Added

- `MenuItem`: `icon` also takes an icon component, such as `Pencil` from `lucide-react`. It is sized and colored like a named icon, and only that icon is bundled. `iconRight` takes a component or an element too.
- `SearchDialog`: a result takes `icon`, an icon component or an element. It wins over `iconName`.

### Changed

- Every case example now imports its icons from `lucide-react` and passes them as components. None passes an icon name. Code copied from an example no longer loads the whole icon set. A new test keeps it that way.

## [2.46.1] - 2026-12-19

### Fixed

- `NumberedRow` with `proof` broke the build of a page that renders it on the server, since 2.45.0. Next.js said "Functions cannot be passed directly to Client Components". It now hands its check icon over as an element.
- `Breadcrumb` had the same fault for its separator when rendered on the server. Fixed the same way.
- A new test fails when a part that can run on the server hands an icon component to another part.

## [2.46.0] - 2026-12-19

A smaller package. Apps that follow the README need no change.

### Changed

- **The built files use ES2020 syntax**, such as `?.` and `??`, in place of ES5 with helper functions. Each part is 8 to 14% smaller: `Button` is 4.5 KB gzip, from 5.1. An app that sets `transpilePackages: ["oneslash-design-system"]`, as the README says, still compiles the package for its own browsers. An app without it that must run in a browser from before 2020 has to add it.
- `package.json` has a `sideEffects` field. A bundler can now drop the parts an app does not use when it imports from `oneslash-design-system` itself. One helper imported that way is 4.4 KB gzip, from 202 KB.

### Removed

- `dist/stories` is no longer in the package: 208 files that apps could not import. The package is 1202 files, from 1410.

## [2.45.0] - 2026-12-19

Fixes from a review of speed and stability. Apps get them with no change to their code, apart from the scan glob below.

### Changed

- **Tailwind v3 apps: change the scan glob** to `./node_modules/oneslash-design-system/dist/{components,internal}/**/*.{js,jsx}`. The old glob, `dist/**/*.{js,jsx}`, also read the two large files in `dist/browser`, which added 20 to 40 seconds to each CSS build. Add `dist/cases/**/*.jsx` if you import the case examples. Tailwind v4 needs no change.
- `Pagination`, `SearchDialog`, `LinkCard`, `NumberedRow` and `Alert` import their own icons. They no longer load the whole icon set to draw one or two icons.
- `Card` `icon`, `Tab` `decoIcon` and `TabbedPanels` `decoIcon` also take an icon component (`Flag` from `lucide-react`) or an element. A name still works.
- `ItemList` with `onReorder` or `rowAction` does less work on each render. With 2000 rows, choosing a row takes about a quarter less time.
- Five case examples pass icon components in place of names. They look the same.

### Fixed

- React 18: five examples dropped their server HTML while hydrating and logged "This Suspense boundary received an update before it finished hydrating". None does now.
- A `Button` taken out of the page while held no longer animates for a second after the pointer lifts.
- `Alert` no longer calls `onClose` after it was unmounted while closing.
- The type files of `Button`, `IconButton` and `SourceCard` no longer depend on the order the source files are read in. A new test checks this for every part.

### Internal

- CI runs the interaction tests in a browser on every pull request and before every release.
- `docs/performance-review-2026-12-19.md` holds the review, its numbers and the scripts that repeat them.

## [2.44.0] - 2026-12-19

Motion that answers the hand. What you press gives way and springs back, what you hold follows you and keeps your speed, what you open is quick, and pages slide or grow out of their card. Apps get most of this with no change to their code.

### Added

- `Pager`: pages side by side, such as projects or records. A page follows a finger or a pen, and slides when `index` changes. It reads out the new name and place, and draws no buttons, so the app's own Previous and Next stay still and keep focus.
- `OpenFrom`: a list whose items open into a page in the same screen. The page grows out of its item and closes back into it. `OpenItem` marks an item and opens a `Card` with an `href` here instead of following its link. The list keeps its state, its scroll place and its focus.
- `ItemList`: `rowAction` (`label`, `icon`, `onAction`) draws a small button at the end of each row, and a swipe of the row by touch or pen does the same.
- Seven springs: `motion.spring` in the tokens, `--os-spring-<name>` and `--os-spring-<name>-duration` in CSS, `spring` in `tokens.json`, `ODSSpring` in Swift and `OdsSpring` in Kotlin. The names are `press`, `switch`, `settle`, `sheet`, `slide`, `zoom` and `open`. A browser without `linear()` gets the nearest plain easing.
- `Switch`: the knob can be dragged or flicked. `onChange` is called once, on release. If the parent does not change `checked` within 0.1 seconds, the knob goes back. A later change still moves it.
- `Card` with an `href`, `LinkCard` and `LinkRows` give way a little when pressed.
- Rule `motion-in-your-hand`. New cases 'Step between records' (`pager`, `links`) and 'Open from a card' (`grow`, `drawer`, `page`). New case option 'Archived item' `away`.
- The native guide has a Motion section: the six rules, the springs and which touch feedback goes with which moment.

### Changed

- `Button`, `IconButton`, `MenuItem` and `Tag` shrink around the point pressed and spring back. `Button` and `IconButton` also lean with the pointer, by 9px at most. The motion adds to a position your app gave the control. It starts once the page's script has loaded. It is marked by a `data-os-press` attribute in place of the `active:scale-[0.97]` class.
- A button that is `focusableWhenDisabled` no longer moves when pressed.
- `Popover` grows from half its size, out of the point pressed, or out of the trigger's center from a key. `Select` and `PeoplePicker` lists grow in height only. All are in place in about 0.1 seconds. In a Tailwind v4 app they now grow. Before, they only faded.
- `Drawer`: the header can be dragged or flicked toward the side the panel came from, which calls `onClose` once. If `isOpen` stays true, the panel goes back. A bottom sheet shows a small grab bar below md. It stays on the page until it has finished leaving, which takes about 0.1 seconds longer than before.
- `Toaster`: a toast can be swiped away by touch or pen, its timer waits while it is held, and the others close the gap.
- `ItemList` with `onReorder`: the handle drags by mouse, touch or pen, the other rows make room, and the list scrolls near its edge. `onReorder` is still called once for a drop. A row dragged by its handle can no longer be dropped on a folder. Dragging it by its body still does that.
- `Lightbox`: the picture follows the finger with the next one beside it. The arrows, the title and the caption stay still.
- `TabbedPanels` with `layout="top"`: the panel slides toward the tab picked and can be swiped. When the steps play by themselves, or with `layout="side"`, panels swap as before.
- `Calendar`: the days slide when the month changes.
- `DropZone` and `Composer`: the box swells by 1% while files are held over it.
- Rule `motion-can-stop`: a held thing may still follow the finger under reduced motion.
- Cases 'List order', 'Side pane', 'Image viewer' and 'Move to a folder' say how the parts now move.

### Fixed

- `TabsContainer`, `TabbedPanels` and `SegmentedControl`: with reduced motion, a row too wide for its space jumps to the picked item. Before, it still glided sideways.

## [2.43.0] - 2026-12-19

Site sections, batch 5: inner pages. Layouts for a blog, a post, a changelog, a comparison, guides and legal text, and a new support page. Released markup is unchanged when the new props are not used.

### Added

- `Card`: `picturePlacement="start"` is a lead card. From md the picture sits beside the words in two equal columns, and above them on a phone, with a larger title and body.
- `PageShell`: `asideSide` (`end`, `start`). `start` puts the `aside` on the left, and before the page in Tab order.
- `OnThisPage`: `layout` (`column`, `row`). `row` is one line of links that sticks under the header at every width and scrolls sideways inside itself. It gives each heading a scroll margin, so a link lands below the row.
- `TableCell` and `TableHeaderCell`: `highlighted` fills a whole column. Pass false on the cells that can lose the fill, so the change fades. It does not fade under reduced motion.
- New case options: 'Blog index' `lead`, 'Long-form page' `with-posts`, 'Page end' `newer-older`, 'Changelog' `month-row`, 'Comparison with another product' `highlight`, 'Section index' `pictures` and 'Legal page' `plain`. New case 'Support page' (`questions`).

### Changed

- Case 'On this page': a few short labels, such as months, may sit in one sticky row.
- Case 'Newsletter sign-up': `section` may also come before `newer-older`.
- Case 'Page end': use only one of its options on a page.

## [2.42.1] - 2026-12-18

Side tabs tell screen readers which way they run, and the sample company names are made up.

### Fixed

- `TabsContainer` and `TabbedPanels` with `layout="side"`: from md, the tablist has `aria-orientation="vertical"`, so screen readers say the tabs run up and down. Below md, and in `top`, it stays a row with no attribute. The server renders no attribute; the browser adds it once it knows the width.
- Examples no longer use names that real companies use. 'Northwind' is now 'Plumvale' and 'Lumen Labs' is now 'Tindrel Labs', in the cases 'Data table page', 'Bulk actions', 'Collapsible search', 'Customer quotes', 'Comparison page', 'Connect a tool server', 'Tools of a tool server' and 'Site home page', and in the stories. The comparison sources now point to `plumvale.example`. 'Collapsible search' searches for "plum" instead of "north", so it still finds two invoices, and its 'Northstar Dental' is now 'Plumridge Dental'.

## [2.42.0] - 2026-12-18

Site sections, batch 4: the moving parts and whole pages. A row of cards that moves, tabs that sit on top or down the side, sections that turn dark as you reach them, a header that follows the tone under it, and two page recipes. Released markup is unchanged when the new props are not used.

### Added

- `CardStrip`: a row of cards that moves on its own, with a Pause button as the first Tab stop. It needs an `aria-label`. It renders as many copies as the width needs and moves by one set; the copies are hidden from screen readers and Tab. Paused, it is a still row you can scroll, so a keyboard reaches every card. With reduced motion it is a still row with no button.
- `TabbedPanels`: tabs and their panels in one part, with `layout` (`top`, `side`), `selected` and `onSelect`. `TabsContainer` gains `layout` (`top`, `side`); `side` is a column from md, with all four arrow keys.
- `useAutoAdvance(count, { interval, paused })`: moves a step along every 6 seconds or more, holds on hover and focus, and starts paused under reduced motion. Exported with its `AutoAdvanceOptions` and `AutoAdvanceHold` types.
- `SiteSection`: `toneTurn` turns the section dark when its top reaches 25% of the window, over 600ms, and sends an `os-tone-change` event. `fadeUnderHeader` blurs and fades a block as its bottom edge passes under the header, in browsers with scroll timelines.
- `SiteHeader`: `followTone` turns the bar dark or light to match the section under it.
- New case options: 'Product demo on a site' `prompts` and `clickable-app`. New cases 'Product steps' (`beside`), 'Site home page' (`panels`, `product-first`, `features`, `rails`) and 'Content home page' (`docs`, `portfolio`).

### Changed

- Case 'Tabbed panels': a product demo may show app areas as side tabs with an icon and a short phrase.
- Case 'Product demo on a site': the 'Example' Tag line covers every demo built from parts.
- Case 'Motion stops for a reader who asks': a block may fade under the header.
- Case 'Work index': the `masonry` example exports its `projects` list.

## [2.41.0] - 2026-12-18

Site sections, batch 3: the middles. Cards and card grids, rows of words beside a picture, logo rows, plan grids, and questions in boxes that grow open. Released markup is unchanged when the new props are not used.

### Added

- `Card`: `look` (`box`, `open`), `wordsAt` (`top`, `foot`), `picturePlacement` (`top`, `foot`), `icon` or `number`, `picture` with `pictureRatio`, `label`, `title`, `meta`, `body`, `tag`, `locked`, `accent`, `checks`, `headingLevel`. With `href` the whole card is one link named by its title, and its picture grows on hover unless the reader asks for less motion.
- `CardGrid`: `columns` (2, 3, 4), `ruled`, and `layout` (`grid`, `masonry`, `flow`). Masonry keeps list order and is a plain grid until the script measures. Flow draws arrows between two to four cards; screen readers skip the arrows.
- `MediaRow` and `MediaRows`: words beside a picture, with icon rows or a check line. `side` (`start`, `end`); `MediaRows alternate` swaps every second row.
- `LogoRow`: `layout` (`wrap`, `boxed`, `ruled`). Logos are hidden from screen readers; the name is the text.
- `PlanGrid`: `layout` (`boxes`, `columns`) and `highlight` (`border`, `raised`) for one plan.
- `Accordion`: `look` (`ruled`, `boxed`), `icon` (`chevron`, `plus`) and `grow`. A growing answer opens over the section duration; a closed one stays out of reach of Tab and screen readers, with or without the script.
- New case options: 'Feature grid' `points` and `pictures`, 'Product cards' `staggered`, 'FAQ' `boxed`, 'Pricing section' `columns`, 'Own agent setup' `step-cards` and `flow`, 'Long-form page' `case-study`. New cases 'Works with' (`wrap`, `boxed`, `ruled`) and 'Work index' (`grid`, `masonry`).

### Changed

- Case 'Feature grid': a grid of logos points to 'Works with'.
- Case 'FAQ': short answers stay open; boxes are for answers too long to show at once.
- Case 'Long-form page': `article` is for posts, and case studies told mostly in words.

## [2.40.0] - 2026-12-17

Site sections, batch 2: the openers. A hero for the top of a page, three ways to open a section, and link rows whose fill follows the pointer. Released markup is unchanged when the new props are not used.

### Added

- `Hero`: the opening words of a page. `layout` (`centered`, `left`, `split`), `title` as a string or lines, `titleSize` (`page`, `display`), `titleMotion="rise"`, `pill`, `mark`, `lede`, `actions`, `note`, `media` with `mediaPlacement`, `height` (`content`, `window`) and `foot`. A rising title is drawn by CSS on the first paint, so a server-rendered title never blinks.
- `LinkRows`: full-width link rows, numbered or not. On hover the fill slides in from the edge the pointer came in by. With an `aria-label` the list is a named `nav`.
- `SectionIntro`: `layout` (`stacked`, `beside`, `centered`), `nameStyle="pill"`, `statement` as lines, `quiet` and `titleMotion`.
- `SiteSection`: `underHeader`, so the first section runs under a glass or clear bar, and `spacing="none"` for a window-tall hero.
- `PageShell`: `sections`, a bare `main` with no column or padding, for pages built from `SiteSection`s.
- `Heading`: sizes `h1`, `h2` and `h3`.
- The keyframe `os-line-rise`.
- New case options: 'Landing hero' `centered-words` and `window`. New case 'Section statement' with `stacked`, `beside` and `centered`.

### Changed

- `SiteHeader` sets `--os-header-offset` before the first paint.
- Case 'Landing hero': `centered` is titled 'Words in one column, left'. Words may be centered when the heading is two lines or less and the lede three or less. A title may rise in once.

## [2.39.0] - 2026-12-17

Site sections, batch 1: the top and bottom of every page. A glass header, sections with a frame, tone, glow and fade-in, a closing that can sit in the footer, and footer links whose letters roll. Released markup is unchanged when the new props are not used.

### Added

- `SiteSection`: one wrapper for every section of a site page. `frame` (`open`, `panel`, `rails`), `tone` (`page`, `inverse`), `glow` (`none`, `soft`, `rings`) and `reveal`, which fades in children marked `data-reveal` a few at a time. Nothing is hidden before the script runs, when printed, or for a reader who asks for less motion.
- `Closing`: the last words and actions of a page. `layout` `band` (the `page-end` band) or `centered`, with `title`, `lede`, `actions`, `note`, `mark` and `headingLevel`.
- `SiteHeader`: `surface` (`solid`, `glass`, `clear-until-scrolled`, `clear`), `linksAlign` (`start`, `center`) and `linkMotion="roll"`, where the letters of a link roll on hover and focus. A page opened partway down shows the glass bar at once.
- `SiteFooter`: `closing`, `largeName` (the brand name very large across the foot), `brandBeside`, `linkMotion="roll"` and `badge`.
- Motion tokens `--os-duration-section` (600ms) and `--os-ease-section`, and the keyframes `os-glow-drift` and `os-rings-turn`.
- New case options: 'Site header' `glass` and `clear-until-scrolled`, 'Site footer' `closing` and `brand-beside`, 'Page end' `centered`.

### Changed

- Case 'Site footer': a footer may hold the page's closing words and one Button, in `closing`. It still holds no other heading.
- Case 'Site header': says when to use each surface, and to keep the top of the page light or dark enough for clear links to read.

## [2.38.0] - 2026-12-16

The MCP server can advise how to design a page or a screen, and show the options of a case in a view. Also rules learned from the Mac and iPhone apps. No part changes.

### Added

- The MCP server has a seventh tool, `show_options`. It takes a case, the option you recommend and why, and shows every option's live example in a view, the recommended one first, in light and dark. The view is an MCP App (`ui://oneslash-design-system/options`), so claude.ai and Claude Desktop show it. Other clients get the options as text.
- The MCP server's instructions and the Claude Code skill can advise someone how to design something: pick the surface, find the cases, recommend one option and say why, then show every option. Where no view shows, the skill builds a page with each example in a frame. Plugin 1.2.0.
- `DESIGN.md`: under a title, toolbar buttons or pinned rows on Apple, use the hard scroll edge effect, with pinned rows in `.safeAreaBar`.
- Case 'Sidebar with sections and counts': show a status icon only when the state needs a look, and say the status in words. On a Mac, leave 24 points free at the right of a section header that closes, for the system's arrow.
- Case 'Agent question': how to build it on Apple and Android.

### Changed

- Case 'Writing suggestion on a draft': an Apple app may offer its own Proofread. Writing Tools are only on devices with Apple Intelligence.
- Radio options on iPhone outside a `Form`: a `Button` row per option, not an inline `Picker`.
- Case 'Message row': the avatar is 24 points on iPhone and iPad too, and 20 on a Mac, where the text is smaller.
- Removed notes about gaps in the Scindo Apple app that are now closed (question, options and plan cards, and the composer placeholder).

## [2.37.1] - 2026-12-12

Bordered buttons on the Mac are easier to read, and a correction to the docs. The web, iOS and Android look the same.

### Fixed

- **Swift package, Mac only:** the label of a `.bordered` or default button under `odsTheme` is at 4.5:1 or more on `background.default` and `background.accent100`, in every theme. It was as low as 3.3:1 in dark (Forest). The button fill is lighter in light mode, darker in dark mode, and grayer.
- `DESIGN.md` gives the right contrast for the clay accent as text in light mode: about 2.3:1, not 1.6:1. The accent changed in 2.36.0. Default is still about 1.6:1. The comment in `DropZone` says the same.

### Notes

- On the Mac, `.foregroundStyle(.tertiary)` is no longer `text.disabled`: macOS fills bordered buttons with that level. For disabled text use `theme.text.disabled`. Shapes filled with `.quaternary` are fainter. iOS is unchanged.
- In dark mode on `background.accent200` and `accent300`, some themes still leave the label below 4.5:1.

## [2.37.0] - 2026-12-12

Web text follows the font size a reader sets in the browser. Web only.

### Changed

- The Tailwind presets and `typography.css` carry text sizes, line heights and letter spacing in rem. They were in px, so a larger browser font size changed the padding and the icons and left the text as it was. At the default size nothing moves. `designTokens.js` and `tokens.json` keep px.
- `TextField`, `Textarea`, `Composer`, `PeoplePicker`, `StatTile`, the charts and the label of a stacked table cell size their lines in rem, so a field grows with its text.
- `Modal` widths are in rem (30, 37.5 and 64), so the actions in its header stay in view with larger text.

### Notes

- An app that sets its own `font-size` on `html` in px, or as a percentage other than 100%, now changes the size of ODS text.

## [2.36.0] - 2026-12-12

Every theme now follows one rule: the primary button carries the brand color, and a selected item is the quiet one.

### Changed

- **Forest: new primary button color.** `accent.main` is `#3A5018` in light (was `#1C2213`, which read as black) and `#B9D283` in dark (was `#E7ECDA`, nearly the same as a selected item). `accent.dark` and `accent.light` match.
- **Clay: stronger primary button in light.** `accent.main` is `#C8873A` (was `#D9B26A`, as light as the secondary button). Its label, `accent.contrast`, is `#1C130A`.
- **Wine: calmer primary button in light.** `accent.main` is `#834463` (was `#8C2668`).
- **Selected items are a little softer in every theme.** In default, `primary.dark` is `#333333` in light (was `#262626`) and `#DFDFDF` in dark (was `#E9E9E9`). In Forest, Clay, Indigo and Wine it also takes the hue of the theme's text.
- **Brand themes tint their grays.** In Forest, Clay, Indigo and Wine, `primary.main`, `primary.light`, `misc.divider`, `actionOutlinedBorder.*`, `action.hover` and `action.selected` take the hue of the theme's page. They were the same gray in every theme. Lines, borders and hover fills are never fainter on the page than before. The build works them out, so a new theme gets them with nothing to pick.
- The same colors change in the Swift package, the Android library and `tokens.json`.

### Added

- The contrast check now covers selected items on every surface, at 3:1.

### To do in your app

- Apple apps on Forest, Clay or Wine: update the `AccentColor` asset to the new `accent.main`. The package cannot set it.

## [2.35.0] - 2026-12-07

Design cases, batch 13: order, moves, long jobs and things that fall behind. Web only.

### Added

- `ItemList` `onReorder`: each row gets a handle. Space or Enter lifts the row, the arrows move it, Space or Enter drops it, and Escape puts it back. The list says each move out loud. `reorderLabels` changes the words. `moveItem(items, from, to)` returns the list in its new order.
- `ItemList` `draggable`: a row can be dragged with the browser's own drag. A drag carries one row.
- `MenuItem` `onDropItem`: the item takes a dropped list row and gets its id. It ignores files, text and links, and shows a fill and a ring while a row is over it.
- `DiffText`: one line of text with the changed words marked. Added words are underlined and removed words are struck through, and a screen reader hears 'Added' and 'Removed'. `diffWords(before, after)` makes the words. `tooLongToDiff(before, after)` says when the two texts are too long to compare word by word.
- `LoadMore`: a Button that loads the next page of a list. With `auto` it presses itself when it comes into view. With `edge="top"` it sits above the first row and the rows in view stay where they are when earlier rows arrive. `failed` and `failedText` show a failure and keep 'Try Again' in view.
- `Message` takes a ref to its root element.
- The rule `motion-can-stop`: motion stops for a reader who asks, and anything that starts by itself can be paused.
- Fifteen design cases: `list-order`, `move-to-folder`, `category-filter`, `linked-item-arrival`, `archived-item`, `draft-suggestion`, `record-summary`, `older-messages`, `long-text-in-a-thread`, `long-job`, `refresh-failure`, `edit-conflict`, `behind-its-source`, `not-ready-option`, `own-agent-setup`.
- Native mapping rows for reorder, a drop target, `diffText` and `loadMore`.

### Changed

- Fourteen released cases gain one line that points to a new case or rule: `product-demo`, `customer-quotes`, `landing-hero`, `tabbed-panels`, `bulk-actions`, `import-checklist`, `load-failure`, `undo-action`, `message-row`, `message-composer`, `master-detail`, `connection-status`, `integrations-list`, `tool-server-connect`. Their examples did not change.

### Notes

- Released parts render as on 2.34.1 when the new props are unused.
- No new dependency and no new color token.

## [2.34.1] - 2026-12-06

A fix for the times in the audit log. Web only.

### Added

- `TimeStamp` `timeZone`: with `absolute` or `written`, prints the time on a named clock, such as `America/Los_Angeles`. Use it when the page says whose clock the times use. Without it, the time is the reader's own, as before.

### Fixed

- `audit-log`: the times read the same on every computer again. Since 2.33.0 they followed the reader's clock, while the page said 'Times are in Pacific Time'. The example now passes `timeZone`, and the rule says to.

## [2.34.0] - 2026-12-06

The two part gaps held from 2.33.0: a people picker, and a table that stacks on a phone. Web only.

### Added

- `PeoplePicker`: a field that suggests people as you type and holds each person picked as a chip. Focus stays in the field. The arrows move through the list, Enter picks, Backspace in an empty field moves to the last chip, and a second press removes it. A person with `unavailable` shows in the list with the reason and cannot be picked. With `allowEmail`, an address that matches no one becomes a chip too, and a paste of several addresses makes a chip for each.
- `TableContainer` `stackOnPhone`: under 640px each row becomes a block, one cell under the other, and the header row is hidden from the screen and still read. Every table role stays. Without the prop a table is the same as before.
- `TableCell` `label`: the column's name, drawn before the value in a stacked row. A screen reader does not read it twice.
- `TableCell` `lead`: the cell stays at the start of a stacked row, such as a logo or an icon, and the other cells stack beside it.

### Changed

- `share-dialog`: the name field is a `PeoplePicker`. People are picked first and 'Add' adds them all at the level in the Select. A person who has access shows as 'Has access' and cannot be picked twice. Text left in the field is a problem under the field.
- These lists stack on a phone and no longer scroll sideways or squeeze: `api-keys`, `members-list`, `integrations-list` (both options), `confirm-destructive-action` 'In the row', `overflow-menu` 'On a row', `invite-member` (both options), `tool-server-connect` (both options), `connection-status` 'On a row', `agent-memory`, `agent-permissions` 'Per tool', `tool-server-tools` 'Per tool'. On a wide window they look the same as before.
- `Switch`: its loading spinner keeps turning under reduced motion, as the spinner in `LoadingScreen`, `LoadingSmall` and a loading Button already does. A still ring reads as stuck. `Skeleton` still stops its pulse.
- `data-table-page`: a new rule. Do not stack a table whose columns are compared or sorted. Let it scroll in its region.

### Notes

- Native: `PeoplePicker` maps to a searchable list in a sheet on iOS, and a search bar with input chips on Android. A table on a phone is already a list there.

## [2.33.0] - 2026-12-06

Part gaps found in batch 12. Web only.

### Added

- `KeyCap`: keys drawn as caps, one per key, read as words: `keys={['Cmd', 'Shift', 'Z']}`. Size small or medium.
- `Quote`: a customer's words in a `<blockquote>`, with who said them in the caption. It adds the quotation marks. Size large or medium.
- `VisuallyHidden`: text a screen reader reads and the screen does not show, with an optional `role="status"`.
- `Alert` `action`: a Button at the end of an inline Alert, before the close button. A toast ignores it.
- `useHotkey(key, onPress, { shift: true })` takes Cmd+Shift+key or Ctrl+Shift+key. Without it, Shift still stops a shortcut.
- `TimeStamp` `dateFormat="written"` prints Nov 16, 2026, 2:40 PM. 12-hour unless `hourCycle="24"`.
- `CodeBlock` `framed` draws a divider line around the code, for a block on a panel or in a Modal.
- `Modal` `top`: a row under the title that stays put while the body scrolls, such as a search field.
- `MenuItem` takes `aria-keyshortcuts`.
- `TextField` takes `inputMode`, such as `numeric` for a one-time code.
- `Button` `focusableWhenDisabled`: with `state="disabled"` the Button stays a Tab stop with `aria-disabled`, so it keeps focus.
- `Cluster` `align="end"` lines the row up on its bottom edge.

### Changed

- `TableContainer` and `TableHeader` no longer paint their own background. On a page they look the same. On a panel or in a Modal the table takes the colour it sits on.
- `composer-limit`: 'Not Now' is the Alert's `action` in 'Notice'.
- `keyboard-shortcuts`: keys use `KeyCap`, the menu item passes `aria-keyshortcuts`, and the search field stays at the top of the Modal.
- `customer-quotes`: both options use `Quote`.
- `audit-log`: times use `TimeStamp dateFormat="written"`.
- `two-step-setup`: the code field passes `inputMode="numeric"`, so a phone shows a number pad, and the codes in the Modal are `framed`.
- `invite-member` (dark): the table of links in the Modal takes the Modal's colour, so its tertiary 'Revoke' looks like any tertiary Button in a dark Modal.
- `integrations-list`: 'Disconnect' now confirms in the row, as 'Tools of a connected server' does, not in a Modal. The row asks 'Disconnect Slack?' and shows 'Cancel' and a danger 'Disconnect'. Focus moves with the confirm, and a removed account is named in a toast.

## [2.32.0] - 2026-12-05

The package as plain files for a page with no bundler. Web only.

### Added

- `dist/browser/`: the package as files for a page with no bundler, such as a claude.ai artifact. `ods.js` puts every part on `window.OneSlash` with React 18 inside, `ods-<theme>.css` is one stylesheet per theme, and `ods-cases.js` holds every case example. See "Use it in a page with no bundler" in the README.
- `OneSlash.html` in the browser file writes markup without JSX.
- The MCP server has a sixth tool, `get_browser_setup`. It returns the tags and a starter page for the installed version.

### Notes

- No part and no case changed. An app with a bundler does not load the new files.
- The package grows from 7.0 MB to 9.1 MB unpacked.

## [2.31.0] - 2026-12-05

Design cases batch 12, the Mention part and the MCP server.

### Added

- `Mention`: a name in running text that points at a person or the agent. `self` marks your own name, and `href` makes it a link.
- An MCP server ships in the package: `npx -p oneslash-design-system oneslash-design-system-mcp`, run in the project folder. It is read-only and answers for the installed version. It speaks MCP 2026-07-28 and the handshake versions 2025-03-26 to 2025-11-25. Its tools are `list_cases`, `get_case`, `get_example`, `list_parts` and `get_part`. Parts include hooks and helpers such as `toast`. See "Use it from an agent (MCP)" in the README.
- Ten cases: `message-mention`, `agent-tool-call`, `tool-server-connect`, `tool-server-tools`, `share-dialog`, `undo-action`, `keyboard-shortcuts`, `audit-log`, `two-step-setup` and `customer-quotes`.

### Notes

- The package has 159 cases: sixteen rules and 143 design cases.
- No released part changed. No new dependency and no new colour token.

## [2.30.0] - 2026-12-05

Part gaps found in batch 11. Web only.

### Added

- `Checkbox` takes a ref, which reaches its input.
- `SegmentedControl` `disabled` shows the value and takes no press.
- `TimeStamp` `hourCycle="12"` prints 2:40 PM.
- `Diff` `lineNumbers` draws the old and the new line number.
- `useReducedMotion()` is true when the visitor asks for reduced motion.

### Changed

- `Checkbox` shows a new `checked` in the same render, not one frame later.
- `TableContainer` is `relative`, so a `Link` with `announceNewTab` inside it no longer makes a phone page scroll sideways.
- `bulk-actions`: the header Checkbox takes the ref, and 'Select All 240' is a tertiary Button.
- `agent-permissions`: a member sees an info `Alert` and disabled tool controls.
- `product-demo`: the scripted demo reads `useReducedMotion()`.

### Notes

- Released parts render as on 2.29.0 when the new props are not used.
- No new dependency and no new colour token.

## [2.29.0] - 2026-12-05

Design cases, batch 11: agent runs, app states, and the site beside the app. Web only.

### Added

- `Diff` shows added and removed lines, each marked with a sign, a fill and hidden 'Added: ' or 'Removed: ' text. `diffLines(before, after)` makes its lines from two texts.
- `Checkbox` `indeterminate` shows a dash for a partly selected list, and `aria-label` names a checkbox with no visible label.
- `surface` on every case says which surface it is for, such as the app, the agent or the site.
- Rules `agent-says-where-it-stopped` and `site-matches-app`.
- Cases `agent-run-failure`, `agent-changes-review`, `agent-handoff`, `agent-permissions`, `agent-memory`, `connection-status`, `bulk-actions`, `message-send-failure`, `no-access`, `session-expired`, `product-demo`, `comparison-page` and `signup-from-site`.

### Changed

- `agent-pending-reply`: a stopped or failed run keeps its steps, marks the ones not done, and says what was done. A run with steps follows 'Run that stopped short'.
- `agent-plan-proposal`: the changes card applies with 'Apply Changes' and is marked 'Applied'. A stopped run keeps its whole step list, with the steps not done cancelled.
- `agent-asks-before-risky-action`: a decided card is marked with its decision, such as Approved, Applied or Cancelled.
- `message-composer`: a stopped run keeps its steps, and a message that did not send stays in the thread with its reason.
- `integrations-list`: a connection whose access ran out shows a dot 'Needs reconnect' `Tag`.
- `status-label`: the example word is 'Needs reconnect'.
- `site-header`: a logged-in visitor sees one 'Open App' in place of 'Log In' and 'Sign Up'.
- `sign-up-page`: points to 'Sign-up from the site' when the visitor chose a plan first.
- `pricing-section`: uses the app's plan names and prices, and a paid plan's Button signs up with that plan.
- `plan-picker`: uses the same plan names, prices and limits as the site.
- `plan-comparison`: names the two new cases that must change with a price or a limit.

### Notes

- Released parts render as on 2.28.1 when the new props are not used.
- No new dependency and no new colour token.
- A `Checkbox` that is uncontrolled and `indeterminate` is not checked by a press. The parent owns the mixed state and sets `checked`.

## [2.28.1] - 2026-12-03

### Fixed

- In the cases 'API keys' and 'Members list', focus now moves with the confirm in the row. It goes to 'Cancel' when the confirm opens, back to the row's button on Cancel, and after a revoke or remove to the next row's button, or the one before it on the last row. With no row left it goes to 'Create Key' or 'Invite Member'. Before, focus fell to the page each time the button that had it went away.

## [2.28.0] - 2026-12-03

Overlay focus fixes, and tests in the real fonts. Web only.

### Added

- `Modal` `returnFocus` says where focus goes on close when the element that opened the Modal is gone, such as a row the Modal deleted. Without it focus falls to the page, as before. While the opener is still there, focus goes back to it.

### Fixed

- Escape on a `Tooltip` inside a `Modal` or `Drawer` now only hides the tooltip. A second Escape closes the overlay. Before, one Escape closed both. In a `SidePane` one Escape still closes the pane, as it says.
- The case 'Date field' says 'MM/DD/YYYY, or empty for no end date.' under the field. The old line took two lines on a 375px phone, so Create Token jumped up when the shorter error replaced it.

### Tests

- The browser tests now render Inter and Fira Code, served from the `@fontsource` packages with no network. Before, they used fallback fonts, which hid the jump above. Every visual snapshot was regenerated.

## [2.27.1] - 2026-12-02

### Changed

- A `Popover` grows out of the center of its anchor as it opens, from 85% of its size in 100ms, so a menu looks like it comes from the button that opened it. Before, it grew from its own top-left corner, from 96% in 150ms. With reduced motion it still appears at once.

## [2.27.0] - 2026-11-30

Options that fill gaps in released parts. Web only.

### Added

- `Composer` takes dropped files with `onDropFiles`, and forwards `onPaste`, `spellCheck`, `lang`, `onCompositionStart` and `onCompositionEnd` to its text area.
- `FileChip` takes a small `thumbnail` in place of `kind`. If the picture does not load, `kind` shows.
- `Alert` `closeLabel` names the close button. The default is still 'Dismiss'.
- `SourceCard` `onLinkClick` lets a page hear a link card's click while the link still opens.
- An `Accordion` item takes `secondTitle`, one line of secondary text under the title. The heading, button and region are still named by the title.
- `CodeBlock` `maxRows` caps the height, and the code scrolls inside the block. Copy still takes the whole text.
- `Paragraph` takes `tone="inherit"` and `role="status"`, and forwards a ref to the `<p>`.
- `Heading` takes `size="subtitle2"`. `Image` takes `className`.
- `List` takes `start` for numbered lists, and `itemProps` for an id and classes on each item.
- `AvatarStack` takes `grayscale`, which greys the letter circles. Pictures keep their colors.
- `TextField` forwards a ref to its input or textarea.
- `Popover` `anchorEl` also takes a `VirtualAnchor` (a box and a required `contextElement`), such as a text selection. With one, `returnFocus` and `tabWithin` do nothing, and every press outside closes the Popover.
- `Popover` `tabWithin`, with `returnFocus`: Tab moves between the controls inside, and only leaving at either end closes the Popover. A radio group is one stop. A `summary`, editable text and an `iframe` are stops too.
- `SidePane` takes `padding="none"` for content that draws its own edges, and passes `back` and `meta` to its `TitleBar`.
- `MenuItem` `level={3}` is for a place inside a level 2 place. `disabled` is for a row that cannot be chosen now.
- `TitleBar` `actionsWrap` moves the actions to their own line when the column leaves the title less than 15rem.
- Case text: `message-attachments` and `side-pane` have new lines. The `file-upload` and `sidebar-nav` `notBuiltYet` lines say what the parts now offer.

### Fixed

- A `MenuItem` with `href` now calls `onClick` when Enter is pressed on the focused link, as a click does, and still once for each press. The handler is now on the link, so `event.currentTarget` is the `<a>`.

### Notes

- Apart from the notes here and the fix above, released parts are meant to render and behave as on 2.26.0 when the new props are not used.
- `AppShell`'s phone menu now stays open on any sidebar choice with `aria-disabled="true"`.
- On a link row, `event.stopPropagation()` inside `onClick` no longer stops Next's own link handling, because both now run on the `<a>`.
- `Paragraph` and `TextField` are now `forwardRef` components. Code that calls one as a plain function no longer works.
- `Popover`'s `anchorEl` type is now wider than `HTMLElement`.
- `DropZone` now shares its drag handling with `Composer`. Its props are unchanged.
- Dropping is only an extra way to add a file. Keep an attach button, and announce the files you add or refuse.
- `CodeBlock` `maxRows` uses the CSS `lh` unit (Chrome 109, Safari 16.4, Firefox 120). An older browser ignores the cap and shows the whole block.
- No Swift or Android code changed. No new dependency and no new colour token.

---

## [2.26.0] - 2026-11-30

Two options for `OnThisPage`. Web only.

### Added

- `OnThisPage` `history`: 'replace' changes the address without adding a history entry. The default, 'push', is unchanged.
- `OnThisPage` `keepInView`: after a click, the heading stays in place while the page changes height, for up to 3 seconds or until the person scrolls, presses a key or presses the pointer.

### Fixed

- A click in `OnThisPage` stops the heading at its `scroll-margin-top` when that is below the header, as a `#hash` link does. Before, a heading with its own margin, such as `SectionIntro`'s, went to the top. Without an `offset`, such a heading also counts as reached that much lower.

### Notes

- Released parts render as on 2.25.0, and apart from this fix `OnThisPage` behaves as before when the new props are not used.
- No new dependency and no new colour token.

---

## [2.25.0] - 2026-11-29

Design cases, batch 10: small items left from the reviews. Web only.

### Added

- `Markdown`: a fixed subset (headings with a level offset, lists one level deep, code in `CodeBlock`, safe links) drawn with ODS parts and no library. Raw HTML shows as text; links allow only `http:`, `https:` and `mailto:`; tables become code and images their alt text; hostile input parses in linear time.
- `Popover` `aria-label` and `aria-labelledby`; `Grid` `from`; `TableCell` `rowHeader`; `Alert` `announce`; `formatChange` `{ as: 'points' }`. `PageShell` forwards a ref to its `<main>`; `PageShellProps` and `TableCellProps` are exported.
- Cases `cookie-choice`, `newsletter-signup` and `plan-comparison`; the `trial` option of `billing-page`.

### Changed

- `invoice-list` shows refunds as rows; `number-format`, `stat-row`, `message-row`, `ask-page`, `pricing-section`, `plan-picker` and `site-footer` lines changed to match.

### Fixed

- `Toaster` announces each toast through hidden live regions that are in the page before it, and its timer runs only while toasts are queued.
- `Select` reads its value to screen readers as before, and a `Select` with no label now has a name.
- A `Popover` that holds a named `Menu` keeps its markup and is not named twice; case Popovers with other content are named.
- `formatMoney` uses the currency's own decimals ('¥1,240', 'KWD 1,240.000'); USD is unchanged.
- A percent `StatTile`'s change is in points, and screen readers hear 'percentage points'.
- Four stat tiles inside an `AppShell` wait for lg.
- The `Progress` warning bar meets 3:1 in light themes.
- The month `BarChart` shows four x labels past 24 points.
- The interaction and visual tests are stable: they run offline, wait for what they measure, and nothing retries.

### Notes

- Released parts render as on 2.24.0 when the new props are not used, except the fixes above.
- The hidden announcer repeats a toast's text for 5 seconds, so an app's own tests should match the toast's visible line, not `getByText` over the whole page.
- No new dependency and no new colour token; one gated pair for the warning bar.
- Known: the `Progress` primary bar is under 3:1 in default and Clay light; its value text carries the meaning.

## [2.24.0] - 2026-11-29

Design cases, batch 9: the last of the inventory, and charts. Web only.

### Added

- `BarChart` and `LineChart`, drawn from ODS with no chart library: a title, a summary, a polite readout line moved with the keyboard, and 'Show Table' with a real table. Count axes show whole numbers. A second series is a dashed line. In high contrast mode the lines take the system text colour.
- `Timeline` for history and activity: who, what and when, in time order, with an optional selected entry.
- `TitleBar` `meta`, a line under the title. `Heading` forwards its ref, so a page can move focus to it.
- Cases `onboarding`, `task-header`, `plan-sign-off`, `comment-thread`, `activity-timeline`, `ask-page`, `chart` and `leaderboard`.

### Changed

- `dashboard` allows a chart for a trend and shows one, with a failed state; `stat-row`, `number-format` and `agent-plan-proposal` lines changed to match `chart` and `plan-sign-off`.

### Notes

- Released parts render as on 2.23.1 when the new props are not used; captures pin `TitleBar` and `Heading`.
- No new dependency and no new colour token; two gated contrast pairs for chart marks.
- No sparkline, pie, stacked bar or third series.

## [2.23.1] - 2026-11-29

### Fixed

- `Popover` with `returnFocus` gives focus back to its button when the caller clears `anchorEl` as it closes (`open={anchor !== null}`). Before, focus fell to the page.

## [2.23.0] - 2026-11-29

Design cases, batch 8: seven new parts and the cases they make possible. Web only.

### Added

- `Breadcrumb`: the trail to a page, the current page last with `aria-current="page"`. It wraps on a phone.
- `AvatarStack`: overlapping faces and a '+N' count, named as one group. It can open the full list in a Popover.
- `ItemList`: a list the arrow keys move through, with one tab stop. From md a move opens the item and replaces the address; on a phone Enter opens it.
- `DateField` and `Calendar`: a typed MM/DD/YYYY field with a calendar in a Popover. The value is an ISO day. `onChange(value, { text, error })` tells an empty field from a wrong date. `calendar={false}` for dates far away, such as a date of birth.
- `EmojiPicker`: 96 built-in emoji in six groups, with search. The types and data are exported.
- `DropZone`: choose or drop files. It reports why a file was refused and the caller writes the words. `loading` keeps its Button focusable and busy, and a polite status line says what was added.
- `Lightbox` plays video (`LightboxVideo`, `LightboxItem`): the browser's controls, captions on by default, no autoplay, and it pauses when the viewer steps or closes. A video thumbnail shows a Play badge.
- Cases `date-field`, `file-upload`, `breadcrumb` and `people-row`; the `picker` option of `message-reactions` and the `with-video` option of `image-viewer`.

### Changed

- `master-detail` and `admin-inbox` use `ItemList`; `profile-form` uses `DropZone`; `docs-component-page` shows a `Breadcrumb` in place of the eyebrow; `page-header`, `filter-menu` and `api-keys` lines narrowed to match.
- `MenuItem` passes `tabIndex` to its link when given.
- Overlays (Modal, Drawer, Popover, SidePane, Lightbox) let Tab reach a video or audio player with controls.

### Notes

- Released parts render as on 2.22.0 when the new props are not used; capture tests pin `MenuItem` and `Lightbox` with images.
- No new dependency and no new colour token.
- No date range, no emoji button in the composer and no drop onto the composer yet.

## [2.22.0] - 2026-11-29

Part fixes: a tag on a selected menu row, full-width Buttons, a failure tile for thumbnails, a section's pages in the phone menu, and top tabs that control their panels.

### Added

- `Button` `fullWidth`: fills its container, as a `<button>` and as a link. Without it a link Button is as wide as its label, even in a stretching `Stack`.
- `SiteHeader` `sectionLinks`, with the `SiteHeaderSection` type: the pages of the open section. Below md they show in the menu under the main links, titled, with the current page marked. From md they are not shown: the page lists them itself. With no `links` and no `actions`, they alone give the bar a Menu.
- `Tag` `onSelectedRow`: set by a row with the selected fill, such as a selected `MenuItem`. A `dot` or `textOnly` tag then uses `primary-contrast` for its text, dot and border. A `contained` tag keeps its own fill.
- `LightboxThumbnail`: when its image fails, a tile with 'Image not loaded' takes its place in the same box. It keeps its name and still opens the viewer, which says the image could not be loaded. This also works when the image failed before the page hydrated.

### Changed

- The pricing section's plan Buttons fill their cards, and the cards use the small padding so the longest label fits at every width.
- The settings page and app shell top tabs control their panels with `TabPanel`. Every area is in the page; only the selected one shows.

### Fixed

- A `dot` or `textOnly` tag on a selected `MenuItem` row now reads: it uses the row's contrast color. A status dot there takes the contrast color too, so it loses its status color on that row. The tag's label still says the status.

### Notes

- Without the new props, `Button`, `Tag`, `SiteHeader` and `LightboxThumbnail` (whose image loads) render as before. `MenuItem` renders as before, except for a `dot` or `textOnly` tag on a selected row.
- The `site-header` and `mobile-menu` `sections` examples keep their own menus. The first has no menu, and the second switches sections inside its Drawer, which `sectionLinks` cannot show.
- `className="w-full"` still stretches a `<button>` Button. Use `fullWidth` so a link stretches too.
- No new dependency.

## [2.21.0] - 2026-11-29

Design cases, batch 7: content and marketing. Web only.

### Added

- A rule for marketing pages: a page asks for one main action, in the same words everywhere.
- 20 design cases with working examples built only from this package. Marketing: landing hero, feature grid, product cards, page end, pricing section, FAQ, tabbed panels. Content: long-form page, legal page, blog index, changelog, docs component page, section index, code sample, site search, image viewer, about page, contact page, password gate, admin inbox.
- `Accordion` (`components/accordion`): questions that open in place. `items`, `multiple` (on by default), `defaultOpen`, `open` and `onOpenChange`, `headingLevel` 2 to 4, `linkable` (an address such as `#faq-refunds` opens that item and scrolls it under the header), `id`. Closed panels are in the server HTML, hidden. Panels are regions only when there are 6 items or fewer.
- `CodeBlock` (`components/codeBlock`): code with a caption that names its scroll region, and a Copy button that reads 'Copied' only after the copy worked. `code`, `label`, `language`, `wrap`, `copyLabel`, `copiedLabel`, `id`. No highlighting and no line numbers.
- `Lightbox` and `LightboxThumbnail` (`components/lightbox`), with the `LightboxImage` type: an image viewer with arrows, a swipe, Escape and Close. One image shows no arrows; a broken image shows a message and its alt text; focus goes back to the thumbnail. Images only.
- `SearchDialog` (`components/searchDialog`), with the `SearchResult` and `SearchGroup` types: a search field with grouped results, matches highlighted, recent items, a status line, no results with 'Clear Search' and an error with 'Try Again'.
- `TabPanel` (`components/tabPanel`): a panel tied to its tab. Every panel is in the page; only the selected one shows.
- `Modal`: `size="fill"`, `aria-label`, `placement="top"`. `LinkCard`: `description`, `image`, `external`. `Tab`: `id`, `controls`. `TabsContainer`: `aria-label`, `aria-labelledby`.

### Changed

- `PageHeader`'s title breaks a word that is too long for its column, instead of pushing the page sideways.
- The attachments case opens images in a `Lightbox`.
- Case stories in the content and marketing areas are also shot at 375px.

### Fixed

- On a phone, a small `Modal` with actions no longer cuts off a long action label: below sm the actions take their own line, end-aligned. From sm up it is unchanged. This was the 2.20.0 known issue.
- The More menu, message actions and reply feedback examples no longer ignore every reply when React runs in development mode.

### Notes

- Without the new props, `LinkCard`, `Tab`, `TabsContainer` and `Modal` (from sm up) render as before.
- No new dependency.

---

## [2.20.0] - 2026-11-29

Design cases, batch 6: dashboards and billing. Web only.

### Added

- A rule for numbers: a number shows its unit and never shows 0 for unknown.
- 12 design cases with working examples built only from this package: dashboard, stat row, breakdown list, short list on a dashboard, data table page, status in a row, invoices, billing page, plan picker, plan change confirm, usage against limits, payment method.
- `Progress` (`components/progress`): a meter with its label and value in words. `kind` is `'limit'` (warns from `warnAt`, says 'Almost at the limit' and 'Limit reached') or `'share'` (a part of a total). `max={null}` shows text only. `hideLabel`, `size`.
- `Skeleton` (`components/skeleton`): a stand-in at the size of the content it replaces, with one status for screen readers. `variant`, `width`, `lines`, `height`, `label`.
- `StatTile` (`components/statTile`): one number, its label and its change in words. Short forms from 10,000 with the exact number for screen readers, `loading`, and 'No data yet' when there is no value.
- `Pagination` (`components/pagination`): Previous, 'Page x of y' and Next, or `variant="compact"`. `getHref` makes links with `rel` prev and next. `scrollTargetId` scrolls to the table after a press. Nothing renders for one page. Focus stays on Next.
- `formatCount`, `formatMoney`, `formatPercent`, `formatBytes`, `formatDuration` and `formatChange`, with the types `ChangePeriod` and `Change`, from `oneslash-design-system/components/formatNumber` and the package index. The locale is fixed to en-US, so the server and the browser print the same text. They print '–' for a value they cannot read and never print a negative zero.
- `TableContainer`: `aria-label` makes a named, focusable region that scrolls sideways, and `minWidth`. `TableHeaderCell`: `sort` sets `aria-sort`. `TitleBar`: `actionsBelow` puts the actions on their own line below md.

### Changed

- A loading `Button` or `IconButton` stays focusable and keeps its name. It is `aria-disabled` and ignores presses, so a form still cannot be sent twice. Before, it was `disabled`, so focus fell to the page, and a screen reader heard 'Loading Save' (an IconButton read only 'Loading'). Tests that check `disabled` or `:disabled` on a loading button, or jest-dom `toBeDisabled`, will see the change.
- The cases members list, upgrade prompt, range switch, load failure, composer limit and settings page now use these parts and the same words for money and dates.
- Case stories in the dashboard area are also shot at 375px.

### Notes

- Without the new props, `TableContainer`, `TableHeaderCell` and `TitleBar` render as before.
- `formatMoney` assumes a currency with two decimals.
- There is no chart part: a share is a list of meters, and a trend is a tile's change line.
- Known issue: on a phone, a small `Modal`'s title row does not wrap, so a long action label can be cut off. A patch follows.

---

## [2.19.0] - 2026-11-29

Design cases, batch 5: shells and navigation. Web only.

### Added

- A rule for navigation on a phone: an app's sidebar opens as a drawer over the page, a list beside its detail becomes two screens, a side pane takes the whole content area, and nothing is out of reach.
- 10 design cases with working examples built only from this package: app shell, sidebar with sections and counts, side pane, list and detail, page header with actions, site header, site footer, menu on a phone, on this page, theme switcher.
- `Drawer` (`components/drawer`): a panel over the page from the start or the end, named by its `title`, with `actions`, `size`, `initialFocus`, `closeLabel`, `id` and `closeFrom="md"` to close it when the window widens. An end Drawer is a bottom sheet below md.
- `AppShell` (`components/appShell`): a skip link, the sidebar beside the page from md, and below md a top bar whose Menu button opens the sidebar in a Drawer. `navOpen` and `onNavOpenChange`, `pane` (a SidePane beside the page from lg, in place of it below lg), `sidebarHidden` with `onSidebarHiddenChange`, `hideLabel` and `showLabel`, `menuLabel`, `skipLabel`. It pads its main area.
- `SidePane` (`components/sidePane`): a pane beside the page that does not block it, with Close and a separator that resizes it by pointer or arrow keys. A `SidePaneHandle` ref with `focus()` brings an open pane forward.
- `TitleBar` (`components/titleBar`): a page title with `back`, `actions` and `phoneActions`. Below md a `back` sits on its own line.
- `SiteHeader` (`components/siteHeader`): a sticky header with a skip link, brand, `links`, `actions` and a `phoneAction` that stays in the bar on a phone, a `nav` row for section tabs, and `mainId`. Below md the links and `actions` go into a menu. It sets `--os-header-offset` on the page while it is mounted.
- `SiteFooter` (`components/siteFooter`) and `OnThisPage` (`components/onThisPage`): link columns with a legal line, and the headings of a long page with the current one marked.
- Types `SiteBrand`, `SiteHeaderLink`, `SiteFooterLink`, `SiteFooterColumn`, `OnThisPageItem`.
- `Link`: `announceNewTab`. `PageShell`: `aside`, a sticky column from xl, which also gives level 2 and 3 headings with an `id` a scroll margin below the header. `SettingsLayout`: `navWidth="wide"` for a list beside its detail. `MenuItem`: `aria-label`, `aria-expanded` and `level`. `Heading`: `tabIndex`.

### Changed

- Modal, Drawer, Popover and SidePane share one overlay stack. Escape and Tab act only on the newest Modal or Drawer, and the page scroll lock is counted. A Modal alone looks and behaves as before.
- A Popover inside a newer Modal or Drawer leaves Escape to it.
- The error page, not-found page, route loading and document card examples now use `AppShell` and `SidePane`.

### Fixed

- One Escape closed two stacked Modals; now it closes only the top one, and `body` scroll comes back in order.

### Notes

- Use one SiteHeader per page. Headings outside `PageShell aside` need `scroll-margin-top: var(--os-header-offset)` themselves.
- The skip link targets `#main` by default: give PageShell `id="main"` and `tabIndex={-1}`.
- AppShell and SiteHeader close their phone menu when the window widens past md. A Modal inside the phone sidebar unmounts then.
- SidePane moves focus to its title whenever it mounts. Escape anywhere inside it closes it.
- Drawer and Modal render where they sit, not in a portal: keep them out of a parent with a `transform`.

---

## [2.18.0] - 2026-11-29

Design cases, batch 4: settings and menus. Web only.

### Added

- A rule for saving settings: a control that stands alone saves on change, a group of fields has one Save, and a failed save goes back and says why next to the control.
- 17 design cases with working examples built only from this package. Settings: settings page, profile, danger zone, on and off settings, members, API keys, integrations, agent settings. Menus and pickers: filter menu, scope picker, notification setting, range switch, quick switcher, collapsible search, tag filter, account menu, More menu.
- `Switch` (`components/switch`): on and off with a `label`, a `description`, `busy` while it saves and an `error`. A button with `role="switch"`; Space and Enter toggle it.
- `FormField` (`components/formField`): ties a label, `help` and an `error` to a field through a render prop that gives `id`, `aria-describedby` and `aria-invalid`. Type `FormFieldControlProps`. Its label names a TextField, Textarea or Checkbox; give a Select or RadioGroup an `aria-label` with the same text. Use FormField's `error`, not the field's own.
- `SegmentedControl` (`components/segmentedControl`): two to four short choices on the same page, as a radio group with arrow keys. `width="fit"` sizes it to its choices. Same look as `TabsContainer fill`.
- `CopyField` (`components/copyField`): a read-only value with a Copy button that reads 'Copied' for 2 seconds only after the copy worked. When the clipboard is missing or refuses, a line says to select and copy by hand. `mono`, `copyLabel`, `copiedLabel`, and `reveal="once"` for a value shown one time.
- `SettingsSection`, `SettingsColumns` and `SettingsLayout` (`components/settingsSection`): a titled group of settings (`tone="danger"` for a danger zone), one or two columns, and a side nav beside its area that becomes its own screen on a phone.
- `NavigationGroup` and `aria-label` on `Navigation`.
- `useHotkey` (`components/useHotkey`, also exported from the package): runs a callback on Cmd or Ctrl plus a letter, ignored while typing in a field, and on non-Latin keyboard layouts too.
- `id` and `aria-describedby` on `Select`, `RadioGroup` and `Checkbox`. `aria-describedby` and `aria-invalid` on `TextField` and `Textarea`. `role`, `aria-label`, `aria-expanded`, `aria-controls`, `aria-activedescendant` and `aria-autocomplete` on `TextField`.
- `Heading`: `color="danger"`. `Alert`: `id`. `MenuItem`: `aria-current`.

### Changed

- `MenuItem` with `role="menuitemradio"` sets `aria-checked` from `isSelected`, and a `navigable` Menu moves through those items.
- The published cases no longer include "not built yet" notes or the products a case was seen in. `dist/cases.json` drops `notBuiltYet` and `seenIn`, and the case pages and the Cases section of DESIGN.md drop both lines.
- The internals of `TabsContainer` and `Tab` moved to a shared file. Their output is unchanged.

### Fixed

- A `Button` with `actionIcon` and no `onClickActionIcon` now handles a click on the icon like a click on the button.

---

## [2.17.0] - 2026-11-28

Design cases, batch 3: chat and agent interfaces. Web only.

### Added

- 18 design cases with working examples built only from this package. Chat: message row, message actions, message edit, message composer, composer at a limit, attachments, reactions, mention list, command list, conversation starters, typing line. Agent: agent at work, plan proposal, agent options, agent question, reply sources, reply feedback, document card.
- `Message` (`components/message`): a chat row with `avatar`, `name`, `meta`, the body, `footer` and `actions`. The actions show on hover, when focus is in the row, and always on a touch screen; `actionsVisible` keeps them on screen. `compact` is a follow-on row from the same sender. The list that holds the rows owns `role="log"`.
- `Composer` (`components/composer`): the message box. Text, `tools` at the left, send at the right, `above` for files, a notice or a suggestion list, all inside one border. Enter sends and Shift+Enter adds a line; Enter while composing with an input method does not send. `submitOnEnter={false}` makes Enter add a line and Cmd or Ctrl+Enter send, for touch keyboards. `canSubmit` decides when it can send (for a message with only files). `actions` replaces the send control, and `onStop` turns it into a stop control. It forwards a ref to the text area and passes `role`, `aria-*`, `onFocus`, `onBlur` and `onSelect` to it.
- `StepList` (`components/stepList`): steps with a status each (waiting, running, done, failed, cancelled). `numbered` is for a plan whose order matters.
- `SourceCard` (`components/sourceCard`): one thing a reply read, or a document it made. Icon, title, a line on where it lives and an optional action text. A link, a button or plain text.
- `FileChip` (`components/fileChip`): an attached file. Ready, uploading or failed, with an optional remove button.
- `UserImage`: `icon` shows an icon in the circle, for an agent. `decorative` hides the avatar from screen readers when the same name is next to it in text.
- `RadioGroup`: `variant="card"` draws each option as a card, with an optional `badge`. `disabled` on the group or on an option.
- `Cluster`: `justify` (`start`, `between`, `end`) and `align`.
- `Menu`: `navigable` gives it `role="menu"`, focus on its first item, arrow keys, Home, End and type-ahead. `role` and `id` let it be a list tied to a text box.
- `Popover`: `returnFocus` returns focus to the anchor when it closes, and closes on Tab.
- `MenuItem`: `color="danger"`, and `aria-selected` for an option in a suggestion list.
- `Tag`: `aria-label`, and `toggle={false}` for a clickable Tag that is a plain button.
- `Paragraph`: `id`.
- `Button`, `IconButton` and `SourceCard` forward a ref.
- Interaction tests against the built Storybook: `npm run test:interactions`.

### Changed

- The rule "An agent shows its sources" allows the Tag alone when the reply read only the messages already on screen, and its button reads 'Show N More'.
- The rule on success feedback says a copy from a menu item shows a toast, because the item is gone.
- The invite link page examples mark the avatar beside the inviter's name as `decorative`.

### Fixed

- `Popover`: Escape closes the Popover and nothing else. Before, a `Modal` around it closed too.
- `Tag`: a Tag with no `onClick` and an `aria-label` gets `role="img"`, so the name is read.

## [2.16.0] - 2026-11-27

Design cases, batch 2: auth pages, confirms and modals, and states. Web only.

### Added

- 27 design cases with working examples built only from this package. Auth: sign-up, forgot password, check your email, set new password, email confirmed, OAuth consent, invite link page, device login, login check loading. Confirms and modals: delete confirm, type to confirm, log-out confirm, rename, unsaved changes, upgrade prompt, create modal, member invite, import checklist, feedback form. States: empty list, empty until set up, empty search, load failure, error page, page not found, page loading, form feedback.
- Four rules: a confirm says exactly what will happen, an empty list says what will fill it, a form error shows next to the problem, success shows where the person is looking.
- `Toaster` and `toast()` (`components/toaster`). Mount `<Toaster />` once and call `toast('Invite sent')` from client code. Three toasts show at most, the newest on top. A toast closes after 5 seconds and pauses while the pointer or focus is on it. An error toast stays until closed. `dismissToast(id)` closes one from code.
- `EmptyBox`: `action` puts a Button under the text; `icon` replaces the default icon.
- `Alert`: `autoDismiss`. `false` keeps the Alert until the page removes it; `true` closes it after 5 seconds even with a close button.
- `Heading`: `level={1}`.
- `TabsContainer`: `fill` makes the tabs share the full width.
- `TextField`: `readOnly`, and `helperText`, a line under the field that is tied to it for screen readers. The error text replaces it while `error` is true.
- `LoadingScreen`: `label`, one centered line under the spinner. It is also the spinner's accessible name.
- `Modal`: `initialFocus="body"` puts the first focus on the first field in the body, not on the first Button in the header.
- `Select` and `RadioGroup`: `aria-label`.
- A design case may have one option. Its file prints "Example" in place of "Option".

### Changed

- The Cases section of `DESIGN.md` is an index. A rule prints its situation, its answer and what is not built yet, and points to `cases/<id>.md` for the rest.
- The login page case uses the batch 2 wording: Title Case on Buttons, "log in" throughout, and 'Enter an email address, like name@example.com.' for a bad address. Its ids and options are unchanged.

### Fixed

- `Select`: Escape closes an open list and nothing else. Before, a `Modal` or `Popover` around it closed too.
- `Modal`: the first focus and the Tab trap skip a hidden input. Before, a form whose first field was hidden left the focus behind the dialog.

## [2.15.0] - 2026-11-27

Design cases: one design situation, oneSlash's answer, and a working example built only from this package. Web only.

### Added

- Seven cases. `login-page` has four options (centered column, brand beside the form, provider first, email only). Six rules for an agent: it says what it is, shows its sources, asks before a risky action, shows progress, cancels when nobody answers, and refuses clearly. A rule that no product follows yet says so under "Not built yet".
- The cases are published as `oneslash-design-system/cases.json`, `oneslash-design-system/cases/<id>.md`, a compiled example at `oneslash-design-system/cases/<id>/<option>.jsx`, and a Cases section in `DESIGN.md`. The build fails when an example uses anything that is not an ODS part.
- `Form` (`components/form`): a `<form noValidate>` that calls `onSubmit` and lays its children out in a column.
- `Image` (`components/image`): an `<img>` with `fit` and `loading`.
- `BrandIcon` (`components/brandIcon`): the Google, GitHub and Apple marks for sign-in buttons.
- `Center` and `Split` in `components/layout`. `Center` holds a column in the middle of the page (`width="form"` is 24rem). `Split` puts a brand side beside the content and hides it on a phone.
- `Line`: `label` puts a word such as "or" in the middle of the line.
- Token `container.form` (24rem), as the class `max-w-form`.

### Fixed

- `TabsContainer` and `Tooltip` no longer log a `useLayoutEffect` warning when rendered on the server.

## [2.14.2] - 2026-11-27

### Fixed

- A Lucide icon passed as an element from a Server Component (`icon={<Info />}`) is now sized like the same icon passed as a component. The 2.14.1 fix did not cover this, the case it was written for: the server renders the icon before it is passed, so the button receives an `<svg>` that already carries Lucide's classes, and 2.14.1 left any element with a `className` alone. The rule is now about size: an element whose classes set no width or height (`w-*`, `h-*`, `size-*`) keeps its classes and gets the slot's size added; one that sets its own size is rendered as given.

## [2.14.1] - 2026-11-27

### Fixed

- An icon passed as an element without a `className` (`decoIcon={<Plus />}`) is now sized and stroked like the same icon passed as a component. In 2.14.0 it was drawn at its own default size (24px for a Lucide icon), so a Server Component, which can pass an element but not a component, had to copy the button's icon size classes. An element with a `className` is still rendered as given. Applies to every icon prop that takes an element: `Button` `decoIcon` / `actionIcon`, and `icon` on `IconButton` and `Tag`.
- `Icon`: `icon` also takes an element, for the same reason.

## [2.14.0] - 2026-11-27

Web components only. Found while moving Viskit to this package: each item replaces a workaround an app had to carry.

### Added

- Icons can be passed as a component or an element, not only by name. An app that passes components no longer ships the whole Lucide set.
  - `Button`: `decoIcon` and `actionIcon` take a name (`"Plus"`), a component (`Plus` from `lucide-react`) or an element (`<Logo />`). A component is sized and stroked like a named icon; an element is rendered as given.
  - `IconButton`, `Tag` and `Icon`: a new `icon` prop takes a component (and, for `IconButton` and `Tag`, an element). `iconName` / `name` keep working and are now optional. With `icon`, pass `ariaLabel` to `IconButton`: there is no icon name to read out.
  - The types are exported from `components/iconSlot` as `IconSource` and `IconComponent`.
- `Button` and `IconButton`: `href` renders a link with the same classes and the same inside. A path goes through `next/link` (`replace` is passed on); an `http(s)://` URL is a plain `<a>`. `openInNewTab` adds `target="_blank" rel="noopener noreferrer"`; unlike `Link`, another site does not open in a new tab on its own, so a sign-in redirect stays in the tab. A disabled or loading link is an `<a role="link" aria-disabled="true">` without an `href`. A link fits its content like a button does, and a width class such as `w-full` stretches it.
- `Button`: `htmlType` (`button`, `submit` or `reset`; default `button`) sets the `<button>`'s own type, so a Button can submit a form.
- `TextField`: `maxLength`, `minLength` and `spellCheck`. `Textarea`: `maxLength` and `spellCheck`. Each is passed straight to the element and left out when not set.
- `UserImage`: `size` (diameter in pixels, default 24; the initial keeps its 2:3 ratio) and `referrerPolicy`, passed to the `<img>`.
- Tests that render the compiled components (`scripts/components.test.js`), and a story for each addition.

### Changed

- The components no longer import all of `lucide-react`. `Button`, `IconButton`, `Tag`, `Icon`, `Tab`, `MenuItem` and `Select` looked icons up by name in the whole set, which put every icon (about 170 KB gzipped) into any app that used one of them. The lookup now lives in one file that is loaded on demand, the first time an icon is given by name. In a Next.js test page with a Button and an IconButton, first-load JS went from 273 kB to 98 kB.
  - Server-rendered pages are unchanged: a named icon is in the HTML as before.
  - On a first client-only render (a modal opened later, a test that renders once and reads the markup at once), a named icon appears a moment after its button; an empty box of the icon's size holds its place, so nothing moves. Pass a component where that matters.
- `Button`: a label with no action icon is centered when the button is wider than its content (for example with `className="w-full"`); before, it sat at the left edge. A button at its natural width looks the same, and a button with an action icon still has the label at the start and the icon at the far edge.
- `Button` and `IconButton` now import `next/link`, as `Link`, `LinkCard` and `MenuItem` already do.

### Fixed

- Importing the package root (`import … from "oneslash-design-system"`) failed in an app: `dist/index.js` imported `./index.css`, which is Storybook's stylesheet and is not in the package. The import is gone. Apps load styles through a theme file, as before.

## [2.13.1] - 2026-11-20

### Fixed

- Swift package, macOS: the label of an `odsProminentButton(_:)` could not be read while its window was not the active one. The system then draws the button without the accent fill, and the label kept `accent.contrast`, the color made for that fill (1.15:1 in Forest light, 1.09:1 in Forest dark). While the window is inactive the label is now the theme's `text.primary`, which is how the system draws its own inactive prominent button: 8.26:1 and 6.91:1 with the bordered style. With the glass style the system also dims the label of an inactive window, so it is still faint: 1.67:1 in light and 2.01:1 in dark, up from 1.01:1 and 1.04:1; the system's own glass button without a theme is about 2.2:1 and 2.5:1. An active window is unchanged, including the white label on an accent the user chose, and so is iOS. No API change.

## [2.13.0] - 2026-11-20

### Added

- Android library `io.github.oneslash-app:oneslash-design` (Jetpack Compose, Material 3; in `native/android`), generated from the same tokens as the web and the Swift package. Not on Maven Central until the owner has set up publishing (`native/android/PUBLISHING.md`); until then it is built from this repository.
  - `OneSlashTheme(theme) { … }` fills the Material 3 color scheme from an ODS theme (`OdsTheme.Default`, `Forest`, `Clay`, `Indigo`, `Wine`) in light and dark, and in the increased-contrast values when the system's contrast setting is medium or high (Android 14 and later). Shapes and type are Material's own; dynamic color is not used. Material draws `primary` as text as well as a fill, so in the default and clay themes in light mode, where the accent is about 1.6:1 as text, `primary` is the neutral strong color and the accent is on `tertiaryContainer`.
  - `OneSlashTheme.colors` gives every ODS color role, for the ones Material has no slot for (warning, info, success, the lighter surfaces).
  - `OdsSpacing`, `OdsRadius`, `OdsDuration`.
  - Parts: `OdsBanner`, `OdsTag`, `OdsAvatar` and `OdsEmptyState`, with the same colors as the web and Swift parts.
- `native/material-roles.js`: which ODS role fills each Material 3 color-scheme role. The contrast gate checks its pairs, including secondary text on every surface container, in all four sets of every theme.
- `DESIGN.md`: an Android section with the rules for a "100% ODS" Android app.

### Changed

- Native mapping: the Compose column names the four Android parts. No row says "planned" any more.

## [2.12.0] - 2026-11-20

### Added

- Swift package: three parts for what SwiftUI has no control for. Each uses system text styles, Dynamic Type and SF Symbols, and takes its colors from one table (`native/parts.js`) that the contrast gate checks.
  - `ODSBanner`: an inline message (the Alert's `inline` variant) with five kinds, an optional second line and an optional Dismiss button. It is announced to assistive technology once. There is no native toast.
  - `ODSTag`: contained, text-only and dot variants, the five status colors, a selected state, three sizes and an optional SF Symbol. It only displays; wrap it in a `Button` to make it act.
  - `ODSAvatar`: a picture, or the person's initial on a color derived from their handle with the same rule as the web, so one person has one color everywhere.
- Swift package: `odsProminentButton(_:)`. Use it instead of `.buttonStyle(.borderedProminent)` or `.glassProminent`.
- `DESIGN.md`: a "Parts" section listing every part style and its tokens.

### Fixed

- Under `odsTheme(_:)`, a `.borderedProminent` or `.glassProminent` button drew its label in `text.primary`, not the system white. That is below 4.5:1 on the accent in eight of the ten theme and mode combinations, and in Forest light it is the same color as the fill, so the label could not be seen. `odsProminentButton(_:)` sets the label to `accent.contrast`. Apps must switch their prominent buttons to it; the package cannot fix an existing `.buttonStyle(.borderedProminent)` from the outside.

### Changed

- Forest's secondary ramp is one step darker in light and dark: `secondary.main` `#6E7A5A` → `#5D6849`, `secondary.dark` `#5D6849` → `#3B4628`, `secondary.light` `#828D6B` → `#6E7A5A`. The white label on `secondary.main` goes from 4.57:1 to 5.93:1 and hover is a visible step. Default tags, default alerts and secondary buttons look darker; in dark mode the fill is closer to the page (3.57:1 → 2.75:1).
- Forest dark under increased contrast: the secondary fill (secondary button, default Tag, default Alert and banner) now has a dark label (`#1C2213`) on a lighter fill (`#A2AF8D`), 7:1 both for the label and against the page. In 2.11.0 it kept its white label and the fill darkened to `#525D3F`, which sat closer to the page (2.33:1) than at standard contrast. Standard values and every other theme and mode are unchanged.
- Native mapping: Alert, Tag and UserImage now name their Swift parts, and EmptyBox maps to the system `ContentUnavailableView` for good. The Button note is generated from the tokens. The Compose column for the four parts still says planned.

## [2.11.0] - 2026-11-20

### Added

- Increased-contrast colors in every theme. Each color role now has an increased-contrast value in light and in dark, derived by the build from the standard values and checked by `npm run check:contrast`. Text and status colors reach 7:1 where the standard value is held to 4.5:1, dividers and outlined borders reach 3:1, and a fill under a label moves when its label is already black or white. Surfaces (`background.*`) and `text.disabled` do not change, and no standard light or dark value changes.
  - Web: each file in `themes/` answers `prefers-contrast: more`. People who have "more contrast" set in their OS see stronger text, status colors and borders after upgrading; nobody else sees a change. No class, prop or import changes.
  - Swift package: every `ODSTheme` color follows the system's Increase Contrast setting. No API change. No theme's `accent.main` changes, so an app's `AccentColor` asset needs no new variants.
  - `tokens.json`: each theme has `lightIncreased` and `darkIncreased` modes beside `light` and `dark`.
  - `DESIGN.md`: an "Increased contrast" section.
- MIT license (`LICENSE`, and `"license": "MIT"` in `package.json`).

## [2.10.1] - 2026-11-18

### Fixed

- The default `Tag` and the default `Alert` now use `secondary.main` with `secondary.contrast` instead of `text.primary` on `secondary.light`. In dark mode `secondary.light` is the lightest secondary tone, so the label was 2.68:1 in Forest and 4.46:1 in Default; it is now 4.56:1 or better in every theme and mode. In dark mode the fill is darker, and Forest's light-mode label goes from 4.64:1 to 4.56:1. No token changes.

## [2.10.0] - 2026-11-18

### Added

- Swift package `OneSlashDesign` (iOS 26, macOS 26) for native apps, installed by the repository URL with `from: "2.10.0"`: colors for every theme (`ODSTheme.default`, `.forest`, `.clay`, `.indigo`, `.wine`, light and dark), `ODSSpacing`, `ODSRadius`, `ODSDuration`, the type roles as system text styles (`Font.ods(_:)`), `odsTheme(_:)` and `odsToolbarMenuLabel()`. `odsTheme(_:)` passes the theme through the environment and the three text levels as colors resolved for the current appearance; it sets no tint, so the app's `AccentColor` asset supplies the accent.
- `dist/tokens.json`: all tokens in the W3C design tokens format. Values the format cannot express are left out and named in its `$description`.
- `dist/DESIGN.md`: the generated design-system brief for agents, with the nine rules for keeping an app working across OS updates.
- `dist/native-mapping.json`: which native control stands in for each web component (SwiftUI and Compose) and the type-role table.
- `background.row` color in every theme (`--os-color-background-row`, `bg-background-row`, `ODSTheme.<theme>.background.row`): the opaque fill for grouped rows (`accent200` in light, `accent100` in dark).

## [2.9.0] - 2026-11-11

### Changed

- `PageHeader level` now sets the size of the title as well as the element: level `1` (default) is unchanged (48px, 60px from `md`), level `2` is one type step smaller (34px, 48px from `md`) and level `3` two steps smaller (24px, 34px from `md`). In 2.8.0, levels 2 and 3 rendered at the level 1 size, so a header using them is now smaller.

## [2.8.0] - 2026-11-11

### Added

- `PageHeader level`: `1` (default, as before), `2` or `3` sets which heading element the title renders as, for a header that sits inside a page that already has its own `h1`. The type style does not change.

## [2.7.2] - 2026-11-11

### Fixed

- `Checkbox`, `RadioGroup`: the visually hidden native input is now positioned inside its label (the label is `relative`). Before, the input was positioned against the nearest positioned ancestor, so inside a scrolling container that was not positioned it escaped, stretched the page and made the window scroll when the input took focus.

## [2.7.1] - 2026-11-11

### Fixed

- `Select`: the open list renders in a portal, so an ancestor with `overflow: auto`, `hidden` or `scroll` (a scrolling card, a table wrapper, a Modal body) no longer cuts it off. It opens below the trigger at the trigger's width, flips above when there is no room, and follows the trigger on scroll and resize.

## [2.7.0] - 2026-11-11

### Added

- `List marker`: `'none'` (default, as before), `'dot'` or `'number'` puts a bullet or a 1, 2, 3 before each item. Markers take the list's `tone` and stay aligned when an item wraps; `'number'` renders an `<ol>`.

## [2.6.0] - 2026-11-09

### Changed

- `Grid` takes up to ten columns (`columns` 2 to 10), for a feed of images on a wide window.

## [2.5.0] - 2026-11-09

### Added

- `PageShell fluid`: the column runs the full width of the window and keeps its side space, for a page that is a feed of images.

## [2.4.0] - 2026-11-08

### Added

- Page tokens. Spacing gains `xlarge` (24px), `xxlarge` (32px), `huge` (48px), `giant` (64px), `section` (128px, between the sections of a page) and `page` (160px, under the last one). New groups: `measure` (`max-w-measure-narrow|lede|statement|body|wide`, how wide a line of text runs), `container` (`max-w-page`, `max-w-page-wide`) and `stage` (the least height of a panel, `--os-stage-short`, `--os-stage-tall`). New colors in every theme and mode: `background.panel` (follows `accent100`) and `background.paper` (white in both modes, for scans and drawings in black). All of it is in the Tailwind v3 preset and the v4 `@theme` file.
- Page components, taken from the docs site so a page can be built from the system alone: `PageShell`, `PageHeader`, `SectionIntro` (and `headingId`), `FactsRow`, `NumberedRow`, `Surface`, `Figure`, `LinkCard`, `Paragraph`, and the layout helpers `Stack`, `Cluster`, `Grid` and `PageSection`.

## [2.3.0] - 2026-10-31

### Changed

- The monospace family is Fira Code (was JetBrains Mono in 2.2.0): `typography.monoFamily` is `'Fira Code', ui-monospace, monospace`, so `font-mono` renders Fira Code once the app loads it. Fira Code's ligatures give code a more distinctive look; it sits about 4% shorter than Inter.

### Added

- `code` text style (`text-code`): 14px / 21px, weight 300, 0 tracking. Fira Code's regular weight reads dark next to Inter, so code uses the Light weight; tracking stays at 0 because any letter-spacing turns Fira Code's ligatures off. Use `text-code font-mono` on code, identifiers and type names, and load Fira Code at weights 300 and 400.

## [2.2.0] - 2026-10-31

### Added

- Monospace type for code, identifiers and type names: `typography.monoFamily` is `'JetBrains Mono', ui-monospace, monospace`. The Tailwind preset registers it as `fontFamily.mono` and `typography.css` defines `--font-mono`, so `font-mono` renders JetBrains Mono in both Tailwind v3 and v4 once the app loads the font (`next/font/google` or Google Fonts), the same way it loads Inter. JetBrains Mono was chosen because its x-height (0.550) and cap height (0.730) match Inter's (0.546 / 0.728) within half a percent, so inline code sits on Inter's line without a size tweak; IBM Plex Mono, Roboto Mono, Geist Mono and Fira Code all sit 3–6% shorter.

## [2.1.0] - 2026-10-28

### Added

- Three brand themes: `themes/clay.css` (ochre and brown), `themes/indigo.css` (navy and sky blue) and `themes/wine.css` (plum and cream), each with an `-auto` file. Like forest, each changes only `text`, `accent`, `secondary` and `background` from default, in light and dark, and passes the contrast check. Unlike forest, secondary is a light tint in light mode and a dark tint in dark mode, as in default, so secondary buttons keep the `text.primary` label. Clay's light `info.text` is `#0068A3` (as in forest) to reach 4.5:1.
- Storybook's Brand toolbar lists the new themes.

## [2.0.5] - 2026-10-24

### Changed

- TextField and Textarea focus outline is 1px (was 2px), the same weight as the field's border. The 2px offset stays.

## [2.0.4] - 2026-10-19

### Fixed

- Popover draws no panel of its own when its child is a `Menu`. The Menu already supplies the overlay surface, 4px inset and container corners; the popover's 8px padding and control corners around it made menus look inset twice (as in the Popover › With Menu story). Other popover content keeps the panel.

## [2.0.3] - 2026-10-19

### Added

- Button and IconButton forward `aria-*`, `data-*`, `id` and `title` to the rendered `<button>`, so toggles can carry `aria-expanded` / `aria-controls`.
- TextField and Textarea accept `name`, `autoComplete` (default stays `"off"`) and `tabIndex`, passed to the native element, for autofilled login fields and honeypot inputs.
- Tag: `disabled` on a clickable tag applies `opacity-50`, `cursor-not-allowed` and `aria-disabled`, removes it from the tab order and ignores clicks. No effect without `onClick`.

## [2.0.2] - 2026-10-18

### Changed

Four text pairs that `check:contrast` only reported now reach 4.5:1 and are gated. These change visible colors in the default theme:

- Dark `error.contrast` is `#000000` (was `#FFFFFF`, 3.79:1 on `error.main`): the danger primary Button label is black in dark mode, matching `error.onFill`.
- Light `error.dark` is `#A82121` (was `#B22323`, 4.27:1 on `error.alertBg`): the danger secondary Button label, error Links, text-only and contained error Tags, and light error fills are slightly darker.
- TextField and Textarea error messages and the required asterisk use `text-error-text` instead of `text-error-main` (4.06 / 3.99:1 on the page background). Borders and focus outlines stay on `error-main`.
- Forest `secondary.contrast` is `#FFFFFF` in both modes (4.56:1 on its olive secondary button; 2.0.1's cream was 3.79 / 3.48).

`error.main on background.default` stays report-only: it only colors borders, dots and icons now.

## [2.0.1] - 2026-10-18

### Added

- `secondary.contrast` token (`text-secondary-contrast`, aliases `light-secondary-contrast` / `dark-secondary-contrast`): the label color on `secondary.main`. Derived as `text.primary`, so the default theme renders exactly as before; `forest` sets `#E7ECDA` (light) and `#D9E5C7` (dark) so the label stays readable on its mid-tone olive secondary button.
- `check:contrast` gates `secondary.contrast on secondary.main` (report-only for `forest`).

### Changed

- Button `type="secondary"` and IconButton `color="secondary"` color their label with `text-secondary-contrast` instead of `text-fg-primary`.

## [2.0.0] - 2026-10-18

### Changed

- **Themeable tokens.** Colors, radius, shadow, z-index and motion are CSS variables (`--os-*`). Components use semantic classes (`bg-accent-main`, `text-fg-primary`, `rounded-control`, `shadow-overlay`) that need no `dark:` pairs.
- Apps must import one theme file and adopt the preset (Tailwind v3) or the `@theme` files (v4). See `MIGRATION_GUIDE.md`.
- `useDarkMode()` reports the mode the loaded theme file is rendering (each theme file declares `--os-mode`); without a 2.0 theme it falls back to `.dark`, `.light`, else the OS setting. It starts `false` and resolves after mount.
- Two documented `dark:` exemptions remain: `UserImage` per-user hue, and the dark-only edge ring on Menu, Popover and Modal.

### Added

- `themes/default.css`, `themes/default-auto.css`, `themes/forest.css`, `themes/forest-auto.css`, `tokens.css`.
- `theme.css` and `theme-auto.css` (Tailwind v4 `@theme`), `typography.css` (v4 type scale).
- `tailwind-preset.js` and `tailwind-preset-auto.js` (Tailwind v3), exported as `oneslash-design-system/tailwind` and `/tailwind-auto`.
- New tokens: `background.elevated`, `background.overlay`, status `fill`/`onFill`/`text`/`textHover`/`tint`, `primary.contrast`, `misc.tooltipBg`/`misc.tooltipText`, and the `radius`, `shadow`, `zIndex`, `motion` groups.
- `useDarkMode` and `resolveDarkMode` are exported from the package root: `import { useDarkMode, resolveDarkMode } from 'oneslash-design-system'`.
- `npm run check:contrast` (4.5:1 gate for text, status, accent and primary pairs), run in the release workflow.

### Deprecated

- The 1.x class names (`bg-light-*`, `dark:*-dark-*`, `font-h1`, `leading-body1`, …) still work as aliases of the themed variables. They are removed in 3.0.

### Removed

- The `./styles` export and `dist/output.css`. Apps that imported the prebuilt CSS must switch to a theme file plus the preset (v3) or the `@theme` files (v4).

### Since 1.7.2

Details for 1.3 to 1.8 are in [GitHub Releases](https://github.com/oneSlash-app/design-system/releases). 1.7.3 was never released.

- 1.8.0: Tag wraps content, selected text-only Tag readable, Button `loading`, focus demo outline, spinner inherits color.
- 1.8.1: transparent disabled fields, 2px offset focus outline, 2px gaps in Navigation, Menu and Tabs.
- 1.8.2: darker Menu and Popover in dark.
- 1.8.3: toast slides from the top edge.
- 1.8.4: light secondary text `#686868`.
- 1.8.5: dark error Link uses `error.light`.

---

## [1.2.19] - 2025-11-13

### 🎉 Major Changes

#### Icon Library Migration: HeroIcons → Lucide React

Migrated from `@heroicons/react` to `lucide-react` for improved performance and expanded icon selection.

### ✨ Added

- **Lucide React** v0.553.0 as icon library
- **1,400+ icons** available (up from 292)
- Migration guides and documentation:
  - `RELEASE_NOTES.md` - Detailed release information
  - `MIGRATION_GUIDE.md` - Step-by-step migration instructions
  - `ICON_REFERENCE.md` - Quick icon name lookup reference

### 🔄 Changed

- **All icon components** updated to use Lucide React:
  - `Button` - Dynamic icon loading via Lucide
  - `IconButton` - Full Lucide integration
  - `Alert` - Internal icons migrated (Info, AlertCircle, AlertTriangle, CheckCircle)
  - `EmptyBox` - Now uses AlertCircle
  - `Select` - ChevronDown from Lucide
  - `MenuItem` - Dynamic icon loading via Lucide
  - `Tab` - Dynamic icon loading via Lucide
  - `Tag` - Direct Lucide icon imports

- **Icon naming convention**: Icon names changed to match Lucide's conventions
  - Example: `XMarkIcon` → `X`
  - Example: `CheckCircleIcon` → `CheckCircle`
  - See `ICON_REFERENCE.md` for complete mapping

- **Performance improvements**:
  - Reduced bundle size: ~1 KB per icon (down from ~2.2 KB)
  - Better tree-shaking support
  - Consistent 2px stroke width across all icons

### ⚠️ Breaking Changes

**Icon names must be updated** when using icon props:

| Component | Props Affected | Required Action |
|-----------|---------------|-----------------|
| `Button` | `decoIcon`, `actionIcon` | Update to Lucide names |
| `IconButton` | `iconName` | Update to Lucide names |
| `MenuItem` | `iconName`, `iconRight` | Update to Lucide names |
| `Tab` | `decoIcon`, `actionIcon` | Update to Lucide names |
| `Tag` | `iconName` | Update to Lucide names |
| `Select` | `decoIconName` (in options) | Update to Lucide names |

**Components with no breaking changes** (icons handled internally):
- `Alert` - Icons automatically mapped
- `EmptyBox` - Uses AlertCircle internally
- `Select` - Dropdown chevron handled internally

### 🗑️ Removed

- **@heroicons/react** v2.2.0 - Replaced with lucide-react

### 📚 Documentation

- Added comprehensive migration guide
- Added icon name mapping reference
- Added detailed release notes

### 🔗 Resources

- Browse all Lucide icons: https://lucide.dev/icons/
- Lucide documentation: https://lucide.dev/guide/
- Migration guide: See `MIGRATION_GUIDE.md`
- Icon reference: See `ICON_REFERENCE.md`

---

## [1.2.18] - 2025-11-05

### 🐛 Bug Fixes

- Fixed emptybox error

### 🔀 Merged

- Merged branch 'main' into 1.2.16
- Merged pull request #19 from oneSlash-app/recovery-v1.2.13

---

## Previous Versions

For older version history, see git commit history.

---

[1.2.19]: https://github.com/oneSlash-app/design-system/compare/v1.2.18...v1.2.19
[1.2.18]: https://github.com/oneSlash-app/design-system/compare/v1.2.17...v1.2.18
