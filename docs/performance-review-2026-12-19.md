# ODS performance and stability review

Date: 2026-12-19. Version reviewed: 2.44.0 on `main` (commit `0c62f342`).

This is a review. No shipped code was changed. The scripts behind every number are in `docs/performance-review-scripts/`, and each finding says how to repeat it.

## Short answer

ODS is in good shape at run time. Nothing leaks, nothing breaks under strict mode, the server render is clean on React 18 and 19, and the new motion code stops when a part goes away.

The real costs are around the package, not inside the parts:

1. Apps on Tailwind v3 lose about 22 seconds on every build to a scan of two files they never use.
2. CI runs no browser test, so a release can publish with a part that is broken in a browser.
3. Three more type files can flip between machines, the same way two did before 2.44.0.
4. Four parts load the whole icon set (164 KB gzip) to draw six icons.

## How it was measured

- Machine: Apple silicon Mac, macOS 26, Node 20.13.1 and Node 24.19.0. A phone is about 4 to 6 times slower than these numbers.
- Sizes: each file in `dist/components` bundled alone, minified, with React and `next` left out. Rollup (through Vite 5) for the real numbers, esbuild for a second view. "First load" means the code a page needs before it can draw. "Lazy" means code fetched later.
- Run time: Chromium through Playwright, production build of React 18.3.1, the `ods-default.css` styles, median of 7 runs.
- Stability: all 336 case examples from `dist/cases`, built into one page. Each one is rendered on the server with no `window`, hydrated in the browser, then mounted and unmounted under `StrictMode`. A script in the page counts listeners on `window`, `document`, `body`, `html` and media queries, plus timers, frames and observers, before and after.
- The test suites ran in a copy of the repo, so `dist/` and `storybook-static` here were not touched.

## Findings, most important first

### 1. Tailwind v3 apps spend 22 seconds scanning the browser bundle

**What.** The README tells a v3 app to scan `./node_modules/oneslash-design-system/dist/**/*.{js,jsx}` (`README.md:17`, `MIGRATION_GUIDE.md:51`, `dist/DESIGN.md:19`). Since 2.32.0 that glob also matches `dist/browser/ods.js` (1.1 MB, minified) and `dist/browser/ods-cases.js` (1.0 MB). Tailwind v3 is very slow on long minified lines.

**Numbers.** Tailwind 3.4, one build of the app CSS:

| Scan | Time | CSS size |
| --- | --- | --- |
| `dist/**/*.{js,jsx}` (the README) | 22.8 s | 79.3 KB |
| the same, without `dist/browser` | 0.66 s | 78.2 KB |
| `dist/{components,internal}/**/*.{js,jsx}` | 0.42 s | 77.5 KB |
| `dist/browser/*.js` alone | 21.7 s | |

Tailwind v4 is not affected. Its glob is `*.jsx` only, and it builds in 0.17 s.

**Who.** Six app configs on this machine use the slow glob: `design-system-docs`, `design-system-docs-motion`, `commentify-website`, `commentify-admin`, `commentify/commen` and `kmarket/apps/web`. Scindo already scans `dist/{components,internal}` only.

**Fix.**
- Change the glob in `README.md`, `MIGRATION_GUIDE.md` and the source of `DESIGN.md` to `dist/{components,internal}/**/*.{js,jsx}`.
- Change it in the six apps. This is the part that gives the time back.
- Optional, for apps that never update their config: in a later version, build the browser files to a folder the old glob does not match. The CDN address would change, so this needs its own decision.

**Repeat.** Make a Tailwind config with the preset and one `content` glob, then run `node_modules/.bin/tailwindcss -c <config> -i <css> -o out.css --minify` and read the "Done in" line.

### 2. CI runs no browser test

**What.** `ci.yml` runs `npm test`, the contrast check and the "dist is up to date" check. The 768 interaction tests, the motion tests and the visual snapshots only run when someone runs them by hand. `release.yml` publishes when CI passes. A release is final.

