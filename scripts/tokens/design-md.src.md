# oneSlash design system (ODS)

ODS is the oneSlash design system. One source, `designTokens.js`, defines every color, spacing step, radius and type role. The build turns it into CSS themes and Tailwind presets for the web, a Swift package for Apple apps, and `tokens.json` in the W3C design tokens format. The tables in this file are generated from the same source, so they match the tokens exactly.

Before you lay out a page or an agent behaviour, check the Cases section at the end of this file.

## Using ODS on the web

The package ships Tailwind class names, CSS variables and untranspiled `.jsx`. Each app compiles the components itself and picks one theme.

1. Import one theme file from `oneslash-design-system/themes/`. It includes `tokens.css`.
   - `default.css`: light and dark switched by a `.dark` class on `<html>`.
   - `default-auto.css`: follows the OS (`.light` opts out of OS dark).
   - `forest.css`, `clay.css`, `indigo.css`, `wine.css`: brand themes. Each has an `-auto` version.
2. Tailwind v3: add `presets: [require("oneslash-design-system/tailwind")]`, or `oneslash-design-system/tailwind-auto` for OS-driven dark mode. Without the preset the components render unstyled.
3. Tailwind v4: import `oneslash-design-system/theme.css` (or `theme-auto.css`), plus `typography.css` for the type scale.
4. Next.js: set `transpilePackages: ["oneslash-design-system"]` in `next.config`.
5. Make Tailwind scan the components: v3 `content` gets `./node_modules/oneslash-design-system/dist/{components,internal}/**/*.{js,jsx}`; v4 CSS gets `@source "../node_modules/oneslash-design-system/dist/**/*.jsx";`. In v3, do not scan all of `dist`: `dist/browser` makes the build slow.
6. Load Inter and Fira Code. The package names them but does not ship them.

An app uses one theme. Do not switch themes at runtime.

## Color tokens

Use one semantic name, never a hex value. Each name resolves to a light and a dark value, so the same name works in both modes. The table lists every color for the default theme and for each brand theme.

<!-- tokens:colors -->

## Increased contrast

Every color also has an increased-contrast value in light and in dark. The build derives them from the standard values; nobody picks them by hand, and they are not in `designTokens.js`. One look was chosen by the owner: in forest dark the secondary fill takes the theme's dark ink as its label and gets lighter, where the derivation alone would have darkened it toward the page.

- **Web:** each theme file answers `prefers-contrast: more`. Nothing to do per page or component.
- **Apple:** each color in the Swift package follows the system's Increase Contrast setting. Nothing to do per screen.
- **`tokens.json`:** each theme has `lightIncreased` and `darkIncreased` beside `light` and `dark`.

What changes: text, status colors, fills under a label, dividers and outlined borders. Text reaches 7:1 where the standard value is held to 4.5:1; dividers and borders reach 3:1. What does not change: surfaces (`background.*`), so a theme keeps its look, and `text.disabled`.

Do not branch on the setting in a view or a component. Use the same token name; the value follows the setting.

An Apple app's `AccentColor` asset is the one color the package cannot supply. The table gives `accent.main` per theme. Where the last column says "add high-contrast variants", add the "High Contrast" appearances to the color set with the increased values.

<!-- tokens:increased-accent -->

## Spacing

<!-- tokens:spacing -->

## Radius

<!-- tokens:radius -->

## Typography

On the web, type roles use Inter (`font-inter`) and Fira Code (`font-mono`, with the `code` role for code, identifiers and type names).

On the web these sizes ship in rem (16px is 1rem), so text follows the font size a reader sets in the browser. Do not set a text size or a line height in px in an app.

<!-- tokens:typography -->

## Native platforms

### What "100% ODS" means on a native platform

- Every control, bar, sheet, menu and material is the platform's own, in its standard style.
- Every color, spacing, radius or type value that is not the platform's comes from a generated ODS token. Nothing is typed by hand in the app.
- ODS does not re-draw Button, TextField, Modal and the other web components natively. It ships tokens, a mapping table, and the few parts the platform does not have.

### The OS-update rules

These rules keep an app working and current-looking when the user updates their OS, without a new release. They apply to ODS's native code and to any app that claims "100% ODS".

