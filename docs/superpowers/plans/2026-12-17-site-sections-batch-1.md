# Site sections, batch 1: top and bottom of every page. Implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship `SiteSection` and `Closing`, and extend `SiteHeader` and `SiteFooter`, so a page can have a glass or clear header, framed and toned sections that fade in, and a footer that closes the page with a large logo and rolling links.

**Architecture:** Plain React parts in `components/`, styled with ODS Tailwind classes that work in v3 and v4. Motion is CSS transitions plus one `IntersectionObserver`, and stops with reduced motion. Two keyframes and one easing ship through the token build, so every theme file carries them. Released markup stays byte-identical when the new props are left out.

**Tech Stack:** React 18/19, TypeScript, Tailwind v3 preset and v4 theme, node:test on the compiled `dist/`, Playwright on Storybook.

**Spec:** `docs/superpowers/specs/2026-12-17-site-sections-design.md` (batch 1). Inventory: `docs/superpowers/specs/2026-12-17-site-sections-inventory.md`.

**Worktree:** `/Users/jk/Desktop/oneSlash/design-system-site-sections`, branch `feat/site-sections-batch-1`, cut from `origin/main` at 2.38.0.

## Global Constraints

- No new dependency. Motion is CSS, plus `IntersectionObserver` where CSS cannot do it.
- No new color token. Glows use the theme accent colors.
- Released markup stays byte-identical when the new props are not used.
- The same classes work in Tailwind v3 and v4.
- Every pointer action has a keyboard way.
- Every motion uses `useReducedMotion` or `motion-reduce:` and is off for a reader who asks.
- A row in `native/mapping.js` for each new file in `components/`.
- Case text: plain words, short sentences, no em dashes. Examples are for Acme and Dana Lee. No product names in published output.
- `tone="inverse"` is dark on light only: it puts the theme's `.dark` class on the section. No theme file changes.
- Released case option ids keep their look. New layouts come in as new options.
- Run `npm test`, `npm run check:contrast`, `npm run build` (commit `dist/` and `native/`), then `npm run build-storybook`, `npm run test:interactions`, `npm run test:visual` (macOS).
- The owner reviews the batch before it is merged or released: rule text, each new part in light and dark, each option with its "use when" line. No version bump, merge or release before the owner's yes.

## Review Focus

1. **No script yet, or no script at all.** A page served before hydration, or with scripts off, shows every section's content. Nothing is hidden by the server markup. Test in Task 4.
2. **Reduced motion.** Glow, rings, reveal, letter roll and the header's clear-to-glass change do not move. Content is in its final place. Tests in Tasks 2, 3 and 4.
3. **A screen reader on a rolled link.** The link's name is read once, as a word, not letter by letter. Test in Task 2.
4. **A page loaded mid-scroll.** `surface="clear-until-scrolled"` is glass at once when the page opens already scrolled, such as after a reload or a `#hash` link. Test in Task 3.
5. **An inverse section on a page already in dark mode.** It looks like the page, with no broken colors, and a sticky child inside a section with a glow still sticks. Tests in Task 4.

---

### Task 0: Set up the worktree

- [ ] **Step 1:** `cd /Users/jk/Desktop/oneSlash/design-system-site-sections && npm ci`
- [ ] **Step 2:** `npm test`. Expected: all pass on the untouched branch. If not, stop and report.
- [ ] **Step 3:** Capture the released markup before any change, for the byte tests in Tasks 3 and 6. Save to `scripts/fixtures/site-parts-2.38.0.json` the `renderToStaticMarkup` output of: `SiteHeader` with brand, links, actions, phoneAction; with `nav`; with `sectionLinks`; with no links. `SiteFooter` with brand, columns, links, legal; with links only; with nothing. Use the same props as `scripts/components.test.js` near line 2781. Commit.

### Task 1: Motion tokens

**Files:**
- Modify: `designTokens.js` (`motion`), `scripts/tokens/emit-tokens-css.js`
- Test: `scripts/tokens/emit-tokens-css.test.js`, `scripts/tokens/emit-v4.test.js`, `scripts/tokens/emit-preset.test.js`