**Why it matters.** Every stability check in this review that needs a real browser (focus, drag, hydration, unmount) is outside the gate.

**Numbers.** On this Mac the interaction suite takes 215 seconds with 4 workers and passed 3 runs out of 3. See "Test suites" below.

**Fix.** Add a CI job that runs `npm run build-storybook` and `npm run test:interactions`. They do not compare pixels, so try `ubuntu-latest` first. If Linux fonts move a layout test, run the job on the `macos-26` runner the Swift job already uses. Add `npm run test:motion` to the same job once it is green there. Keep the visual suite local.

### 3. Three more type files change with the order of the source files

**What.** `Button`, `IconButton` and `SourceCard` are declared with `forwardRef<HTMLButtonElement | HTMLAnchorElement, ...>` and no type on the constant (`components/button.tsx:49`, `components/iconButton.tsx:35`, `components/sourceCard.tsx:37`). TypeScript writes the inferred union into the `.d.ts` in an order that depends on which file it checked first. This is the same fault that was fixed by hand in `tabsContainer.tsx` and `textField.tsx`.

**Proof.** `docs/performance-review-scripts/dts-order.js` emits the type files eight times with the source files in different orders. With the order `tsconfig.json` gives today, `dist/components/button.d.ts` says `HTMLButtonElement | HTMLAnchorElement`. In all seven other orders it says `HTMLAnchorElement | HTMLButtonElement`. The same three files differ every time. No other file differs.

Today's builds agree: a clean `npm run build` gave the committed `dist/` and `native/` byte for byte on Node 20 and on Node 24. An incremental build after an edit, and after adding a file, also agreed. So this is a trap that is set, not one that has sprung. It will spring when the file list changes in the wrong way.

**Fix.**
- Name the three types, as was done for `TextField`: `const Button: React.ForwardRefExoticComponent<ButtonProps & React.RefAttributes<HTMLButtonElement | HTMLAnchorElement>> = forwardRef(...)`.
- Add the order check as a test, `scripts/dts-order.test.js`: emit the declarations with the files in the given order and in reverse, and fail on any difference. Two orders take about 8 seconds. This catches the next one before CI does.

**Repeat.** `node docs/performance-review-scripts/dts-order.js .` (30 seconds).

### 4. Four parts load the whole icon set to draw six icons

**What.** A string icon name (`icon="Search"`) makes `IconSlot` load `namedIcon`, which imports all of `lucide-react` (`components/namedIcon.tsx:5`). That chunk is 892 KB minified, 164 KB gzip. It is lazy, which is right for apps that pass names. But four parts pass names themselves:

- `components/pagination.tsx:142` and `:155` (`ChevronLeft`, `ChevronRight`)
- `components/searchDialog.tsx:187` and `:206` (`SearchX`, `Search`)
- `components/linkCard.tsx:38` (`ArrowUpRight`)
- `components/numberedRow.tsx:31` (`Check`)

So any page with a `Pagination` downloads the whole set, and its arrows are empty boxes until it arrives.

**Second effect, on React 18.** A named icon sits in a `Suspense` boundary. If a parent updates before the icon set has loaded, React 18 throws away the server HTML for that boundary and draws it again in the browser. It reports "This Suspense boundary received an update before it finished hydrating". Five of the 336 examples do this: `linked-item-arrival/in-a-thread`, `product-demo/prompts`, `product-steps/beside`, `record-summary/tab` and `site-home-page/product-first`. React 19 does not.

**Numbers.** First load of `Button` is 5.1 KB gzip. The lazy icon chunk is 32 times that. 121 of the 336 examples use a string name somewhere.

**Fix.**
- In the four parts, import the six icons from `lucide-react` and pass the components. Each icon is about 0.3 KB.
- In the cases and the docs, show the component form first (`icon={Search}`), and say that a name loads the full set.