1. Public, documented API only. No private API, no view introspection libraries, no reaching into UIKit or AppKit view hierarchies to restyle system views, no `UIAppearance` proxies for bars.
2. System controls keep their standard styles. No custom `ButtonStyle`, `TextFieldStyle`, `ToggleStyle` and the like on controls that have a system style. Choose among the system's styles and roles instead.
3. Chrome is the system's. Navigation bars, toolbars, tab bars, sidebars, sheets, popovers, menus, alerts and the keyboard are not given backgrounds, borders, shadows or fixed sizes. Liquid Glass picks its color up from the content behind it.
4. A theme enters only through documented theming hooks: the accent color, content backgrounds, foreground styles, list row backgrounds, and the colors of our own content views.
5. No fixed system metrics. No hard-coded bar heights, safe-area numbers, control heights or corner radii for system containers.
6. System type. Text styles (`.body`, `.caption`, and so on) with Dynamic Type; no fixed point sizes.
7. System icons. SF Symbols on Apple, Material Symbols on Android.
8. Colors are dynamic. Each color resolves for light and dark from one name, so the system can switch it; no branching on color scheme in views.
9. Build with the current SDK and check each summer's beta before it ships.

The modifier's three root text levels are resolved from those dynamic colors for the current appearance and re-resolved when it changes.

Where a rule and the theme's look conflict, the rule wins and the conflict is reported to the owner.

### Where a theme's colors go in an Apple app

| Area | Treatment |
|---|---|
| Accent | `accent.main` as the app accent color, from the app's `AccentColor` asset |
| Screen and window content background | `background.default` |
| Raised content (cards, message bubbles, grouped rows) | `background.accent100` to `accent300`, as on the web |
| Text | `text.primary` as the root foreground style; `text.secondary` and `text.disabled` for the lower levels |
| Dividers in our own views | `misc.divider` |
| Status (error, warning, info, success) | the status tokens, replacing `Color.red`, `systemGreen` and the like |
| Bars, toolbars, tab bar, sidebar material, menus, alerts, keyboard | untouched |
| Sheets and popovers | system presentation material; their content may use the theme's text and status colors |

Where content scrolls under a window title, toolbar buttons or rows pinned to an edge, use `.scrollEdgeEffectStyle(.hard, for:)` on that edge. With the soft style, text still shows through on the Mac. Put pinned rows in `.safeAreaBar(edge:)`, not in an overlay or a plain `safeAreaInset`, so the effect covers them too.

Spacing and radius tokens apply to our own content views. System containers (lists, forms, grouped sections) keep system metrics.

### Adopting the Swift package

Platforms: iOS 26 and macOS 26 and later.

1. Add the package with Swift Package Manager: `.package(url: "https://github.com/oneSlash-app/design-system", from: "2.12.0")`. Add the `OneSlashDesign` product to the target. By URL the package identity is `design-system`, so a manifest writes `.product(name: "OneSlashDesign", package: "design-system")`.
2. `import OneSlashDesign`.
3. In the app's asset catalog, define the `AccentColor` color set with an "Any Appearance" value and a "Dark" value, both sRGB, replacing the empty default Xcode creates. Take the two values from the chosen theme's `accent.main` row in the color table above (its light and dark columns). Name it as the app's global accent color (the `ASSETCATALOG_COMPILER_GLOBAL_ACCENT_COLOR_NAME` build setting, `AccentColor` by default in new Xcode projects). This is required: the package sets no tint, so this asset is what tints controls, alerts and selection. On macOS it yields to the user's system accent choice, by design.
4. Apply one theme at the scene root: `.odsTheme(.forest)`. The themes are `ODSTheme.default`, `.forest`, `.clay`, `.indigo` and `.wine`. The modifier sets the `odsTheme` environment value and the primary, secondary and tertiary foreground styles from the theme's text colors. It sets no tint and no background. The foreground styles are fixed colors, resolved for the current appearance and resolved again when it changes: system toolbars and menus resolve a dynamic root color without the window's appearance, which draws dark glyphs on a dark toolbar. Under the modifier, text-like controls (borderless buttons, links) take `text.primary`, not the accent; to give one the accent, apply `.foregroundStyle(.tint)` to it (the tint is the `AccentColor` asset). For disabled text use `theme.text.disabled`, not `.foregroundStyle(.tertiary)`: the Mac fills bordered buttons with the tertiary level, so there it is a translucent step of `text.primary` that keeps their labels at 4.5:1 or more on `background.default` and `background.accent100`. On iPhone and iPad it is `text.disabled`. Apply `.odsToolbarMenuLabel()` to the label of a toolbar `Menu`: without it, an iPhone toolbar menu draws its label white in both appearances. Menu item icons take `text.primary`.
5. Read the theme with `@Environment(\.odsTheme) private var theme` for backgrounds and status colors, for example `theme.background.default` and `theme.error.main`. Each color has the same group and key names as the color table above.
6. Spacing, radius and motion are constants for our own content views: `ODSSpacing`, `ODSRadius`, `ODSDuration` (in seconds) and `ODSSpring`. See "Motion" below.
7. Prominent buttons: use `.odsProminentButton()` (or `.odsProminentButton(.glass)`) instead of `.buttonStyle(.borderedProminent)`. Under `.odsTheme` a prominent label takes `text.primary`, which is unreadable on the accent in most themes; the modifier keeps the system style and sets the label to `accent.contrast`. On the Mac, while the user has chosen their own system accent, the label is white. In a Mac window that is not the active one the system drops the accent fill, and the label is `text.primary`.
8. Parts: `ODSBanner`, `ODSTag` and `ODSAvatar` cover what SwiftUI has no control for. See "Parts" below. For an empty state use the system `ContentUnavailableView`.
9. Fonts: `Font.ods(_ role: ODSTextRole)` returns the system text style for a type role. See the type roles table below. Native apps use the system fonts with Dynamic Type; Inter and Fira Code stay on the web.