**Interfaces:**
- Produces: CSS variables `--os-ease-section: cubic-bezier(0.625, 0.05, 0, 1)` and `--os-duration-section: 600ms`. Classes `ease-section` and `duration-[var(--os-duration-section)]`. Keyframes `os-glow-drift` and `os-rings-turn` in `tokens.css`, so every theme file has them.

- [ ] **Step 1: Write the failing tests**

```js
test('tokens.css has the section easing, duration and the two keyframes', () => {
  const css = emitTokensCss(tokens);
  assert.match(css, /--os-ease-section: cubic-bezier\(0\.625, 0\.05, 0, 1\);/);
  assert.match(css, /--os-duration-section: 600ms;/);
  assert.match(css, /@keyframes os-glow-drift \{/);
  assert.match(css, /@keyframes os-rings-turn \{/);
});
test('v4 theme and v3 preset expose ease-section', () => {
  assert.match(emitV4(tokens), /--ease-section: var\(--os-ease-section\);/);
  assert.equal(emitPreset(tokens).theme.extend.transitionTimingFunction.section, 'var(--os-ease-section)');
});
```

Match each test file's own way of calling its emitter.

- [ ] **Step 2:** Run `node --test scripts/tokens/`. Expected: the new tests fail.
- [ ] **Step 3:** Add `section: '600ms'` to `motion.duration` and `section: 'cubic-bezier(0.625, 0.05, 0, 1)'` to `motion.easing`. In `emit-tokens-css.js`, append after the `:root` block:
  - `os-glow-drift`: from `translate(-4%, 0) scale(1)` to `translate(4%, -3%) scale(1.08)`. Used with `alternate`.
  - `os-rings-turn`: from `rotate(0deg)` to `rotate(360deg)`.
- [ ] **Step 4:** `npm run build:tokens && node --test scripts/tokens/`. Expected: pass. If native emitters also write the new motion values, keep the regenerated `native/` files.
- [ ] **Step 5:** `npm test`, then commit `designTokens.js scripts/tokens dist native`: `feat(tokens): section easing, duration and glow keyframes`.

### Task 2: Letter roll