**Repeat.** `node docs/performance-review-scripts/rollup-check.mjs . pagination.jsx button.jsx` for sizes. The hydration steps are under finding 9.

### 5. A long `ItemList` that can be reordered does extra work on every render

**What.** With `onReorder` or `rowAction`, `useRowMotion` runs after every render of the list, whatever changed:

- `internal/flip.ts:32` reads `getClientRects()` and `offsetTop` for every row. That is two layout reads per row.
- `internal/flip.ts:26` looks each row up with `entries.some(...)` inside a loop over all rows. The work grows with the square of the row count.
- `components/itemList.tsx:337` passes `ref={rowRef(item.id)}`, a new function each render (`internal/rowMotion.ts:365`). React detaches and attaches every row's ref each time.
- `internal/rowMotion.ts:340` runs `querySelector` in every row after every render.

Rows are not memoized, so choosing another row renders all of them.

**Numbers.** Milliseconds, median of 7. "Update" is choosing another row.

| Rows | Plain: mount | Plain: update | `onReorder`: mount | `onReorder`: update | `onReorder` + `rowAction`: mount | update | Layout reads per update |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 100 | 11.6 | 2.6 | 14.3 | 4.5 | 18.9 | 5.4 | 200 |
| 500 | 22.2 | 6.0 | 35.1 | 11.2 | 45.2 | 13.1 | 1000 |
| 2000 | 51.5 | 13.3 | 110 | 43.6 | 158 | 56.2 | 4000 |

At 100 rows this is fine. At 2000 rows an update is 56 ms here, so about a quarter of a second on a phone.

**Fix.** In order of value for effort:
- Look rows up in a `Map` in `flip.place` instead of `some`.
- Keep one ref function per row id, so refs do not churn.
- Skip the `querySelector` for a row whose element is already known.
- Then measure again. If more is needed, memoize the row.

The layout reads are needed for the slide, so they stay. They cost one layout that the browser would do anyway.

**Repeat.** `node docs/performance-review-scripts/harness-build.js .` then `node docs/performance-review-scripts/harness-bench.js .`

### 6. The parts are compiled to ES5

**What.** `tsconfig.json` sets no `target`, so TypeScript uses ES5. Every file carries helpers (`__assign` in 18 files, `__spreadArray` in 18, `__awaiter` and `__generator` in 3) and spells out defaults, optional chaining and template strings the long way.

**Numbers.** First load, gzip, ES5 as shipped against the same source at ES2020:

| Part | ES5 | ES2020 | Saved |
| --- | --- | --- | --- |
| `Button` | 5.08 KB | 4.48 KB | 12% |
| `Select` | 9.51 KB | 8.75 KB | 8% |
| `PeoplePicker` | 10.97 KB | 10.13 KB | 8% |
| `Markdown` | 12.26 KB | 10.57 KB | 14% |
| `Lightbox` | 12.79 KB | 11.73 KB | 8% |
| `ItemList` | 15.01 KB | 13.76 KB | 8% |

All of `dist/components` and `dist/internal` is 685 KB as shipped and 595 KB at ES2020.

**Fix.** Set `"target": "ES2019"` or `"ES2020"` in `tsconfig.json`. Every file in `dist/` changes, so it is one big generated diff. Apps compile the package themselves (`transpilePackages`), so their own browser targets still apply. Run all three browser suites before and after.

**Repeat.** `npx tsc -p . --target es2020 --outDir <tmp> --declaration false`, then `rollup-check.mjs` on both.

### 7. The package does not say which files have side effects

**What.** `package.json` has no `sideEffects` field. A bundler must then keep every module the barrel reaches. Importing one helper from the barrel (`import { moveItem } from 'oneslash-design-system'`) costs 20.2 KB gzip with Rollup, for a function of a few lines.

**How much it matters.** Little today. Apps import parts by path, and the barrel does not export the parts' default exports. No app on this machine imports from the barrel.