Limits to know:

- The package cannot set or check the accent: it is the app's `AccentColor` asset, which the app keeps equal to its theme's `accent.main`.
- The root text levels are fixed for the environment at the point `.odsTheme` is applied. A subtree or presentation that overrides the color scheme does not re-resolve them, so apply `.odsTheme` again inside it.
- Each scene needs its own `.odsTheme`, for example a macOS `Settings` scene as well as the main window.
- System controls keep their own motion. Use `ODSSpring` and `ODSDuration` only for our own content views.

### The Android rules

On Android the Material components ship inside the app, not the OS. These rules are the counterpart of the OS-update rules.

1. Stable, public API only. No experimental opt-ins in shared code, no reflection, no internal Compose API.
2. Material components keep their standard form. Color them through the theme, not per-call color overrides.
3. System bars are the system's. Edge to edge; take insets from `WindowInsets`; set no bar colors.
4. Brand enters only through the theme: the Material color scheme and the ODS extended colors.
5. No fixed system metrics. No hard-coded bar heights or inset numbers.
6. System type. The Material type scale with the device font, in `sp`, so font scaling works.
7. Material Symbols for icons.
8. Colors come from the theme. No branching on dark mode in screens.
9. Build with the current SDK and the current Compose release, and check both once a year.

### Adopting the Compose library

Kotlin and Jetpack Compose with Material 3. The library is `io.github.oneslash-app:oneslash-design`, with the same version as the npm package. It is in `native/android` of the repository and is published to Maven Central once publishing is set up; check before depending on it by coordinates.

1. Wrap the app's content once: `OneSlashTheme(theme = OdsTheme.Forest) { … }`. The themes are `OdsTheme.Default`, `Forest`, `Clay`, `Indigo` and `Wine`. It follows the system's dark mode, and takes the increased-contrast colors when the system's contrast setting is medium or high (Android 14 and later).
2. Use Material 3 components as they are. `MaterialTheme.colorScheme` is filled from the theme: the surfaces are `background.default` and `background.accent100`, `onSurfaceVariant` is `text.secondary`, `error` is `error.text`. `primary` is `accent.main` with `accent.contrast` on it, except in the default and clay themes in light mode: Material draws `primary` as text as well as a fill, and those accents are too faint as text (about 1.6:1 in default, 2.3:1 in clay), so there `primary` is the neutral strong color (`primary.dark`). The accent is a fill in every theme through `tertiaryContainer`, for example a floating action button's container color.
3. Read the colors Material has no role for from `OneSlashTheme.colors`, for example `OneSlashTheme.colors.warningFill` or `backgroundAccent300`. The names are the color table's, in camel case.
4. Shapes and type are Material's defaults. `OdsSpacing`, `OdsRadius`, `OdsDuration` and `OdsSpring` are for our own content. See "Motion" below.
5. Parts: `OdsBanner`, `OdsTag`, `OdsAvatar` and `OdsEmptyState`. `OdsAvatar` takes a `Painter`; load the picture with the app's own image library.
6. Do not use dynamic color (Material You): the theme is the brand.