**Files:**
- Create: `internal/rollText.tsx`
- Test: `scripts/site-sections.test.js` (new; the batch's test file, following `scripts/gaps-I.test.js`)

**Interfaces:**
- Produces: `export function RollText({ text }: { text: string }): JSX.Element`. It goes inside a link that has the class `group`. Shared by `SiteHeader` and `SiteFooter`, not public.

- [ ] **Step 1: Write the failing tests**

```js
test('RollText says its words once and draws each letter hidden', () => {
  const out = html(h('a', { href: '/a', className: 'group' }, h(RollText, { text: 'Pricing' })));
  assert.match(out, /<span class="sr-only">Pricing<\/span>/);
  assert.equal((out.match(/data-roll-letter/g) || []).length, 7);
  assert.match(out, /<span aria-hidden="true"[^>]*>/);
});
test('RollText keeps spaces and moves only without reduced motion', () => {
  const out = html(h(RollText, { text: 'Log in' }));
  assert.match(out, / /);
  assert.match(out, /group-hover:-translate-y-\[1\.3em\]/);
  assert.match(out, /group-focus-visible:-translate-y-\[1\.3em\]/);
  assert.match(out, /motion-reduce:transition-none/);
  assert.match(out, /motion-reduce:!translate-y-0|motion-reduce:group-hover:translate-y-0/);
});
```

- [ ] **Step 2:** `npm run build && node --test scripts/site-sections.test.js`. Expected: fail, module missing.
- [ ] **Step 3:** Implement. Each letter is an `inline-block` span with `[text-shadow:0_1.3em_currentColor]`, `transition-transform duration-[var(--os-duration-section)] ease-section`, and `transitionDelay: i * 10ms` as a style. The outer span is `overflow-hidden inline-flex` with `leading-[1.3em]`. Focus moves the letters too, so the keyboard sees what the pointer sees.
- [ ] **Step 4:** Run the tests. Expected: pass.
- [ ] **Step 5:** Commit: `feat: RollText for rolling link letters`.

### Task 3: `SiteHeader` surface, centered links and roll

**Files:**
- Modify: `components/siteHeader.tsx`
- Test: `scripts/site-sections.test.js`, `tests/interactions.spec.ts`, `stories/SiteHeader.stories.tsx`, `stories/SiteHeader.probe.stories.tsx`

**Interfaces:**
- Consumes: `RollText` (Task 2), `ease-section` (Task 1).
- Produces: new optional props on `SiteHeaderProps`:
  - `surface?: 'solid' | 'glass' | 'clear-until-scrolled' | 'clear'`, default `'solid'`
  - `linksAlign?: 'start' | 'center'`, default `'start'`
  - `linkMotion?: 'none' | 'roll'`, default `'none'`
  - Exported type `SiteHeaderSurface`.

- [ ] **Step 1: Write the failing tests**

```js
test('SiteHeader without the new props matches 2.38.0 byte for byte', () => {
  for (const [name, props] of headerCases) assert.equal(html(h(SiteHeader, props)), fixture.siteHeader[name], name);
});
test('SiteHeader glass is see-through page color with blur and a hairline', () => {
  const out = html(h(SiteHeader, { ...full, surface: 'glass' }));
  assert.match(out, /<header[^>]*class="[^"]*bg-background-default\/80[^"]*backdrop-blur-md[^"]*border-b/);
});
test('SiteHeader clear has no bar color and no hairline', () => {
  const header = html(h(SiteHeader, { ...full, surface: 'clear' })).match(/<header[^>]*>/)[0];
  assert.doesNotMatch(header, /bg-background-default|border-b/);
});
test('SiteHeader clear-until-scrolled is clear on the server and says so', () => {
  assert.match(html(h(SiteHeader, { ...full, surface: 'clear-until-scrolled' })), /<header[^>]*data-scrolled="false"/);
});
test('SiteHeader linksAlign center puts the Main nav in the middle from md', () => {
  assert.match(html(h(SiteHeader, { ...full, linksAlign: 'center' })), /<nav aria-label="Main" class="[^"]*md:flex[^"]*justify-center/);
});
test('SiteHeader linkMotion roll rolls the bar links but not the menu links', () => {
  const out = html(h(SiteHeader, { ...full, linkMotion: 'roll' }));
  assert.match(out, /<nav aria-label="Main"[^>]*>.*data-roll-letter/s);
});
```

Interaction tests in `tests/interactions.spec.ts`, on a new `SiteHeader` story "Surfaces" with a tall page:

```ts
test('clear-until-scrolled turns to glass after 8px and back', ...)   // data-scrolled false, scroll 20, true, scroll 0, false
test('clear-until-scrolled is glass at once when the page opens scrolled', ...) // goto with #far-heading, expect data-scrolled="true" before any scroll
test('reduced motion: the bar changes at once, with no transition', ...) // emulateMedia reducedMotion, computed transition-duration is 0s
test('glass: the page shows through blurred', ...) // computed backdrop-filter contains blur
```

- [ ] **Step 2:** Run. Expected: the new tests fail; the byte test passes.
- [ ] **Step 3:** Implement.
  - With `surface` left out or `'solid'`, the `<header>` class string is exactly today's.
  - `glass`: `sticky top-0 z-10 border-b border-misc-divider bg-background-default/80 backdrop-blur-md`.
  - `clear`: `sticky top-0 z-10`.
  - `clear-until-scrolled`: `data-scrolled` from a passive scroll listener with `scrollY > 8`. It is read once on mount, so a page that opens scrolled is glass at once. Classes are clear by default, and `data-[scrolled=true]:` adds the glass classes. Transition on `background-color, border-color, backdrop-filter` with `duration-[var(--os-duration-section)] ease-section motion-reduce:transition-none`.
  - `linksAlign="center"`: from md the Main nav is `md:flex md:justify-center`, and the brand and actions get the same `flex-1` basis, so the links sit in the true middle.
  - `linkMotion="roll"`: bar links render `RollText` and get `group`. Menu links stay as today.
  - Check that `bg-background-default/80` compiles in both the v3 preset and v4 theme. If the v3 preset gives no alpha slot, use `bg-[rgb(var(--os-color-background-default)/0.8)]` instead, in both.
- [ ] **Step 4:** `npm run build && node --test scripts/site-sections.test.js scripts/components.test.js`, then `npm run build-storybook && npx playwright test tests/interactions.spec.ts -g SiteHeader`. Expected: pass.
- [ ] **Step 5:** Commit: `feat: SiteHeader glass and clear surfaces, centered links, rolling letters`.

### Task 4: `SiteSection`

**Files:**
- Create: `components/siteSection.tsx`, `stories/SiteSection.stories.tsx`
- Modify: `index.ts`, `native/mapping.js`
- Test: `scripts/site-sections.test.js`, `tests/interactions.spec.ts`

**Interfaces:**
- Consumes: `useReducedMotion`, keyframes from Task 1.
- Produces: `export default function SiteSection(props: SiteSectionProps)` and named export, with:
  - `frame?: 'open' | 'panel' | 'rails'` (default `'open'`)
  - `tone?: 'page' | 'inverse'` (default `'page'`)
  - `glow?: 'none' | 'soft' | 'rings'` (default `'none'`)
  - `reveal?: boolean`
  - `id?: string`, `'aria-labelledby'?: string`, `children: React.ReactNode`
  - Children marked `data-reveal` are the ones that fade in.
  - `toneTurn` and `fadeUnderHeader` are batch 4. Do not add them now.

- [ ] **Step 1: Write the failing tests**

```js
test('SiteSection is a <section> with the page width and section padding', () => {
  const out = html(h(SiteSection, { id: 'about' }, 'c'));
  assert.match(out, /^<section id="about"[^>]*>/);
  assert.match(out, /max-w-page-wide/);
});
test('SiteSection panel is a rounded panel 8px from the window edge', () => {
  assert.match(html(h(SiteSection, { frame: 'panel' }, 'c')), /class="[^"]*px-2[^"]*".*class="[^"]*rounded-/s);
});
test('SiteSection rails draws a hairline on each side and on top', () => {
  assert.match(html(h(SiteSection, { frame: 'rails' }, 'c')), /border-x border-misc-divider[^"]*border-t|border-t[^"]*border-x border-misc-divider/);
});
test('SiteSection inverse puts .dark on the section and paints its own background', () => {
  assert.match(html(h(SiteSection, { tone: 'inverse' }, 'c')), /^<section class="[^"]*\bdark\b[^"]*bg-background-default[^"]*text-fg-primary/);
});
test('SiteSection glow is hidden from readers, clips without breaking sticky, and stops with reduced motion', () => {
  const out = html(h(SiteSection, { glow: 'soft' }, 'c'));
  assert.match(out, /aria-hidden="true"/);
  assert.match(out, /overflow-clip/);
  assert.doesNotMatch(out, /overflow-hidden/);
  assert.match(out, /motion-reduce:animate-none|motion-reduce:\[animation:none\]/);
});
test('SiteSection reveal hides nothing in the server markup', () => {
  const out = html(h(SiteSection, { reveal: true }, h('p', { 'data-reveal': '' }, 'Hello')));
  assert.doesNotMatch(out, /data-reveal-armed/);
  assert.match(out, /<p data-reveal="">Hello<\/p>/);
});
```

Interaction tests on `SiteSection` stories:

```ts
test('reveal: children fade in one after another when the section is 15% in view', ...) // data-revealed on each, delays increase
test('reveal with reduced motion: never armed, children visible at once', ...)
test('reveal with scripts off: every child is visible', ...) // javaScriptEnabled: false context, opacity 1
test('inverse on a dark page looks like the page', ...)    // html.dark, section bg equals body bg
test('a sticky child inside a glow section still sticks', ...) // scroll, child top stays at its sticky offset
test('glow and rings do not move with reduced motion', ...) // computed animation-name none
```

- [ ] **Step 2:** Run. Expected: fail, module missing.
- [ ] **Step 3:** Implement.
  - `open`: `<section>` > `div.mx-auto.w-full.max-w-page-wide.px-xlarge.md:px-xxlarge.py-section`.
  - `panel`: `<section class="px-2">`, inner div with `Surface`'s panel color and its largest radius, then the same inner width div. Take the color and radius classes from `components/surface.tsx`. Do not invent new ones.
  - `rails`: the inner width div also gets `border-x border-t border-misc-divider`, so stacked sections draw one continuous rail.
  - `inverse`: adds `dark bg-background-default text-fg-primary` to `<section>`.
  - Glow: section gets `relative isolate overflow-clip`. `soft` is one `aria-hidden` `pointer-events-none absolute` blurred radial gradient in the accent color, at the foot, with `[animation:os-glow-drift_24s_ease-in-out_infinite_alternate] motion-reduce:[animation:none]`. `rings` is three dashed circles in `border-misc-divider`, centered behind the content, turning with `os-rings-turn` over 120s.
  - Reveal: a client effect. When `reveal` is set and `useReducedMotion()` is false, set `data-reveal-armed` on the section, give each `[data-reveal]` child the style `--os-reveal-i: <index>`, and observe them with one `IntersectionObserver` at threshold 0.15. On intersect, set `data-revealed` and stop watching that child. The hiding classes on `<section>` only apply under the armed attribute: `[&[data-reveal-armed]_[data-reveal]:not([data-revealed])]:opacity-0` and `translate-y-[18px]`. The transition is opacity and transform with `duration-[var(--os-duration-section)] ease-section` and delay `calc(var(--os-reveal-i)*80ms)`.
  - Add `export * from './components/siteSection';` to `index.ts`. Add a mapping row: `{ ods: 'siteSection', swiftui: NA, compose: NA, note: 'A site is web only. In an app a screen groups content in a List Section.' }`.
- [ ] **Step 4:** `npm run build && node --test scripts/site-sections.test.js`, then Storybook and `npx playwright test tests/interactions.spec.ts -g SiteSection`. Expected: pass.
- [ ] **Step 5:** Commit: `feat: SiteSection with frame, tone, glow and reveal`.

### Task 5: `Closing`

**Files:**
- Create: `components/closing.tsx`, `stories/Closing.stories.tsx`
- Modify: `index.ts`, `native/mapping.js`
- Test: `scripts/site-sections.test.js`

**Interfaces:**
- Produces: `export default function Closing(props: ClosingProps)` and named export, with:
  - `layout?: 'band' | 'centered'` (default `'band'`)
  - `title: string`, `lead?: string`, `actions: React.ReactNode`, `note?: string`, `mark?: React.ReactNode`
  - `headingLevel?: 2 | 3` (default 2)
  - It draws no section around itself. Glow and frame come from `SiteSection`.

- [ ] **Step 1: Write the failing tests**

```js
test('Closing band is today\'s cta-band: a Surface, an h2, a lede and the actions', () => {
  const out = html(h(Closing, { title: 'Bring your team', lead: 'Start on Free.', actions: h('a', { href: '#s' }, 'Sign Up') }));
  assert.match(out, /<h2[^>]*>Bring your team<\/h2>/);
  assert.match(out, /Start on Free\./);
});
test('Closing centered centers its words, and the mark comes first, hidden when it is a picture', () => {
  const out = html(h(Closing, { layout: 'centered', title: 'T', actions: 'a', mark: h('img', { alt: '' }) }));
  assert.match(out, /text-center/);
  assert.ok(out.indexOf('<img') < out.indexOf('<h2'));
});
test('Closing note sits under the actions', () => {
  const out = html(h(Closing, { title: 'T', actions: h('span', null, 'ACT'), note: 'No card needed.' }));
  assert.ok(out.indexOf('ACT') < out.indexOf('No card needed.'));
});
```

- [ ] **Step 2:** Run. Expected: fail.
- [ ] **Step 3:** Implement from the parts in `cases/page-end/cta-band.tsx`: `Surface padding="xlarge"`, `Heading size="h4"`, `Paragraph tone="secondary" measure="lede"`, `Cluster`. In `centered`, `Stack` with `items-center text-center`, `Heading size="h2"`, and the Cluster centered. Note: `Paragraph` in `text-caption text-fg-secondary`. Add the export and a mapping row `{ ods: 'closing', swiftui: NA, compose: NA, note: 'A site is web only. An app screen ends with its content.' }`.
- [ ] **Step 4:** Run. Expected: pass.
- [ ] **Step 5:** Commit: `feat: Closing, a page's last words and actions`.

### Task 6: `SiteFooter` closing, large logo, brand beside, roll, badge

**Files:**
- Modify: `components/siteFooter.tsx`
- Test: `scripts/site-sections.test.js`, `stories/SiteFooter.stories.tsx`

**Interfaces:**
- Consumes: `RollText` (Task 2), `Closing` (Task 5) as content of `closing`.
- Produces: new optional props on `SiteFooterProps`:
  - `closing?: React.ReactNode`: first in the footer, before the brand
  - `largeLogo?: boolean`: the brand name very large across the foot
  - `brandBeside?: boolean`: brand, `badge` and `legal` in a column beside the link columns from md
  - `linkMotion?: 'none' | 'roll'` (default `'none'`)
  - `badge?: React.ReactNode`: next to the brand

- [ ] **Step 1: Write the failing tests**

```js
test('SiteFooter without the new props matches 2.38.0 byte for byte', () => {
  for (const [name, props] of footerCases) assert.equal(html(h(SiteFooter, props)), fixture.siteFooter[name], name);
});
test('SiteFooter closing comes before the brand and the Footer nav', () => {
  const out = html(h(SiteFooter, { ...fullFooter, closing: h('div', { id: 'end' }, 'END') }));
  assert.ok(out.indexOf('END') < out.indexOf('aria-label="Footer"'));
});
test('SiteFooter largeLogo draws the name large and hidden, after the legal line', () => {
  const out = html(h(SiteFooter, { ...fullFooter, largeLogo: true }));
  assert.match(out, /<p aria-hidden="true" class="[^"]*text-\[clamp\([^"]*">Acme<\/p>/);
  assert.ok(out.indexOf('© 2026') < out.lastIndexOf('>Acme<'));
});
test('SiteFooter brandBeside puts brand and legal in their own column from md', () => {
  assert.match(html(h(SiteFooter, { ...fullFooter, brandBeside: true })), /md:grid-cols-\[minmax\(0,1fr\)_minmax\(0,2fr\)\]/);
});
test('SiteFooter badge sits right after the brand link', () => {
  const out = html(h(SiteFooter, { ...fullFooter, badge: h('span', { id: 'b' }, 'BADGE') }));
  assert.match(out, /<a href="#top"[^>]*>Acme<\/a><span id="b">BADGE<\/span>/);
});
test('SiteFooter roll rolls the footer links and keeps the new-tab words', () => {
  const out = html(h(SiteFooter, { ...fullFooter, linkMotion: 'roll' }));
  assert.match(out, /data-roll-letter/);
  assert.match(out, /\(opens in a new tab\)/);
});
```

- [ ] **Step 2:** Run. Expected: new tests fail, byte test passes.
- [ ] **Step 3:** Implement. Keep today's tree when no new prop is set. The large logo is the brand `name` in `text-fg-primary font-semibold leading-none tracking-tight text-[clamp(4rem,18vw,14rem)]`, `aria-hidden="true"`, since the brand link already names the site. A rolled `FooterLink` wraps `RollText` inside `Link` with `group`, and keeps `announceNewTab`.
- [ ] **Step 4:** Run, plus `node --test scripts/components.test.js`. Expected: pass.
- [ ] **Step 5:** Commit: `feat: SiteFooter closing, large logo, brand beside, rolling links`.

### Task 7: Cases

**Files:**
- Modify: `cases/site-header/case.js`, `cases/site-footer/case.js`, `cases/page-end/case.js`
- Create: `cases/site-header/glass.tsx`, `cases/site-header/clear-until-scrolled.tsx`, `cases/site-footer/closing.tsx`, `cases/site-footer/brand-beside.tsx`, `cases/page-end/centered.tsx`

**Interfaces:**
- Consumes: everything above.

New options. Keep released ids and examples as they are.

| Case | Option id | Title | Use when |
|---|---|---|---|
| site-header | `glass` | Glass bar over the page | The page scrolls under the bar and should stay faintly in view. |
| site-header | `clear-until-scrolled` | Clear until the page scrolls | The hero's color or picture should reach the top of the window. |
| site-footer | `closing` | The page closes in the footer | The closing words and the footer read as one last block, with a large logo. |
| site-footer | `brand-beside` | Brand beside the links | The brand needs a line of its own, such as what the site is, next to many link columns. |
| page-end | `centered` | Centered closing words | A short closing line and its actions should stand alone at the end, over a soft glow. |

Rule text:
- `site-footer` `dont`: replace 'Do not put a sales pitch, a heading or a Button in the footer. Use a call to action band above it.' with 'Do not put a heading or a Button in the footer, except the page's closing words and one Button in `closing`.'
- `site-footer` `do`: add 'Pass `Closing` as `closing` to end the page inside the footer. Use the same action labels as the header and the hero.' and 'Use `linkMotion="roll"` and `largeLogo` together or not at all. They are one look.'
- `site-header` `do`: add 'Use `surface="glass"` when the page scrolls under the bar. Use `surface="clear-until-scrolled"` when the hero should reach the top of the window. Both stay readable: the bar turns solid enough to read over any section.' and 'Use `linksAlign="center"` with three to five links. With fewer, keep them at the start.'
- `page-end` `do`: add 'Use `Closing layout="centered"` inside `SiteSection glow="soft"` for `centered`.'
- Update `notBuiltYet` lines only where they now say a part is missing. Keep `seenIn` paths.

- [ ] **Step 1:** Write the five examples for Acme, each a full small page, the footer ones with `PageShell` content above as `columns.tsx` does. Each example uses only ODS parts.
- [ ] **Step 2:** `npm run build`. Expected: the case validator passes, and `dist/cases.json` and `dist/cases/*.md` include the new options.
- [ ] **Step 3:** `npm test`. Expected: pass, including `scripts/cases/render.test.js` and `ods-only.test.js` for the new examples.
- [ ] **Step 4:** `grep -rn "—" cases/site-header cases/site-footer cases/page-end`. Expected: nothing.
- [ ] **Step 5:** Commit: `feat(cases): glass and clear headers, closing footer, centered page end`.

### Task 8: Full checks and screenshots

- [ ] **Step 1:** `npm test && npm run check:contrast && npm run build`. Expected: pass. Commit any change in `dist/` and `native/`.
- [ ] **Step 2:** `npm run build-storybook && npm run test:interactions`. Expected: pass.
- [ ] **Step 3:** `npm run test:visual`. The new stories and case options have no snapshots yet: run `npm run test:visual:update` for the new ones only, and check that no released snapshot changed. Any released snapshot that changes is a bug: fix it, do not update it.
- [ ] **Step 4:** Commit: `test: snapshots for site sections batch 1`.

### Task 9: Owner review

- [ ] **Step 1:** Push the branch and open a draft PR. Do not merge.
- [ ] **Step 2:** Publish a private review page, as for earlier batches: each new part and each new case option in light and dark, at 1280 and 390, the "use when" line under each, the rule text changes as before and after, and numbered calls with my pick.
- [ ] **Step 3:** Wait for the owner's answer. Fix what they ask, then repeat Task 8.

### Task 10: Release, after the owner's yes only

- [ ] **Step 1:** Bump `version` to 2.39.0, add `CHANGELOG.md` and `RELEASE_NOTES.md` entries, `npm run build`, commit, and merge. CI publishes. Never `npm publish` or tag by hand.
- [ ] **Step 2:** Add the new parts and options to the docs site, and re-sync the five Claude design system artifacts, as after earlier releases.
- [ ] **Step 3:** Clean up: switch to `main`, fast-forward, delete the branch and the worktree.