**Fix.** Add `"sideEffects": ["*.css", "./dist/designTokens.js", "./dist/internal/press.js", "./dist/browser/*"]`. `press.js` must be in the list: it adds its window listeners when it is imported. Test with one app before release.

A note for apps bundled with esbuild alone: esbuild puts the lazy icon chunk into the first load for 27 parts (about 171 KB gzip more). Rollup, and so Vite, does not. Next.js was not measured here.

**Repeat.** `node docs/performance-review-scripts/size.js .` (esbuild view, last four lines).

### 8. The npm package carries the compiled stories

**What.** `tsconfig.json` includes `**/*.tsx`, so `stories/` is compiled into `dist/stories`: 208 files, 555 KB. Apps cannot use them. The whole package is 2.5 MB packed, 11.6 MB unpacked, 1410 files. The parts and their internals are 0.88 MB of that.

**Fix.** Leave `stories` out of the build that writes `dist/` (a `tsconfig.build.json` that excludes it, with the main one kept for type checks). Check that nothing reads `dist/stories` first.

**Repeat.** `npm pack --dry-run --json`.

### 9. Small things in the run-time code

None of these showed up as a measured problem. They are listed so they are known.

- **A press keeps animating a part that is gone.** If a `Button` is removed while it is held, the spring in `internal/press.ts:108` runs on the removed element for about a second after the pointer lifts. It ends by itself and leaves nothing behind. Fix: end at once when `el.isConnected` is false.
- **`Alert` calls `onClose` after it is unmounted.** The timer at `components/alert.tsx:100` is not cleared on unmount. Fix: keep the timer in a ref and clear it.
- **`SiteHeader` with `followTone` does layout work on every scrolled frame.** `components/siteHeader.tsx:223` calls `elementsFromPoint`, then walks up from each element with `getComputedStyle`. It is once per frame and only when the prop is on. Not measured. Fix if it shows up in a profile: read the tone with an `IntersectionObserver` on the sections.
- **`prefersReducedMotion()` makes a new media query each call** (`internal/reducedMotion.ts:2`), and `press.ts` calls it on every pointer move while a part leans. Fix: make one query and read `.matches`.
- **A few transitions animate layout, not transform.** `Accordion` (`grid-template-rows`, `padding`), `Progress` (`width`), `SlidingIndicator` and `OnThisPage` (`width`, `height`). These are small boxes and older code. The new motion code writes `transform` only, plus `clip-path` on the swiped row.
- **`Markdown` parses the whole text on every render** (`components/markdown.tsx:79`). A reply of 10,460 characters streamed in 261 steps took 148 ms in total, 0.57 ms a step. Fine at chat sizes. `useMemo` on `text` would make re-renders for other reasons free.
- **`next/link` is imported by 12 parts, and `next` is not a peer dependency.** An app without Next.js cannot build `Button`. Every app today uses Next.js. Fix when a non-Next app appears: an optional peer dependency and a documented alias.

## What was checked and is fine

| Check | Result |
| --- | --- |
| Server render of 336 examples with no `window`, React 18.3.1 | 0 errors, 0 warnings |
| The same on React 19.3.1 | 0 errors, 0 warnings |
| Hydration, React 19, server in UTC | 0 messages |
| Hydration, React 18, browser in UTC and in Pacific/Auckland | 5 messages, all from finding 4. No date or time mismatch. |
| Mount and unmount under `StrictMode`, 336 examples, React 18 and 19 | 0 errors |
| Left behind after unmount: listeners, intervals, timeouts, observers, frames, DOM nodes | 0 of each, in all 336 |
| Unmount in the middle of: a held `Button`, an `ItemList` handle drag, a row swipe, a `Pager` slide, a `Pager` swipe, `OpenFrom` opening, a `Switch` drag | No error, no listener or timer left, every animation ends |
| The same with reduced motion on | No spring frames. `Pager` and `OpenFrom` jump to the end at once. |
| Clean `npm run build`, Node 20 and Node 24 | `dist/` and `native/` equal to what is committed |
| Tailwind v4.3 with the README setup | Builds in 0.17 s, 89 KB CSS |