Limits to know:

- Material's surface containers stop at `background.accent100`. The lighter ODS surfaces are for our own content, where we choose the text on them: secondary text fails on them in dark mode.
- Outlined borders (`outline`) are the web's outlined border, which is below 3:1 on the page in light mode and reaches it under increased contrast.

### Motion

ODS motion feels like things in your hand. The system's sheets, lists, menus and page changes already move this way, so keep them and add no gesture of our own to them. For our own content, follow the same six rules as the web:

1. What you hold follows you. Move it with the finger (`DragGesture`; `Modifier.draggable`), let it be caught while it moves, and pass its speed on when it is let go. On Apple, `ODSSpring` keeps the speed of a value that is already moving. On Android, pass `initialVelocity` to `Animatable.animateTo`.
2. What you open is quick and does not bounce. Use `.sheet`, `.popover`, `Menu` and `ModalBottomSheet` as they are. For our own, use the `open` spring.
3. What both pages share stays still. Keep toolbars, tab bars and Previous and Next buttons outside the part that moves.
4. Things come from where you pressed. On Apple, a page that opens from a card uses `.navigationTransition(.zoom(sourceID:in:))` with `.matchedTransitionSource(id:in:)`. On Android, use `SharedTransitionLayout` once it is a stable API, and the system's own transition until then.
5. There is always another way. Every swipe or drag also has a button or a menu item.
6. Less motion means less motion. Read `@Environment(\.accessibilityReduceMotion)` and change the value without an animation when it is on. On Android, Compose follows the system's animation scale by itself.

The springs, in Swift as `withAnimation(ODSSpring.settle) { … }` and in Kotlin as `animationSpec = OdsSpring.settle()`:

| Spring | For |
| --- | --- |
| `press` | A pressed thing coming back, with a small overshoot |
| `switch` | A knob that is dragged |
| `settle` | A row or a card landing after a drag |
| `sheet` | A panel that slides in from an edge |
| `slide` | Pages side by side |
| `zoom` | A page opening from its card |
| `open` | A menu or a popover |

Touch feedback goes with a moment, not with every press. On Apple use `.sensoryFeedback(_:trigger:)`, on Android `LocalHapticFeedback.current.performHapticFeedback(_:)`. Both follow the person's own settings. Add it only where the system control has none of its own.

| Moment | Apple | Android |
| --- | --- | --- |
| A row is picked up to be moved | `.impact(weight: .light)` | `HapticFeedbackType.LongPress` |
| The row passes another one | `.selection` | `HapticFeedbackType.SegmentTick` |
| A swipe is far enough to act | `.impact(weight: .light)` | `HapticFeedbackType.GestureThresholdActivate` |
| It worked, after a wait | `.success` | `HapticFeedbackType.Confirm` |
| It failed | `.error` | `HapticFeedbackType.Reject` |
| An ordinary press | None | None |

### Type roles

ODS type roles map to system text styles, so they keep Dynamic Type. No font files ship with the native packages.

<!-- native:type-roles -->

### Component mapping

For each web component, the table gives the native control to use. System controls keep their standard styles; ODS supplies only tokens. A name starting with `ODS` (Swift) or `Ods` (Compose) is a part ODS ships. "Not applicable: web page pattern" means the web component has no native counterpart; use the note.

<!-- native:components -->

### Parts

The parts ODS ships where the platform has no control of its own: `ODSBanner` (an inline message), `ODSTag` and `ODSAvatar` in the Swift package. They follow the OS-update rules: system text styles, Dynamic Type, SF Symbols, no fixed sizes. Their colors come from one table, `native/parts.js`, which the Swift code is generated from and the contrast gate checks, so a part has the same colors on every platform and on the web. Do not re-color a part.

A style is named `<part>.<variant>.<color or state>`. Each piece of it takes one color token.

<!-- native:parts -->

## Cases

A case answers one design question the way oneSlash does, such as how to lay out a login page or how an agent asks before a risky action. A rule gives one answer. Its answer is printed here; its reasons and its do and don't lines are in the file it names.

A design case has one to four options, each with a working example. Open the file named in the table for the one you need. In an app, import a component like this: `import Button from 'oneslash-design-system/components/button'`.

<!-- cases:index -->