Run-time numbers, milliseconds, median of 7:

| Part | Mount | Update | Unmount |
| --- | --- | --- | --- |
| `Button` x 1000 | 20.9 | 4.5 | 3.0 |
| `MenuItem` x 2000 | 42.3 | 10.3 | 6.2 |
| Table, 1000 rows x 6 cells | 33.4 | 5.6 | 4.4 |
| `Calendar` | 4.0 | 2.0 | 0.6 |
| `LineChart`, 60 points x 2 | 4.0 | 1.9 | 0.9 |
| `LineChart`, 1000 points x 2 | 10.3 | 3.7 | 1.0 |
| `Markdown`, 10,460 characters | 13.3 | 3.7 | 1.6 |

First-load size, Rollup, minified and gzip. The median part is under 3 KB.

| Part | gzip |
| --- | --- |
| `ItemList` | 15.0 KB |
| `Lightbox` | 12.8 KB |
| `Markdown` | 12.3 KB |
| `PeoplePicker` | 11.0 KB |
| `LineChart` | 10.6 KB |
| `Select` | 9.5 KB |
| `Calendar` | 7.8 KB |
| `Composer` | 7.6 KB |
| `Button` | 5.1 KB |
| `Pager` | 4.0 KB |
| `OpenFrom` | 3.0 KB |

Importing one part does not pull in parts it does not use. `Button` brings 8 ODS files: itself, `IconSlot`, the loading mark, the shared styles and the press code. The press code adds about 3.5 KB minified to every part that can be pressed, and sets nine listeners on `window` once for the whole page.

Style files: `tokens.css` 4.4 KB, a theme 8.5 to 13.4 KB, `theme.css` 18.2 KB, `typography.css` 2.8 KB. The browser bundle is `ods.js` 1.14 MB (React and the whole icon set inside) and about 83 KB of CSS per theme. That bundle is for pages with no bundler, so its size is a choice, not a fault.

Not covered: Safari and Firefox timings, real phones, the Swift package and the Android library, and Next.js bundle output.

## Test suites

Every suite passed every time. Nothing was flaky in these runs. `retries` is 0, so a pass is a real pass.

| Suite | Tests | Runs | Result | Wall time |
| --- | --- | --- | --- | --- |
| `npm test`, Node 20 (build included) | 1433, plus the date tests in two time zones | 1 | pass | 16 s |
| `npm test`, Node 24 | the same | 1 | pass | 13 s |
| `npm run check:contrast` | | 1 | pass | under 1 s |
| `npm run build-storybook` | | 1 | | 11 s |
| `npm run test:interactions` | 768 | 3 | 768 of 768 each time | 215 to 216 s |
| `npm run test:motion` (Chromium and WebKit) | 182, 1 skipped | 3 | 181 of 181 each time | 64 s |
| `npm run test:visual` | 2040 snapshots | 2 | 2040 of 2040 each time | 215 to 220 s |
| `npm run test:browser-bundle` | 5 | 1 | pass | 13 s |

Two of the interaction runs shared the machine with other browser work from this review and still passed.

What could be better:

- **Fixed waits.** `tests/interactions.spec.ts` has 98 `waitForTimeout` calls that add up to 116 seconds of sleeping, out of 835 seconds of test time. Nine of them wait 5.5 seconds for a toast to close itself. Playwright's clock (`page.clock`, which `tests/stories.spec.ts` already uses) can move time forward instead. A fixed wait is also where a slow CI machine would first go wrong.
- **Slow tests.** 73 interaction tests take over 3 seconds. The slowest are 19.9 s ("...Play or Pause is the first control"), 16.1 s ("offers Stop Here and Try Step Again...") and 12 s ("...deleting every invoice shows the empty list").
- **One browser.** The interaction and visual suites run in Chromium only. Motion also runs in WebKit. Nothing runs in Firefox.
- **None of it is in CI.** See finding 2.

## Recommended order

1. **Finding 1, the docs part.** Change the scan glob in the three docs. Then change it in the six apps. Small, safe, and it gives each v3 app about 22 seconds a build.
2. **Finding 3.** Name the three types and add the order test. Small, and it protects the next release from the failure that held back 2.44.0.
3. **Finding 4.** Import the six icons in the four parts. Small, and it removes a 164 KB download and the React 18 hydration messages.
4. **Finding 2.** Put the interaction suite in CI. Medium effort, mostly finding the right runner.
5. **Finding 5.** The three cheap `ItemList` fixes, then measure again.
6. **Finding 9**, the first two items (`press` on a removed part, the `Alert` timer). Small.
7. **Findings 6, 7 and 8** together, as one "how the package is built" change with a full browser test run, since each one touches every generated file or the package manifest.

Items 1 to 3 and 6 fit in one patch release. Item 7 is better as its own release.

## How to repeat everything

From the repo root, after `npm ci` and `npm run build`:

```
node docs/performance-review-scripts/size.js .
node docs/performance-review-scripts/rollup-check.mjs . button.jsx itemList.jsx pagination.jsx
node docs/performance-review-scripts/dts-order.js .
node docs/performance-review-scripts/harness-build.js .
TZ=UTC node docs/performance-review-scripts/harness-ssr.js
node docs/performance-review-scripts/harness-stability.js . UTC
node docs/performance-review-scripts/harness-stability.js . Pacific/Auckland
node docs/performance-review-scripts/harness-bench.js .
node docs/performance-review-scripts/harness-midmotion.js .
```

The harness writes its bundles and results to the system temp folder (`ods-perf`), or to `ODS_PERF_OUT` when set. For React 19, install `react@19` and `react-dom@19` in an empty folder and set `REACT_DIR` to it before `harness-build.js`. For a Playwright JSON report, `node docs/performance-review-scripts/suite-report.js <report>` lists failures and the slowest tests.

## What was fixed after the review

The owner asked for every finding to be fixed in the recommended order. This is what changed and what it measured afterwards. Findings 6, 7 and 8 are on their own branch, because they are one separate release.

| Finding | Change | After |
| --- | --- | --- |
| 1 | The scan glob in `README.md`, `MIGRATION_GUIDE.md` and `DESIGN.md` is now `dist/{components,internal}/**/*.{js,jsx}`. The five app repos have the same change. | 0.42 s for a Tailwind v3 build, from 22.8 s. |
| 3 | `Button`, `IconButton` and `SourceCard` name their type. `scripts/dts-order.test.js` builds the type files in two orders and fails on any difference. | 0 files differ in all 8 orders. The test takes 8 seconds. The built type files did not change. |
| 4 | See the note below. | No part loads the icon set by itself. React 18 hydrates all 336 examples with 0 messages, from 5. |
| 2 | `ci.yml` has a `browser` job: it builds Storybook and runs the interaction tests on Linux. | See the pull request for its first run. |
| 5 | `flip.place` looks rows up in a `Map`. Each row keeps one ref function. The handle is looked up once per row. | Table below. |
| 9 | A press ends at once when its part is no longer in the page. `Alert` clears its closing timer when it is unmounted. | No frames are asked for after a held `Button` is removed. |

**A correction to finding 4.** The review named four parts. There were six places more:

- `Pagination` in its `compact` look also passed two names, to `IconButton`.
- `Alert` passed `"X"` to its close button. `Toaster` shows alerts, so every toast with a close button loaded the icon set.
- The five examples with the React 18 message passed names themselves. Three of them could pass a component at once. The other two used `Card` (`icon`) and `TabbedPanels` (`decoIcon`), which only took a name. Both, and `Tab`, now also take an icon component or an element, as `Button` already does. A name still works.

About 100 of the 336 examples still passed an icon name somewhere at that point. A later change moved all of them to icon components. `MenuItem` and `SearchDialog` results gained a component form for it, and `scripts/case-icons.test.js` fails if a name comes back.

**`ItemList` after finding 5.** Milliseconds for one update (choosing another row), median of 7:

| Rows | Plain | `onReorder` before | `onReorder` after | `onReorder` + `rowAction` before | after |
| --- | --- | --- | --- | --- | --- |
| 100 | 2.9 | 4.5 | 3.9 | 5.4 | 3.7 |
| 500 | 5.1 | 11.2 | 9.1 | 13.1 | 11.1 |
| 2000 | 12.4 | 43.6 | 32.1 | 56.2 | 44.0 |

Mount times did not change. What is left at 2000 rows is the two layout reads per row, which the slide needs, and the handles the rows draw. Memoizing the row is the next step if a list of that size ever ships.

**`ItemList` with memoized rows.** A later change made each row its own memoized part. A row renders again only when something it shows has changed. Its handlers read the list's latest state when an event comes in, so a new `onSelect`, `onReorder` or `rowAction` object on every render does not undo it. Milliseconds for one update, median of 7, same machine and run:

| Rows | Plain before | after | `onReorder` before | after | `onReorder` + `rowAction` before | after |
| --- | --- | --- | --- | --- | --- | --- |
| 100 | 2.7 | 1.1 | 4.7 | 1.5 | 3.0 | 0.9 |
| 500 | 4.0 | 0.9 | 8.7 | 1.8 | 11.2 | 1.9 |
| 2000 | 12.7 | 2.0 | 34.0 | 5.1 | 46.5 | 5.3 |

Mount and unmount times are the same within noise. The two layout reads per row are still made on each update. One limit: a `rowAction.icon` given as a new element on every render (`icon: <Archive />` written inline) makes every row render again. Pass the component (`icon: Archive`) or keep the element between renders.

**Checks on the fixed code.** `npm test` 1434 of 1434, contrast 0 failed, `dist/` and `native/` rebuilt. Server render of 336 examples: 0 errors. Strict mode and unmount: 0 errors and nothing left behind. The browser suites are in the pull request text.

## Findings 6, 7 and 8, on their own branch

These three change every built file, so they are one change and one release of their own.

| Finding | Change | After |
| --- | --- | --- |
| 6 | `tsconfig.json` sets `"target": "ES2020"`. | No helper is left in `dist/components` or `dist/internal`. First load, gzip: `Button` 4.51 KB from 5.08, `Select` 8.79 from 9.51, `PeoplePicker` 10.17 from 10.97, `Markdown` 10.61 from 12.26, `Lightbox` 11.76 from 12.79, `ItemList` 13.88 from 15.01. |
| 7 | `package.json` has `sideEffects`: the CSS files, `dist/designTokens.js`, `dist/internal/press.js` and `dist/browser`. | One helper from the barrel, bundled with esbuild: 4.4 KB gzip, from 202 KB. A `Button` bundle still holds the press listeners. |
| 8 | `npm run build` compiles with `tsconfig.build.json`, which leaves `stories` out, then type-checks everything with `tsconfig.json`. `dist/stories` is gone. | The npm package is 1202 files and 2.37 MB packed, from 1410 files and 2.54 MB. |

**Checks.** `npm test` 1434 of 1434. Contrast 0 failed. Interactions 768 of 768, motion 181 passed and 1 skipped, visual 2040 of 2040 with no snapshot changed, browser bundle 5 of 5. The 336 examples, bundled from the ES2020 files: server render 0 errors, React 18 hydration 0 messages, strict mode and unmount 0 errors and nothing left behind.

**What an app should know.** The files in `dist/` now use ES2020 syntax, such as `?.` and `??`. An app that sets `transpilePackages`, as the README says, compiles them for its own browsers. An app that does not, and that must run in a browser older than 2020, would need to add it.
The docs site (Next.js 15) was built against the packed package: the build passed.
