<!-- Generated from designTokens.js by scripts/build-tokens.js. Do not edit. -->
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

| Token | default light | default dark | forest light | forest dark | clay light | clay dark | indigo light | indigo dark | wine light | wine dark |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| text.primary | #000000 | #eeeeee | #1C2213 | #D9E5C7 | #2B1F12 | #F2E2CE | #111A2E | #E3ECF5 | #2A1622 | #F2EDE4 |
| text.secondary | #686868 | #B0B0B0 | #515E3C | #9DAA85 | #6B5640 | #C2AD93 | #4A5670 | #A3B2C8 | #6A4A5C | #C2AAB6 |
| text.disabled | #9E9E9E | #6D6D6D | #8A9670 | #6D7956 | #A8957C | #7A6A57 | #8F99AD | #637089 | #A68B99 | #7D6672 |
| text.contrast | #ffffff | #000000 | #ffffff | #000000 | #ffffff | #000000 | #ffffff | #000000 | #ffffff | #000000 |
| accent.main | #EEAE03 | #FFCD29 | #3A5018 | #B9D283 | #C8873A | #F2D57E | #204F8C | #C2E0F2 | #834463 | #E2B4CC |
| accent.dark | #CE8602 | #CE8602 | #2F4213 | #A3BE6B | #B97A30 | #D9B26A | #162D59 | #9FC6E3 | #6B3550 | #BF93A8 |
| accent.light | #FFDD43 | #FFDD43 | #4F6B28 | #CFE3A3 | #DDA661 | #F7E4A8 | #548DBF | #DCEEF8 | #A0657F | #F0D2E1 |
| accent.contrast | #000000 | #000000 | #E7ECDA | #1C2213 | #1C130A | #2B1F12 | #FFFFFF | #162D59 | #F2EDE4 | #2C1A26 |
| primary.main | #454545 | #D5D5D5 | #3A442B | #C8D1BD | #4A3F2F | #DBCFC4 | #3C444C | #BECAE3 | #4A4243 | #DCCCD8 |
| primary.dark | #333333 | #DFDFDF | #2A3021 | #D0DCBE | #392C1F | #E8D9C5 | #273146 | #CCD4DD | #412B38 | #DEDAD1 |
| primary.light | #888888 | #9A9A9A | #7C866B | #8F9784 | #8E826F | #A0958A | #7E8790 | #8692A9 | #8E8485 | #A1939E |
| primary.contrast | #ffffff | #000000 | #ffffff | #000000 | #ffffff | #000000 | #ffffff | #000000 | #ffffff | #000000 |
| secondary.main | #B0B0B0 | #4F4F4F | #5D6849 | #5D6849 | #CDB49A | #5C4630 | #B4C6DC | #344566 | #D5BCC8 | #4E3346 |
| secondary.dark | #888888 | #454545 | #3B4628 | #3B4628 | #B89A7C | #4D3A27 | #8EA6C4 | #2B3A57 | #BF93A8 | #43293C |
| secondary.light | #D1D1D1 | #6D6D6D | #6E7A5A | #6E7A5A | #E2D1BE | #75593D | #CFDCEA | #44587F | #E6D4DC | #634257 |
| secondary.contrast | #000000 | #eeeeee | #FFFFFF | #FFFFFF | #2B1F12 | #F2E2CE | #111A2E | #E3ECF5 | #2A1622 | #F2EDE4 |
| error.main | #D32F2F | #E74C4C | #D32F2F | #E74C4C | #D32F2F | #E74C4C | #D32F2F | #E74C4C | #D32F2F | #E74C4C |
| error.dark | #A82121 | #B22323 | #A82121 | #B22323 | #A82121 | #B22323 | #A82121 | #B22323 | #A82121 | #B22323 |
| error.light | #F27777 | #F27777 | #F27777 | #F27777 | #F27777 | #F27777 | #F27777 | #F27777 | #F27777 | #F27777 |
| error.alertBg | #F2C4C4 | #5C1A1A | #F2C4C4 | #5C1A1A | #F2C4C4 | #5C1A1A | #F2C4C4 | #5C1A1A | #F2C4C4 | #5C1A1A |
| error.contrast | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 |
| error.fill | #A82121 | #E74C4C | #A82121 | #E74C4C | #A82121 | #E74C4C | #A82121 | #E74C4C | #A82121 | #E74C4C |
| error.onFill | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 |
| error.text | #A82121 | #F27777 | #A82121 | #F27777 | #A82121 | #F27777 | #A82121 | #F27777 | #A82121 | #F27777 |
| error.textHover | #A82121 | #F27777 | #A82121 | #F27777 | #A82121 | #F27777 | #A82121 | #F27777 | #A82121 | #F27777 |
| error.tint | #F27777 | #B22323 | #F27777 | #B22323 | #F27777 | #B22323 | #F27777 | #B22323 | #F27777 | #B22323 |
| warning.main | #EF6C00 | #FF8C0A | #EF6C00 | #FF8C0A | #EF6C00 | #FF8C0A | #EF6C00 | #FF8C0A | #EF6C00 | #FF8C0A |
| warning.dark | #A84600 | #CC5302 | #A84600 | #CC5302 | #A84600 | #CC5302 | #A84600 | #CC5302 | #A84600 | #CC5302 |
| warning.light | #FFA732 | #FFA732 | #FFA732 | #FFA732 | #FFA732 | #FFA732 | #FFA732 | #FFA732 | #FFA732 | #FFA732 |
| warning.alertBg | #F5D5B0 | #5C2E0A | #F5D5B0 | #5C2E0A | #F5D5B0 | #5C2E0A | #F5D5B0 | #5C2E0A | #F5D5B0 | #5C2E0A |
| warning.contrast | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF |
| warning.fill | #A84600 | #FF8C0A | #A84600 | #FF8C0A | #A84600 | #FF8C0A | #A84600 | #FF8C0A | #A84600 | #FF8C0A |
| warning.onFill | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 |
| warning.text | #A84600 | #FF8C0A | #A84600 | #FF8C0A | #A84600 | #FF8C0A | #A84600 | #FF8C0A | #A84600 | #FF8C0A |
| warning.textHover | #A84600 | #FFA732 | #A84600 | #FFA732 | #A84600 | #FFA732 | #A84600 | #FFA732 | #A84600 | #FFA732 |
| warning.tint | #FFA732 | #CC5302 | #FFA732 | #CC5302 | #FFA732 | #CC5302 | #FFA732 | #CC5302 | #FFA732 | #CC5302 |
| info.main | #0087D4 | #00AFFF | #0087D4 | #00AFFF | #0087D4 | #00AFFF | #0087D4 | #00AFFF | #0087D4 | #00AFFF |
| info.dark | #006BAB | #006BAB | #006BAB | #006BAB | #006BAB | #006BAB | #006BAB | #006BAB | #006BAB | #006BAB |
| info.light | #2CC1FF | #2CC1FF | #2CC1FF | #2CC1FF | #2CC1FF | #2CC1FF | #2CC1FF | #2CC1FF | #2CC1FF | #2CC1FF |
| info.alertBg | #B8D9F0 | #0A3A5C | #B8D9F0 | #0A3A5C | #B8D9F0 | #0A3A5C | #B8D9F0 | #0A3A5C | #B8D9F0 | #0A3A5C |
| info.contrast | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF |
| info.fill | #006BAB | #00AFFF | #006BAB | #00AFFF | #006BAB | #00AFFF | #006BAB | #00AFFF | #006BAB | #00AFFF |
| info.onFill | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 |
| info.text | #006BAB | #00AFFF | #0068A3 | #00AFFF | #0068A3 | #00AFFF | #006BAB | #00AFFF | #006BAB | #00AFFF |
| info.textHover | #006BAB | #2CC1FF | #0068A3 | #2CC1FF | #0068A3 | #2CC1FF | #006BAB | #2CC1FF | #006BAB | #2CC1FF |
| info.tint | #2CC1FF | #006BAB | #2CC1FF | #006BAB | #2CC1FF | #006BAB | #2CC1FF | #006BAB | #2CC1FF | #006BAB |
| success.main | #328736 | #42A547 | #328736 | #42A547 | #328736 | #42A547 | #328736 | #42A547 | #328736 | #42A547 |
| success.dark | #2A6B2D | #2A6B2D | #2A6B2D | #2A6B2D | #2A6B2D | #2A6B2D | #2A6B2D | #2A6B2D | #2A6B2D | #2A6B2D |
| success.light | #67C16B | #67C16B | #67C16B | #67C16B | #67C16B | #67C16B | #67C16B | #67C16B | #67C16B | #67C16B |
| success.alertBg | #C4E2C5 | #1A4A1D | #C4E2C5 | #1A4A1D | #C4E2C5 | #1A4A1D | #C4E2C5 | #1A4A1D | #C4E2C5 | #1A4A1D |
| success.contrast | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF |
| success.fill | #2A6B2D | #42A547 | #2A6B2D | #42A547 | #2A6B2D | #42A547 | #2A6B2D | #42A547 | #2A6B2D | #42A547 |
| success.onFill | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 | #FFFFFF | #000000 |
| success.text | #2A6B2D | #42A547 | #2A6B2D | #42A547 | #2A6B2D | #42A547 | #2A6B2D | #42A547 | #2A6B2D | #42A547 |
| success.textHover | #2A6B2D | #67C16B | #2A6B2D | #67C16B | #2A6B2D | #67C16B | #2A6B2D | #67C16B | #2A6B2D | #67C16B |
| success.tint | #67C16B | #2A6B2D | #67C16B | #2A6B2D | #67C16B | #2A6B2D | #67C16B | #2A6B2D | #67C16B | #2A6B2D |
| background.default | #e8e8e8 | #262626 | #D9E5C7 | #1C2213 | #EDE0CC | #2A2119 | #DDE6F0 | #141C2E | #EEE4E4 | #2A1F28 |
| background.accent100 | #f1f1f1 | #333333 | #E2ECD4 | #27301B | #F2E8D9 | #362A1F | #E6EDF5 | #1C263B | #F3EBEA | #352833 |
| background.accent200 | #f7f7f7 | #454545 | #EBF1E0 | #364228 | #F7F0E6 | #45362A | #EEF3F9 | #29354D | #F7F2F0 | #453541 |
| background.accent300 | #FFFFFF | #4F4F4F | #F4F7EC | #424F34 | #FCF8F2 | #514034 | #F7F9FC | #33405A | #FCF9F7 | #51404D |
| background.elevated | #e8e8e8 | #333333 | #D9E5C7 | #27301B | #EDE0CC | #362A1F | #DDE6F0 | #1C263B | #EEE4E4 | #352833 |
| background.overlay | #FFFFFF | #333333 | #F4F7EC | #27301B | #FCF8F2 | #362A1F | #F7F9FC | #1C263B | #FCF9F7 | #352833 |
| background.panel | #f1f1f1 | #333333 | #E2ECD4 | #27301B | #F2E8D9 | #362A1F | #E6EDF5 | #1C263B | #F3EBEA | #352833 |
| background.row | #f7f7f7 | #333333 | #EBF1E0 | #27301B | #F7F0E6 | #362A1F | #EEF3F9 | #1C263B | #F7F2F0 | #352833 |
| background.paper | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF |
| action.active | #888888 | #171717 | #888888 | #171717 | #888888 | #171717 | #888888 | #171717 | #888888 | #171717 |
| action.hover | #F3F3F3 | #3D3D3D | #EBF8D9 | #39402F | #FFF2DD | #453C33 | #EBF5FF | #343D52 | #FBF1F0 | #463A43 |
| action.selected | #E3E3E3 | #4E4E4E | #D4E0C3 | #495140 | #E8DBC8 | #574D44 | #D8E1EB | #454F63 | #E9DFDF | #574B55 |
| action.disabledBackground | #D1D1D1 | #3C3C3C | #D1D1D1 | #3C3C3C | #D1D1D1 | #3C3C3C | #D1D1D1 | #3C3C3C | #D1D1D1 | #3C3C3C |
| action.disabled | #B0B0B0 | #383838 | #B0B0B0 | #383838 | #B0B0B0 | #383838 | #B0B0B0 | #383838 | #B0B0B0 | #383838 |
| actionBackground.enabled | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF |
| actionBackground.hovered | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF |
| actionBackground.selected | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF | #FFFFFF |
| actionBackground.disabled | #EEEEEE | #383838 | #EEEEEE | #383838 | #EEEEEE | #383838 | #EEEEEE | #383838 | #EEEEEE | #383838 |
| actionOutlinedBorder.enabled | #888888 | #7B7B7B | #7C866B | #767E6B | #8E826F | #857970 | #7E8790 | #717C92 | #8E8485 | #857882 |
| actionOutlinedBorder.hovered | #CDCDCD | #2F2F2F | #BFCAAD | #2B3222 | #D2C5B2 | #372E25 | #C3CBD5 | #262F43 | #D3C9CA | #372C35 |
| actionOutlinedBorder.selected | #E8E8E8 | #404040 | #E0EDCE | #3C4332 | #F4E7D2 | #483F36 | #E0EAF4 | #374055 | #F0E6E5 | #493D46 |
| actionOutlinedBorder.disabled | #B0B0B0 | #383838 | #A3AE92 | #343B2A | #B6A996 | #40372E | #A6AEB8 | #2F394C | #B6ACAD | #40353E |
| misc.divider | #D1D1D1 | #404040 | #C3CEB1 | #3C4332 | #D6C9B6 | #483F36 | #C7CFD9 | #374055 | #D7CDCE | #493D46 |
| misc.scrim | #000000 | #000000 | #000000 | #000000 | #000000 | #000000 | #000000 | #000000 | #000000 | #000000 |
| misc.tooltipBg | #4F4F4F | #FFFFFF | #424F34 | #F4F7EC | #514034 | #FCF8F2 | #33405A | #F7F9FC | #51404D | #FCF9F7 |
| misc.tooltipText | #eeeeee | #000000 | #D9E5C7 | #1C2213 | #F2E2CE | #2B1F12 | #E3ECF5 | #111A2E | #F2EDE4 | #2A1622 |

## Increased contrast

Every color also has an increased-contrast value in light and in dark. The build derives them from the standard values; nobody picks them by hand, and they are not in `designTokens.js`. One look was chosen by the owner: in forest dark the secondary fill takes the theme's dark ink as its label and gets lighter, where the derivation alone would have darkened it toward the page.

- **Web:** each theme file answers `prefers-contrast: more`. Nothing to do per page or component.
- **Apple:** each color in the Swift package follows the system's Increase Contrast setting. Nothing to do per screen.
- **`tokens.json`:** each theme has `lightIncreased` and `darkIncreased` beside `light` and `dark`.

What changes: text, status colors, fills under a label, dividers and outlined borders. Text reaches 7:1 where the standard value is held to 4.5:1; dividers and borders reach 3:1. What does not change: surfaces (`background.*`), so a theme keeps its look, and `text.disabled`.

Do not branch on the setting in a view or a component. Use the same token name; the value follows the setting.

An Apple app's `AccentColor` asset is the one color the package cannot supply. The table gives `accent.main` per theme. Where the last column says "add high-contrast variants", add the "High Contrast" appearances to the color set with the increased values.

| Theme | Light | Light, increased | Dark | Dark, increased | AccentColor asset |
| --- | --- | --- | --- | --- | --- |
| default | #EEAE03 | #EEAE03 | #FFCD29 | #FFCD29 | same |
| forest | #3A5018 | #3A5018 | #B9D283 | #B9D283 | same |
| clay | #C8873A | #C9873B | #F2D57E | #F2D57E | add high-contrast variants |
| indigo | #204F8C | #204F8C | #C2E0F2 | #C2E0F2 | same |
| wine | #834463 | #834463 | #E2B4CC | #E2B4CC | same |

## Spacing

| Token | Value |
| --- | --- |
| small | 4px |
| medium | 8px |
| large | 16px |
| xlarge | 24px |
| xxlarge | 32px |
| huge | 48px |
| giant | 64px |
| section | 128px |
| page | 160px |

## Radius

| Token | Value |
| --- | --- |
| inline | 2px |
| control | 8px |
| container | 12px |
| full | 9999px |

## Typography

On the web, type roles use Inter (`font-inter`) and Fira Code (`font-mono`, with the `code` role for code, identifiers and type names).

On the web these sizes ship in rem (16px is 1rem), so text follows the font size a reader sets in the browser. Do not set a text size or a line height in px in an app.

| Role | Size | Weight | Line height | Letter spacing |
| --- | --- | --- | --- | --- |
| h1 | 96px | 400 | 115px | -1.5px |
| h2 | 60px | 400 | 72px | -0.5px |
| h3 | 48px | 400 | 58px | 0px |
| h4 | 34px | 400 | 41px | 0.3px |
| h5 | 24px | 400 | 29px | 0px |
| h6 | 20px | 400 | 30px | 0.2px |
| subtitle1 | 16px | 400 | 24px | 0.2px |
| subtitle2 | 14px | 400 | 21px | 0.1px |
| body1 | 16px | 400 | 24px | 0.2px |
| body2 | 14px | 400 | 21px | 0.2px |
| caption | 12px | 400 | 18px | 0.5px |
| code | 14px | 300 | 21px | 0px |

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

| ODS role | Web size | System text style |
| --- | --- | --- |
| h1 | 96px | `largeTitle` |
| h2 | 60px | `largeTitle` |
| h3 | 48px | `title` |
| h4 | 34px | `title2` |
| h5 | 24px | `title3` |
| h6 | 20px | `headline` |
| subtitle1 | 16px | `body` |
| subtitle2 | 14px | `subheadline` |
| body1 | 16px | `body` |
| body2 | 14px | `subheadline` |
| caption | 12px | `caption` |
| code | 14px | `callout.monospaced` |

### Component mapping

For each web component, the table gives the native control to use. System controls keep their standard styles; ODS supplies only tokens. A name starting with `ODS` (Swift) or `Ods` (Compose) is a part ODS ships. "Not applicable: web page pattern" means the web component has no native counterpart; use the note.

| ODS | SwiftUI | Compose | Note |
| --- | --- | --- | --- |
| accordion | `DisclosureGroup` per item, with the title as its label | A `Column` of rows with `AnimatedVisibility` for the panel and `semantics { stateDescription }` on the row | One-open is app state (a selection the groups bind to). Deep links and the heading level are web only. |
| alert | `ODSBanner` for an inline message; `.alert` for one that needs a decision | `OdsBanner` for an inline message; `AlertDialog` for one that needs a decision | ODS has no native toast: on Android use `Snackbar` in a `SnackbarHost`. |
| appShell | `NavigationSplitView` with the sidebar, the content and an `.inspector`; on iPhone a `NavigationStack`, or a `TabView` of five places or fewer | `NavigationSuiteScaffold`; on a phone a `ModalNavigationDrawer` around a `Scaffold` | The split view collapses to a stack on iPhone and shows and hides the sidebar itself. The skip link is web only. |
| avatarStack | An `HStack(spacing: -8)` of avatars, each with a ring in the background color and a count `Text` in a circle past the limit, with `.accessibilityElement(children: .combine)` and a label naming the people | A `Row` with `Arrangement.spacedBy((-8).dp)` of avatars and a count circle, with `semantics(mergeDescendants = true)` and a label naming the people | To list everyone, make the stack a `Button` that opens a popover (iPad, Mac) or a sheet (iPhone) / a `DropdownMenu` or `ModalBottomSheet`. |
| barChart | Swift Charts `Chart` of `BarMark`s with `.accessibilityLabel` and `.accessibilityValue` per mark. For stacked series, one `foregroundStyle` per source that differs by pattern, and a list of the sources and their totals under the chart | No system chart: draw the bars on a `Canvas` with `semantics` per bar (per day for stacked series), or show the table | Bars in `primary.main`, the highlighted one in `text.primary`, gridlines in `misc.divider`. The y axis starts at 0; ticks are short (`.compact`), the value and the table exact. A missing day draws no bar and reads "No data". Keep a way to show the values as a table. |
| button | `Button` with `.odsProminentButton()` for accent (`.odsProminentButton(.glass)` for the glass style), `.bordered` for primary | `Button`, `OutlinedButton` | Tertiary and text-only: `.borderless` / `TextButton`. On Apple, apply `.odsProminentButton()` to every prominent button. Under `odsTheme` the label of a `.borderedProminent` or `.glassProminent` button takes `text.primary`, not the system white, which is below 4.5:1 on the accent in default dark, forest light, forest dark, clay dark, indigo light, indigo dark, wine light, wine dark. The modifier keeps the system style and sets the label to `accent.contrast`. Compose needs nothing: `onPrimary` is `accent.contrast`. |
| brandIcon | the provider's own button where one exists (`SignInWithAppleButton`), else an asset in the app | an asset in the app |  |
| breadcrumb | Not applicable: web page pattern | Not applicable: web page pattern | The system back button and the navigation title say where the person is. |
| calendar | `DatePicker` with `.datePickerStyle(.graphical)` and `in:` for the range | `DatePicker` with a `DatePickerState` whose `selectableDates` holds the range | The system calendar draws the month, today and the chosen day, and moves with the keyboard. Inside a field, use `dateField`. |
| card | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. In an app screen: a row in a `List` / a `ListItem`, or a `GroupBox` / `Card` when it stands alone; the system draws the press state. |
| cardGrid | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. In an app screen: a `LazyVGrid` / a `LazyVerticalGrid`, or `LazyVerticalStaggeredGrid` for cards of different heights. |
| cardStrip | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. In an app screen: a horizontal `ScrollView` of cards / a `LazyRow`, which the person scrolls; nothing moves by itself. |
| checkBox | `Toggle` (switch on iOS, `.toggleStyle(.checkbox)` on macOS); `Toggle(sources:isOn:)` over the rows for a mixed header | `Checkbox`; `TriStateCheckbox` with `ToggleableState.Indeterminate` for a mixed header | The mixed state (`indeterminate`) is for a header over a partly selected list. A press selects every row. The iOS switch draws no mixed state, so say the count beside it, such as '2 of 3 selected'. |
| closing | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. An app screen ends with its content. |
| codeBlock | `ScrollView(.horizontal)` with `Text(code).monospaced().textSelection(.enabled)` and a Copy `Button` | `SelectionContainer` around a `Text` in the code family with `horizontalScroll`, and a Copy `TextButton` | Show "Copied" for 2 seconds only after the write succeeds. No highlighting and no line numbers. One line to paste is a `copyField`. |
| composer | `TextField(_:text:axis: .vertical)` with `.lineLimit(1...6)` over a toolbar `HStack` of the tool `Button`s and a send `Button` | `OutlinedTextField` with `maxLines = 6` over a `Row` of the tool `IconButton`s and a send `IconButton` | On iPhone and Android, Return adds a line and the send button sends. While an agent works, send becomes Stop. |
| copyField | A `LabeledContent` row with the value in a `Text` (`.textSelection(.enabled)`) and a `Button` that sets `UIPasteboard` / `NSPasteboard` | An `OutlinedTextField` with `readOnly = true` and a `trailingIcon` `TextButton` that calls `LocalClipboard` | Show "Copied" for 2 seconds only after the write succeeds. Announce it for VoiceOver / TalkBack. A secret shown once gets the line under it. |
| dateField | `DatePicker` with `.datePickerStyle(.compact)` and `in:` for the range | `DatePicker` in a `DatePickerDialog`, opened from a read-only `OutlinedTextField`, with `selectableDates` for the range | The system picker cannot hold a day outside the range, so there is no out-of-range message. Store the day as `YYYY-MM-DD`, not a time. |
| diff | A `ScrollView([.horizontal, .vertical])` of a `LazyVStack` of rows: a `Text("+")` or `Text("-")` mark, then the line `.monospaced()`, with `.accessibilityLabel("Added: …")` or `"Removed: …"` | A `LazyColumn` in a `horizontalScroll` of rows: a mark `Text`, then the line in the code family, with `semantics { contentDescription = "Added: …" }` or `"Removed: …"` | No system control shows a diff, so it is a monospaced text view with a mark on each row. Added lines use the `success` fill and removed lines the `error` fill, quiet, with primary text. The mark and the spoken word say it too, never color alone. No change shows the empty text. |
| diffText | One `Text` built from an `AttributedString`: an added run has `.underlineStyle = .single` and the `success` background, a removed run `.strikethroughStyle = .single` and the `error` background, and one `.accessibilityLabel` on the `Text` that says the whole line with "Added: …" and "Removed: …" before the changed words | One `Text` with an `AnnotatedString`: an added span has `TextDecoration.Underline` and the `success` background, a removed span `TextDecoration.LineThrough` and the `error` background, and the spoken text says "Added: …" or "Removed: …" | The changed words sit inside the line, not in rows. The fills are quiet, with primary text. The underline, the line through and the spoken word say it too, never color alone. Long words wrap inside the text. |
| mention | A run in an `AttributedString`: the name with `@` before it, `.backgroundColor` and medium weight; the reader's own mention uses the accent fill and semibold | A `SpanStyle` in an `AnnotatedString`: `background` and `FontWeight.Medium`; the reader's own mention uses the accent fill and `FontWeight.SemiBold`. A linked mention is a `LinkAnnotation` | A mention is styled text inside the message, not a separate control. Add "(you)" to the accessibility label of the reader's own mention, so color is not the only sign. |
| drawer | `.sheet` with `.presentationDetents` on iPhone; `.inspector` on iPad and Mac | `ModalNavigationDrawer` for `side="start"`; `ModalBottomSheet` for `side="end"` | The system sheet, inspector and drawer handle the scrim, swipe to close and focus. `ModalBottomSheet` needs `@OptIn(ExperimentalMaterial3Api::class)`. |
| dropZone | `PhotosPicker` for pictures, or `.fileImporter` for files, behind a `Button`; add `.dropDestination(for:)` on macOS and iPad | `rememberLauncherForActivityResult` with `PickVisualMedia()` for pictures, or `OpenDocument()` for files, started from a `Button` | iPhone and Android have no drop target: the Button is the whole control. Check the type and size when the system hands the file back, and report the reason so the screen can write the error. |
| emojiPicker | No system picker control: a reaction offers a few presets in a `contextMenu`, and text takes emoji from the system emoji keyboard | `EmojiPickerView` from `androidx.emoji2:emoji2-emojipicker`, in an `AndroidView` inside a `ModalBottomSheet` | The system keyboard and `EmojiPickerView` bring the full set, skin tones and search, so the built-in 96 are web only. |
| emptyBox | `ContentUnavailableView` | `OdsEmptyState` | The system has this control on Apple, so ODS adds no part there. Material has none, so ODS does. |
| factsRow | Not applicable: web page pattern | Not applicable: web page pattern | In an app screen: `LabeledContent` rows in a `Form` / `ListItem` rows. |
| figure | Not applicable: web page pattern | Not applicable: web page pattern | In an app screen: an `Image` with a caption `Text` in the caption text style. |
| fileChip | A capsule `Label` (`.labelStyle(.titleAndIcon)`) with the file icon, the name and size, and a `Button` with `xmark.circle.fill` to remove it | An `InputChip` with a `trailingIcon` that removes it | An uploading chip gets a `ProgressView`; a failed one an alert symbol, not color alone. Say the state in the VoiceOver / TalkBack label. |
| formField | A `Section` in a `Form`: the control carries its own label, `footer:` holds the help or error text | The field's `label`, `supportingText` and `isError` on an `OutlinedTextField`; a `Column` with a supporting `Text` for other controls | On Apple the system ties the label to the control; do not add one. Say the error in the VoiceOver / TalkBack text, not color alone. |
| form | `Form` | A `Column` of fields; submit from the keyboard action | On Apple the system lays the fields out; do not add spacing. |
| heading | `Text` with the type role's text style and `.accessibilityAddTraits(.isHeader)` | `Text` with the type role's `MaterialTheme.typography` style and `Modifier.semantics { heading() }` |  |
| hero | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. An app screen opens on its content, under the navigation title. |
| icon | `Image(systemName:)` (SF Symbols) | Material Symbols |  |
| iconButton | `Button` with a `Label` and `.labelStyle(.iconOnly)` | `IconButton` |  |
| image | `Image` / `AsyncImage` | `Image` with the app's image loader |  |
| itemList | `List(selection:)` inside a `NavigationSplitView` | A `LazyColumn` in a list-detail scaffold (`ListDetailPaneScaffold`), with `Modifier.onKeyEvent` for the arrows | The system list moves its selection with the arrow keys and opens the detail; on iPhone and on a phone a row opens the detail. Reordering rows is `.onMove` with `EditButton` (SwiftUI), where the system draws its own handle, or a `LazyColumn` with a drag handle on each row (Compose). `rowAction` is `.swipeActions` (SwiftUI) or `SwipeToDismissBox` (Compose), with the same action in a menu on the row. A row dragged onto a `MenuItem` with `onDropItem` is `.draggable` on the row and `.dropDestination(for:)` on the target (SwiftUI), or `dragAndDropSource` and `dragAndDropTarget` (Compose). |
| keyCap | `.keyboardShortcut` on the `Button` or menu `Button`; the system draws the keys in menus | A `Text` in the mono style per key, inside a `Surface` with a border | An app screen shows a shortcut in its menu, where the system draws it. Draw caps only on a help screen. |
| layout | Not applicable: web page pattern | Not applicable: web page pattern | In an app screen: `VStack` / `HStack` / `Grid`; Compose `Column` / `Row` / `LazyVerticalGrid`. `Center` and `Split` are for web pages; a native screen is already one column. |
| lightbox | `.fullScreenCover` holding a `TabView` with `.tabViewStyle(.page)`, one page per image; a `VideoPlayer` (AVKit) on a video page | A full-width `Dialog` (`usePlatformDefaultWidth = false`) holding a `HorizontalPager`; a Media3 `PlayerView` with subtitles on a video page | The system pager gives the swipe; keep a Close button and say "2 of 5" in the title. A video uses the system player and its captions, never starts by itself, and pauses when its page is left or the viewer closes. |
| line | `Divider` | `HorizontalDivider`, `VerticalDivider` |  |
| lineChart | Swift Charts `Chart` of `LineMark`s, the second series told apart by `.lineStyle(StrokeStyle(dash:))` in place of `.foregroundStyle(by:)`, with an `AXChartDescriptor` | No system chart: draw each line as a `Path` on a `Canvas` with `semantics` per point, or show the table | One or two series: the first solid in `primary.main`, the second dashed in `text.secondary`, with a legend. A missing day breaks the line and reads "No data"; never draw it as 0. The y axis starts at 0; ticks are short (`.compact`), the readout and the table exact. Keep a way to show the values as a table. |
| link | `Link` | `Text` with a `LinkAnnotation.Url` in its `AnnotatedString` |  |
| linkCard | Not applicable: web page pattern | Not applicable: web page pattern | In an app screen: a `NavigationLink` row in a `List` / a clickable `ListItem`. |
| linkRows | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. In an app screen: a `NavigationLink` row in a `List` / a clickable `ListItem`; the system draws the press state. |
| list | `List` | `LazyColumn` of `ListItem` | A short bulleted passage inside text stays `Text` lines. |
| loadingScreen | `ProgressView` | `CircularProgressIndicator` |  |
| loadMore | A small `Button` with `.buttonStyle(.bordered)` at the end of the `List` or `LazyVStack`. While it loads, a `ProgressView` sits beside the label, which stays; a press is ignored. With `auto`, `.onAppear` on the row calls the load | A small `FilledTonalButton` at the end of the `LazyColumn`, with a `CircularProgressIndicator` beside the label while it loads; a press is ignored. With `auto`, a `LaunchedEffect` on the last visible item calls the load | The system list tells a row when it appears, so `auto` needs no observer of its own: call the load once per page, and not again until it has finished. A failed load stops the automatic call and leaves it to a press. At the top of a list, keep the rows in view where they are when rows are added above. |
| logoRow | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. In an app screen: an `HStack` or `LazyVGrid` of the mark over the name. |
| markdown | A `VStack` of the same subset of blocks, each line of text a `Text(AttributedString(markdown:options: .init(interpretedSyntax: .inlineOnlyPreservingWhitespace)))`, code in `codeBlock` | A `Column` of the same subset, parsed by hand (Compose has no system markdown), each line of text a `Text` with an `AnnotatedString` whose links are `LinkAnnotation.Url` | Headings to three levels, lists one level deep, fenced code, rules, bold, italic, inline code and links. Only http, https and mailto links open; a table shows as code and an image as its alt text. |
| mediaRow | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. In an app screen: an `HStack` of the words and the picture, or a `VStack` on a compact width. |
| menu | `Menu` or `.contextMenu` | `DropdownMenu` |  |
| menuItem | `Button` inside a `Menu` | `DropdownMenuItem` | In a sidebar: a `List` row / `NavigationDrawerItem`. With `onDropItem`, the row takes a dragged list row: `.dropDestination(for:)` (SwiftUI) or `dragAndDropTarget` (Compose); the system draws the highlight. |
| message | An `HStack` with `ODSAvatar` and a `VStack` of the header and the body | A `Row` with `OdsAvatar` and a `Column` of the header and the body | SwiftUI and Compose have no message row. Mark an agent with `ODSTag` / `OdsTag` after its name. |
| modal | `.sheet` or `.alert` | `ModalBottomSheet` or `AlertDialog` | `ModalBottomSheet` needs `@OptIn(ExperimentalMaterial3Api::class)`. `size="fill"` is the full-screen cover: `.fullScreenCover` / a full-width `Dialog` (`usePlatformDefaultWidth = false`). |
| navigation | `NavigationSplitView` with a sidebar `List` | `NavigationRail` or `ModalNavigationDrawer` with `NavigationDrawerItem` |  |
| numberedRow | Not applicable: web page pattern | Not applicable: web page pattern | In an app screen: rows of a `List` / `ListItem`s. |
| onThisPage | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. A long screen is a `List` in sections. |
| pageHeader | Not applicable: web page pattern | Not applicable: web page pattern | In an app screen: `.navigationTitle` / `TopAppBar`. |
| pageShell | Not applicable: web page pattern | Not applicable: web page pattern | In an app screen: `NavigationStack` / `Scaffold`. |
| paragraph | `Text` with `.font(.body)` | `Text` with `MaterialTheme.typography.bodyLarge` |  |
| openFrom | `.navigationTransition(.zoom(sourceID:in:))` on the page and `.matchedTransitionSource(id:in:)` on the item | Navigation to the page, with the system transition | The system keeps the list, its scroll place and the back swipe. |
| pager | A `TabView` with `.tabViewStyle(.page)`, or a `ScrollView` with `.scrollTargetBehavior(.paging)` | `HorizontalPager` | The system pager follows the finger. Keep Previous and Next in the toolbar, outside the pages. |
| pagination | Not applicable: web page pattern | Not applicable: web page pattern | A list loads more as it scrolls: a `List` with `.onAppear` on the last row on Apple, Paging with a `LazyColumn` on Android. No page buttons in an app. |
| peoplePicker | A `List` with `.searchable` and `.searchSuggestions` in a sheet; each picked person is a row with `.onDelete` | A `SearchBar` with a `LazyColumn` of suggestions, and an `InputChip` per person picked | On a phone a full-screen search with a list is easier than chips in a field. An address that is not a member is one more row. |
| planGrid | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. In an app screen: a `LazyVStack` of plan cards, or a paged `TabView` with one plan a page. |
| popover | `.popover` | `DropdownMenu` | Larger anchored content on Android: `ModalBottomSheet`. |
| progress | `Gauge(value:in:)` with `.gaugeStyle(.accessoryLinearCapacity)`, or `ProgressView(value:)` with a `currentValueLabel` | `LinearProgressIndicator(progress = { … })` with `semantics { progressBarRangeInfo; stateDescription }` | A meter of use against a limit, not a task progress bar. Say "Almost at the limit" and "Limit reached" in words, not by color alone. With no limit show the text only. Numbers: `.number.notation(.compactName)` / `.currency(code:)` / `ByteCountFormatStyle(style: .memory)` on Apple; `CompactDecimalFormat` / `NumberFormat.getCurrencyInstance` / `Formatter.formatShortFileSize` on Android. |
| quote | Not applicable: web page pattern | Not applicable: web page pattern | In an app screen: the words in a `Text` with quotation marks, and the person in a caption `Text` under it. |
| radioGroup | `Picker` (`.inline` in a `Form` or `List` on iOS, `.radioGroup` on macOS). On iOS outside a `Form`, such as in a card, a `Button` row per option | `RadioButton`s in a `Column` with `Modifier.selectableGroup()` | `variant="card"`: on iOS outside a `Form`, each option is a `Button` with `.buttonStyle(.plain)`, at least 44 points high, with `checkmark.circle.fill` in the tint when picked or `circle` in secondary, then the label. Give the picked row `.accessibilityAddTraits(.isSelected)` and hide the circle from VoiceOver. On macOS it stays the `.radioGroup` `Picker` / selectable `Card`s with a `RadioButton` in a `selectableGroup` on Android. |
| searchDialog | `.searchable` on the screen that lists the results, with `.searchSuggestions` for recent items | `SearchBar` with its results in the expanded content | The system places the field and moves focus. Say the count, "Searching" and a failure as text, not color alone. |
| sectionIntro | Not applicable: web page pattern | Not applicable: web page pattern | In an app screen: a `Section` header in a `List` or `Form` / a heading `Text`. |
| segmentedControl | `Picker` with `.pickerStyle(.segmented)` | `SingleChoiceSegmentedButtonRow` with `SegmentedButton` | It sets a value on the same screen. To switch panels use `TabView` / `PrimaryTabRow`. Give the picker an accessibility label. |
| select | `Picker` or `Menu` | `ExposedDropdownMenuBox` |  |
| settingsSection | A `Section` with a header `Text` and footer `Text` in a grouped `Form` | A `Column` with a title `Text`, a supporting `Text` and the controls under a `HorizontalDivider` | A danger zone gets its own `Section` with the error color on the header. Settings Columns is a screen layout: one column on a phone. For Settings Layout, on a phone the nav is its own screen, pushed with `NavigationStack` / `NavHost`. `navWidth="wide"` (a list beside its detail) is a `NavigationSplitView` list column / `ListDetailPaneScaffold`. |
| sidePane | `.inspector(isPresented:)` with `.inspectorColumnWidth(min:ideal:max:)` | `SupportingPaneScaffold` | The system resizes the inspector on iPad and Mac and shows it as a sheet on iPhone. `SupportingPaneScaffold` is in the Material 3 adaptive library and needs `@OptIn(ExperimentalMaterial3AdaptiveApi::class)`. |
| siteFooter | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. An app has no footer: its links live in Settings, as rows. |
| siteHeader | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. In an app: `NavigationStack` with a toolbar, and a `TabView` or `NavigationSuiteScaffold` for the places. |
| siteSection | Not applicable: web page pattern | Not applicable: web page pattern | A site is web only. In an app a screen groups content in a List `Section`. |
| skeleton | `.redacted(reason: .placeholder)` on the real view | A `Box` shape filled with `surfaceVariant` | Compose has no stock part. No shimmer: keep it still, or a slow pulse that stops with reduced motion. Hide it from TalkBack and announce the loading once for the region. |
| sourceCard | `Link` or `Button` with a `Label` (icon, title) and the meta as a secondary line | A `Card` with `onClick`, or a `ListItem` with a leading `Icon` | With no destination it is a plain `Label`, not a button. |
| stepList | A `List` of `Label`s with an SF Symbol per status (`circle`, `checkmark.circle.fill`, `xmark.circle.fill`, `minus.circle`); `ProgressView` for the running one | A `Column` of `ListItem`s with an `Icon` per status; `CircularProgressIndicator` for the running one | Give each row a status text for VoiceOver / TalkBack, not color alone. |
| surface | Not applicable: web page pattern | Not applicable: web page pattern | In an app screen: a `Form` section or `GroupBox` / `Card`. |
| switch | `Toggle` in a `Form` row (`.toggleStyle(.switch)`); the description is the row's secondary line | `Switch` in a `ListItem` with `trailingContent` | While a change saves, disable the control or show a `ProgressView` / `CircularProgressIndicator` beside it and put the value back if it fails. |
| statTile | A `VStack` of `Text`s with `.accessibilityElement(children: .combine)` | A `Column` with `Modifier.semantics(mergeDescendants = true)` | Not colored by good or bad. A percent's change is in points ('Up 3 pts'), not a percent of a percent, and its accessibility label says 'percentage points'. Money uses the currency's own decimals. Numbers: `.number.notation(.compactName)` / `.currency(code:)` on Apple; `CompactDecimalFormat` / `NumberFormat.getCurrencyInstance` on Android. Loading: `.redacted(reason: .placeholder)`. |
| tab | `TabView` or segmented `Picker` | `PrimaryTabRow` | One `Tab` inside `TabView` or one segment / one `Tab`. `TabRow` is deprecated in Material 3. |
| tabPanel | The content view of a `TabView` page, or the view under a segmented `Picker` | The content under a `PrimaryTabRow`, shown for the selected index | The system tab views already pair a tab with its content and name it for VoiceOver / TalkBack. On the web it adds `role="tabpanel"`. |
| tabbedPanels | `top`: a segmented `Picker` over the content. `side`: a `NavigationSplitView` with the items in its sidebar | `top`: `PrimaryTabRow` over the content. `side`: a `NavigationRail` beside it | The system views pair each item with its content and name it for VoiceOver / TalkBack. On a compact iPhone the split view shows the sidebar as a list first. |
| tableCell | A `TableColumn` content view | `Text` in a `Row` with `Modifier.weight` | Material 3 has no table. `rowHeader` makes the first cell name its row: the first `TableColumn` on Apple, and `semantics { heading() }` on that cell on Android. |
| tableContainer | `Table` | `LazyColumn` of `Row`s | Material 3 has no table. A compact-width iPhone `Table` shows only its first column. `aria-label` names it: `.accessibilityLabel`. `minWidth` makes it scroll sideways inside its region: a horizontal `ScrollView` / `Modifier.horizontalScroll`. A sorted column uses `TableColumn(…, sortUsing:)` / `semantics { stateDescription }`. |
| tableHeader | The `Table` column headers (`TableColumn` titles) | A header `Row` as the first `LazyColumn` item | Material 3 has no table. |
| tableHeaderCell | A `TableColumn` title | `Text` in the header `Row` | Material 3 has no table. `sort`: `TableColumn(…, sortUsing:)` with a `KeyPathComparator`; on Android a clickable header `Text` with `semantics { stateDescription = "Sorted ascending" }`. |
| tableRow | `TableRow` | `Row` | Material 3 has no table. |
| tabsContainer | `TabView` or segmented `Picker` | `PrimaryTabRow` | `TabRow` is deprecated in Material 3. |
| tag | `ODSTag` | `OdsTag` | A count on a list row or tab stays `.badge` / `Badge`. A tag that acts: wrap `ODSTag` in a `Button` with the plain style; on Android use a Material `AssistChip` or `FilterChip`, which are made to be pressed. |
| textarea | `TextField(_:text:axis: .vertical)` or `TextEditor` | `OutlinedTextField` with `minLines` |  |
| textField | `TextField` (`SecureField` for passwords) | `OutlinedTextField` or `TextField` |  |
| timeStamp | `Text(_:style:)` (`.relative`) or `Text(_:format:)` (`.dateTime`) | `Text` with `DateUtils.getRelativeTimeSpanString` or `DateTimeFormatter.ofLocalizedDateTime` |  |
| timeline | A `List` of rows with a leading `Circle` and a connecting `Rectangle` in an `.overlay`; a selectable row is a `Button` | A `LazyColumn` of rows with the dot and the connecting line drawn in `Modifier.drawBehind`; a selectable row is `Modifier.clickable` | The dot is the same for every row: color carries nothing. No line after the last row. Mark the selected row with `.accessibilityAddTraits(.isSelected)` / `semantics { selected = true }`. Format the time with `Text(_:format:)` / `DateTimeFormatter.ofLocalizedDateTime`. |
| titleBar | `.navigationTitle` with `.toolbar` items | `TopAppBar` with `navigationIcon` and `actions` | The main action stays in the toolbar; the rest go in a `Menu` / an overflow `DropdownMenu`. The `meta` line is a `.navigationSubtitle` on Mac and a toolbar `principal` item on iPhone; on Android a second `Text` in the top bar's `title` slot. |
| toaster | `ODSBanner` for an inline message; a system banner (a local notification) when the app is not in front | `Snackbar` in a `SnackbarHost` | SwiftUI has no toast, so ODS adds none: show the message in the screen. SwiftUI posts `AccessibilityNotification.Announcement`; Compose sets `liveRegion` on the snackbar host. |
| tooltip | `.help` | `TooltipBox` | `.help` shows on pointer hover only. `TooltipBox` needs `@OptIn(ExperimentalMaterial3Api::class)`. |
| userImage | `ODSAvatar` | `OdsAvatar` | Load the picture yourself and pass it as an `Image` / a `Painter`. In a message row keep the default size of 24, and on a Mac use 20. |
| visuallyHidden | `.accessibilityLabel` or `.accessibilityValue` on the view it describes; `AccessibilityNotification.Announcement` for a change | `Modifier.semantics { contentDescription }` on the view it describes; `liveRegion = LiveRegionMode.Polite` for a change | An app has no hidden text: it puts the words on the view they describe. |

### Parts

The parts ODS ships where the platform has no control of its own: `ODSBanner` (an inline message), `ODSTag` and `ODSAvatar` in the Swift package. They follow the OS-update rules: system text styles, Dynamic Type, SF Symbols, no fixed sizes. Their colors come from one table, `native/parts.js`, which the Swift code is generated from and the contrast gate checks, so a part has the same colors on every platform and on the web. Do not re-color a part.

A style is named `<part>.<variant>.<color or state>`. Each piece of it takes one color token.

| Style | Fill | Label | Border | Dot |
| --- | --- | --- | --- | --- |
| `banner.default` | `secondary.main` | `secondary.contrast` |  |  |
| `tag.contained.plain` | `background.accent300` | `text.primary` | `misc.divider` |  |
| `tag.contained.selected` | `accent.main` | `accent.contrast` | `misc.divider` |  |
| `tag.contained.default` | `secondary.main` | `secondary.contrast` | `misc.divider` |  |
| `tag.textOnly.plain` |  | `text.primary` |  |  |
| `tag.textOnly.selected` |  | `text.primary` | `accent.main` |  |
| `tag.textOnly.default` |  | `text.secondary` |  |  |
| `tag.dot.plain` |  | `text.primary` |  | `text.secondary` |
| `tag.dot.selected` |  | `text.primary` |  | `text.secondary` |
| `tag.dot.default` |  | `text.primary` |  | `text.secondary` |
| `banner.error` | `error.alertBg` | `text.primary` |  |  |
| `tag.contained.error` | `error.fill` | `error.onFill` | `error.fill` |  |
| `tag.textOnly.error` |  | `error.text` | `error.fill` |  |
| `tag.dot.error` |  | `text.primary` |  | `error.main` |
| `banner.warning` | `warning.alertBg` | `text.primary` |  |  |
| `tag.contained.warning` | `warning.fill` | `warning.onFill` | `warning.fill` |  |
| `tag.textOnly.warning` |  | `warning.text` | `warning.fill` |  |
| `tag.dot.warning` |  | `text.primary` |  | `warning.main` |
| `banner.info` | `info.alertBg` | `text.primary` |  |  |
| `tag.contained.info` | `info.fill` | `info.onFill` | `info.fill` |  |
| `tag.textOnly.info` |  | `info.text` | `info.fill` |  |
| `tag.dot.info` |  | `text.primary` |  | `info.main` |
| `banner.success` | `success.alertBg` | `text.primary` |  |  |
| `tag.contained.success` | `success.fill` | `success.onFill` | `success.fill` |  |
| `tag.textOnly.success` |  | `success.text` | `success.fill` |  |
| `tag.dot.success` |  | `text.primary` |  | `success.main` |

## Cases

A case answers one design question the way oneSlash does, such as how to lay out a login page or how an agent asks before a risky action. A rule gives one answer. Its answer is printed here; its reasons and its do and don't lines are in the file it names.

A design case has one to four options, each with a working example. Open the file named in the table for the one you need. In an app, import a component like this: `import Button from 'oneslash-design-system/components/button'`.

### An agent asks before a risky action

The agent is about to do something that changes shared work or is hard to undo.

Answer: An action is risky when it changes shared work or is hard to undo. In a product that works with code, that includes opening or merging a pull request, deleting files, closing an issue and rolling back a release. Carrying out a plan of several changes is risky too. Before a risky action the agent stops and posts a card with the exact action: every step it will take, or the changes themselves, which the person can open. The agent does nothing until the person presses the approve button.

File: cases/agent-asks-before-risky-action.md

### An agent cancels and reports when nobody answers

The agent has asked a question or proposed an action, and nobody answers.

Answer: The agent never takes silence as a yes: while a question or proposal waits, it does nothing that depends on the answer. Each product sets the waiting time and shows it on the waiting card. When the time is up, the agent cancels the request, marks the card Cancelled, and posts one line saying what it did not do. The agent may write a plan that lists the unanswered questions as open questions. It may not carry out anything that depends on an answer.

File: cases/agent-cancels-when-unanswered.md

### An agent refuses clearly

The product will not let the agent answer a request, for example because the workspace used all its agent replies for the month, reached its spending cap, or sent too many requests at once.

Answer: The refusal says in one plain sentence which limit was reached, and either who can change it or when to try again. A person who can lift the limit gets the one button that does it, such as Upgrade or Change Budget Cap. When an admin can lift the limit, everyone else is told to ask a workspace admin. A limit that passes with time says when to try again instead.

File: cases/agent-refuses-clearly.md

### An agent says what it is

The agent posts in a thread where people also write, or replies to a person.

Answer: Every agent message has marks no person's message has. It shows an icon avatar instead of a photo, and the agent's own name. When the product knows which model wrote the reply, it shows the model name in small text next to the time. An agent the workspace connects from outside gets a plain bot icon, not the product's logo.

File: cases/agent-says-what-it-is.md

### An agent that stops short says what it finished and what is left

An agent is partway through a run of several steps when the run fails, is stopped, or hits a limit.

Answer: The agent says which steps are done, which one stopped and why, and which were not started. It offers the next move: try the step again, continue, or leave it. Work that was done stays done, and the agent says so. It also says whether anything was changed.

File: cases/agent-says-where-it-stopped.md

### An agent shows its progress

The agent is working on a request and its reply is not ready yet.

Answer: While it works, the agent shows a live row in the thread, where its reply will appear: its name, the model, the seconds so far, the steps it has finished with a check mark, and the step it is on now in plain words, such as 'Reading file'. A Stop button stays on that row for the whole run. When the run is stopped, the agent posts a short note that it stopped.

File: cases/agent-shows-progress.md

### An agent shows its sources

The agent answers from things it read: documents, files, chat, tasks, or a connected service such as a code host or a design tool.

Answer: Under the reply, the agent lists what it used. A small tag names the kinds of source, such as 'From Chat · Knowledge base', and one card per source shows its title, its kind and where it lives. Each card opens the source. A reply that used no sources shows no sources section. When the reply read only the messages already on screen above it, the Tag alone is enough.

File: cases/agent-shows-sources.md

### A confirm says exactly what will happen

An action a person takes themselves needs their yes before it happens. An action the agent wants to take follows the rule 'An agent asks before a risky action', a card in the conversation, not this one.

Answer: A confirm is a Modal with `size="small"`. Its title names the action in Title Case, such as 'Delete Project'. The body says in one or two sentences what will happen and what is kept. Two Buttons sit in the Modal's `actions`. 'Cancel' comes first, a `<Button type="tertiary" size="small">`. Then comes the action, a `<Button type="primary" size="small">` labelled in Title Case with the same verb as the title. When the action destroys or removes something, the action Button also has `color="danger"`. One case differs: 'Unsaved changes'. Its guard may have three Buttons, 'Cancel', "Don't Save" and 'Save', in that order. When it has two, its safe Button reads 'Keep Editing'. Escape and a click outside the Modal mean Cancel. While the request runs, the action Button is `loading` and keeps its label, and 'Cancel' is `state="disabled"`. The Modal stays open. It still calls `onClose` on Escape or a click outside, and the page ignores that call until the request ends. If the request fails, the Modal stays open and shows an inline error Alert at the top of its body, as the rule 'A form error shows next to the problem' says. When the action works, the Modal closes. If the thing is still on screen, the change shows where it is. If the thing is gone, a toast names it, as the rule 'Success shows where the person is looking' says.

File: cases/confirm-dialogs.md

### An empty list says what will fill it

A list, table or pane has nothing to show.

Answer: Use `EmptyBox`, never a bare line of text. Its `size` is `large` when the list fills the whole region and `small` inside a section. The `text` says what is empty, in the person's words and in sentence case: 'No saved comments'. The `secondText` says what will appear here or what to do. When the person can fix it, pass the Button as `action`. The action Button is primary when it fills the list or tries again, and secondary when it is 'Clear Search'. An empty search shows the words searched for and a 'Clear Search' Button. A failed load is not an empty list: say that loading failed and offer a 'Try Again' Button. `EmptyBox` may hold that message, with 'Try Again' as its `action`, but never the empty text.

File: cases/empty-lists.md

### A form error shows next to the problem

A form was submitted and something is wrong.

Answer: A problem with one field shows under that field, through the field's `error` and `errorText`. A problem with the whole request shows above the fields in `<Alert type="error" variant="inline" showCloseButton>`, so it stays until the person closes it or submits again. Its `onClose` clears the message; if it does not, the Alert comes back. While the request runs, the submit Button is `loading` and keeps its label. The form keeps what the person typed. The next submit clears the old messages. Messages are in sentence case. It is never a colored caption written by hand, and never the browser's `alert()`.

File: cases/form-errors.md

### Motion stops for a reader who asks, and anything that starts by itself can be paused

A page or a screen has something that moves: a reveal on scroll, a slide, a tilt, a demo that plays on its own, or words that change by themselves.

Answer: Under the reduced-motion setting, nothing slides, springs, fades in on scroll, tilts or swaps by itself. The content is simply there. A thing a person is holding may still follow the finger, and it lands at once when they let go. A spinner is the one thing that keeps turning, and a `Skeleton` stops. Anything that starts by itself and runs for more than 5 seconds has a 'Pause' control that a keyboard can reach. A spinner, a `Skeleton` and a progress bar show real work and need no 'Pause'.

File: cases/motion-can-stop.md

### Motion answers the hand: what you hold follows you, and what you open is quick

Something moves because a person pressed, dragged, swiped, dropped or opened it, or went to the next page.

Answer: A thing a person holds moves with the finger, can be caught while it moves, and keeps its speed when they let go. A thing they open is in place in about 0.15 seconds and does not bounce. A drawer or a sheet may take 0.2, because it is also held. What both pages share, such as a header or a row of buttons, stays still while the content moves. Things come from where the person pressed. Every swipe or drag also has a button and a key. Under the reduced-motion setting things land at once. ODS parts already press, spring and open this way, so use the part and add no motion of your own to it.

File: cases/motion-in-your-hand.md

### A number shows its unit and never shows 0 for unknown

A page shows counts, money, sizes, shares or changes.

Answer: Use the helpers in `formatNumber` (`formatCount`, `formatMoney`, `formatPercent`, `formatBytes`, `formatDuration`), `StatTile` and `Progress`. A count is whole and grouped: '1,240'. In a tile, a count or an amount from 10,000 up shows its short form: '12.4K', '$12.4K'. A table shows the exact number, right-aligned. On a chart's axis, a number from 10,000 up shows its short form too: '12.4K'. The chart's readout and its table show the exact number. Money has its symbol and its currency's decimals: '$1,240.00', '¥1,240', 'KWD 1,240.000'. A cost under the smallest unit reads '< $0.01'. A share is a whole percent, and a small one reads '< 1%'. A size is base 1024: '52 MB', '1.2 GB'. A time reads '340 ms', '1.2 s', '2 h 24 min'. The unit is in the label or after the number in words: 'Responses', '7 of 8 seats', '340 responses, no limit'. A bare number is never shown, and a unit is never only in a tooltip. A change says its direction, its size and what it compares with: 'Up 12% from last week'. It reads 'New this week' when there was nothing before. A change in a percent is in points: 'Up 3 pts from last week'. A refund in a list of charges has a minus: '-$12.00'. In a sentence, say the word: 'Refunded $12.00'. A change has no color, because more is not good or bad by itself. Unknown is never 0. `formatNumber` shows '–' for a value it cannot read. `StatTile` shows 'No data yet'. While a number loads, a `Skeleton` holds its place. On a failure, show the case 'Load failure'. A limit is a `Progress`, which says 'Limit reached' in words.

File: cases/number-format.md

### A marketing page asks for one main action, in the same words everywhere

A marketing page asks the visitor to do something: sign up, open the app, buy a plan.

Answer: A page has one main action. It is a primary `Button` with the same label in the header, the hero, the pricing section and the end of the page: 'Sign Up', or 'Sign Up for Pro' on a plan. A second action is a secondary `Button`, or a `Link` that teaches, such as 'See How It Works'. It is never a second primary. Write the label as the move, in Title Case, with short prepositions lowercase. Do not write 'Get Started Free' in one place and 'Try It' in another. The main action and the second action open in the same tab, unless one goes to a store or starts a download. A link to another site, in a list or a footer, uses `external`, as the case 'Site footer' says.

File: cases/one-main-action.md

### On a phone, a sidebar opens as a drawer and a list opens its detail

A layout with a sidebar, a list beside its detail, or a side pane meets a phone screen.

Answer: An app's sidebar opens in a `Drawer` from the start side, from a 'Menu' `IconButton` at the start of a top bar that names the place. `AppShell` does this. The Drawer closes on a choice, on Close, on Escape, on the scrim and when the window widens. A list beside its detail becomes two screens: the list, then the detail with a Back Button named for the list, as `SettingsLayout` does. A settings nav is such a list. A side pane takes the whole content area and has Close. It is never squeezed beside the content. A site's links go into the same kind of menu, and one main action may stay in the bar. Nothing is hidden on a phone without a way to reach it. There is no bottom tab bar on the web.

File: cases/phone-navigation.md

### A setting saves in place, or with one Save Button

A person changes a setting.

Answer: A control that stands alone saves as soon as it changes: a `Switch`, a choice in a `RadioGroup` or a `Select`, or a picture the person chooses. It shows nothing on success, because the control already shows the new value. While the request runs it is busy: a `Switch` takes `busy`, and a `RadioGroup` or `Select` is disabled. If the save fails, the control goes back to its old value and says why next to itself: in a Switch's `error`, in the error line of its `FormField`, or in an inline error `Alert` under a control with no visible label, such as a role in a row. A group of fields that belong together, such as a name, a profile, instructions or a budget, has one Save Button for the whole group. The Button is `loading` while it saves, keeps its label, then reads 'Saved' for 2 seconds. It is disabled while nothing has changed. A group that fails to save follows the rule 'A form error shows next to the problem'. Leaving with unsaved changes follows the case 'Unsaved changes'. Never mix both in one group: a Switch beside a Save Button leaves the person unsure which one is saved. Never show a toast for a setting saved in place. The one exception is a setting chosen from a menu: the menu closes, so a failed save shows in a toast and the control goes back to its old value. A person who cannot change a setting sees it read-only, with one line that says who can change it.

File: cases/settings-save.md

### A site promises only what the app does, in the app's words

A product has a public site and an app. The site names the plans, shows the app and sends visitors into it.

Answer: The site and the app use the same plan names, prices, limits and feature names. A button on the site lands on the page it names and carries the choice: 'Sign Up for Pro' opens the sign-up page with Pro chosen. A visitor who is logged in sees 'Open App' instead of 'Sign Up'. A demo of the app is marked as an example, and anything on the site that looks like the app shows only what the app has.

File: cases/site-matches-app.md

### Success shows where the person is looking

Something the person did has worked.

Answer: The feedback depends on where the result shows. A Button that is `loading` keeps its label, and the spinner shows that it is working. Only success changes a label, and there are three success labels: 'Saved', 'Copied' and 'Sent', each for 2 seconds. When a form saves in place, its Button is `loading`, then reads 'Saved' for 2 seconds, then its own label again. There is no toast. Sometimes the result is somewhere else or gone. Something was deleted, sent, moved or duplicated somewhere else, or a long job has finished. Then call `toast({ type: 'success', message: '…' })` with one short sentence in the past tense, in sentence case. It closes after 5 seconds. When something is copied to the clipboard, a Button reads 'Copied' for 2 seconds, and an IconButton swaps its icon to `Check` for 2 seconds. When Copy is a menu item, the menu closes, so a toast says 'Message copied.' instead. When a Button sends an email again, it reads 'Sent' for 2 seconds. The message names the thing and does not say 'successfully'.

File: cases/success-feedback.md

| Case | When | File |
| --- | --- | --- |
| About page | A visitor wants to know who is behind the work and whether to get in touch. | cases/about-page.md |
| Invite link page | A person opens an invite link to join a workspace. | cases/accept-invite.md |
| Account menu | A person opens a menu for their own account to change settings, get help or log out. | cases/account-menu.md |
| History and activity | A person reads what happened on a task, or opens an older version of a document and brings it back. | cases/activity-timeline.md |
| Admin inbox | The owner of a site reads the messages that visitors sent through its contact form. | cases/admin-inbox.md |
| Review of an agent's changes | The agent has changed files or other work and a person reviews the changes before they are applied. | cases/agent-changes-review.md |
| Hand-off | The agent cannot finish the work itself and hands it to a named person, or to another agent with a different job. | cases/agent-handoff.md |
| Agent memory | A person wants to see what the agent remembers about them or the workspace, and to correct it or have it forgotten. | cases/agent-memory.md |
| Agent options | The agent sees two to four ways forward and needs the person to pick one. These are ways forward for the agent's own work. For a fact or a decision only the person has, see the case 'Agent question'. | cases/agent-options.md |
| Agent at work | The agent is working on a request in the thread, and its reply is not ready yet. | cases/agent-pending-reply.md |
| What an agent may do | A person or an admin sets how much the agent does without asking, and which tools it may use. | cases/agent-permissions.md |
| Plan proposal | The agent is about to change shared work and needs the person to approve it first. | cases/agent-plan-proposal.md |
| Agent question | The agent needs an answer from the person before it can go on. It needs a fact or a decision only the person has. For ways forward in its own work, see the case 'Agent options'. | cases/agent-question.md |
| Run that stopped short | The agent's run stopped before the end: one step failed, or the run reached a limit of steps, time or budget with work left. | cases/agent-run-failure.md |
| Agent settings | An admin sets which model the agent uses, how it picks one, what it should know about the team and how much it may spend. | cases/agent-settings.md |
| Tool call | The agent used a tool during a run, and a person wants to see what it ran, with what input, and what came back. | cases/agent-tool-call.md |
| API keys | A person makes keys that let a script or a service use the product as them, and revokes keys they no longer use. | cases/api-keys.md |
| App shell | A person opens the product and moves between its places, such as Inbox, Tasks and Settings, from every page. | cases/app-shell.md |
| Archived item | A thing was archived, such as a task. It is kept and can be read, but nobody can add to it until someone unarchives it. | cases/archived-item.md |
| Document card | The agent made a document for the person, such as a plan or a report. | cases/artifact-card.md |
| Ask page | A page where a person asks the agent about their work across one or more workspaces, and reads the answers with their sources. | cases/ask-page.md |
| Audit log | An admin reads who did what and when in the workspace, to check on security and on changes. | cases/audit-log.md |
| Login check loading | The app is checking whether the person is logged in, or running a step such as checking an invite, before it knows what to show. | cases/auth-gate-loading.md |
| Copy that is behind its source | A person reads a document that was made from something else, such as a thread or a page in another tool. The source may have changed since. | cases/behind-its-source.md |
| Billing page | A workspace pays for a plan. One page says what it pays for, what it has used, how it pays and what it has paid. | cases/billing-page.md |
| Blog index | A visitor opens the blog to see what was written lately and to pick a post to read. | cases/blog-index.md |
| Breadcrumb | A page on a site sits under other pages, and the person needs to see where it is and go back up. | cases/breadcrumb.md |
| Breakdown of a total | A page shows how a total splits into parts, such as responses by model or comments by project. | cases/breakdown-list.md |
| Bulk actions | A person picks several rows of a list or a table and does one thing to all of them at once. | cases/bulk-actions.md |
| Category filter on an index | A visitor narrows an index, such as a site's articles or projects, to one of a fixed set of categories. | cases/category-filter.md |
| Changelog | A visitor or a customer wants to know what changed in the product lately, and may be sent to one change from a message. | cases/changelog.md |
| Chart | A dashboard shows how a count moved over its range, day by day or week by week. | cases/chart.md |
| Check your email | A person signed up, and the product sent a link to confirm their email. | cases/check-your-email.md |
| Code sample | A page shows code that a person reads, or copies to run. | cases/code-sample.md |
| Collapsible search | A person filters a list by a word, and the list should keep its room when they are not typing. | cases/collapsible-search.md |
| Comment and thread | A person reads comments left on a piece of work, opens one, and reads and answers its thread. | cases/comment-thread.md |
| Comparison with another product | A visitor to the public site is choosing between this product and one other, and wants a fair side-by-side view. | cases/comparison-page.md |
| Composer at a limit | The agent cannot be called from the composer because the workspace reached a limit, such as its AI agent responses for the month. | cases/composer-limit.md |
| Delete confirm | A person asks to delete or remove something, and it cannot be undone. | cases/confirm-destructive-action.md |
| Status of a connected source | A person connected other tools to the product, and wants to know if each one still works, is busy, or needs them. | cases/connection-status.md |
| Contact page | A visitor wants to reach the person behind a site. | cases/contact-page.md |
| Content home page | The home page of a site that is mostly content, such as docs or one person's work, leads a reader to the page they came for. | cases/content-home-page.md |
| Conversation starters | A thread has no messages yet, and the person may not know what to write first. | cases/conversation-starters.md |
| Cookie choice | A site sets cookies it does not need to run, and asks the visitor whether it may. | cases/cookie-choice.md |
| Create modal | A person creates something new, such as a project or a task, and it needs a name before it exists. | cases/create-modal.md |
| Customer quotes | A marketing page shows what customers say about the product, so a visitor hears it from someone like them. | cases/customer-quotes.md |
| Danger zone | A settings page offers actions that are hard or impossible to undo, such as deleting an account or a workspace, or leaving one. | cases/danger-zone.md |
| Dashboard | A page that opens an app and says how things are going and what waits on the person. | cases/dashboard.md |
| Data table page | A page is one long table of records, such as invoices or customers, that a person searches, sorts and acts on. | cases/data-table-page.md |
| Date field | A person gives one day, such as when a token expires or their date of birth. | cases/date-field.md |
| Device login | A CLI, an editor or another app opened the browser so the person can log in, and the login must reach that app. | cases/device-login.md |
| Docs component page | A person opens the page of one part of a design system or a code library to see what it looks like, how to write it and what it takes. | cases/docs-component-page.md |
| Writing suggestion on a draft | A person has typed a message and asks for a rewrite of it before they send it. | cases/draft-suggestion.md |
| Edit conflict | A person presses Save on something they edited, and someone else saved their own changes to it first. | cases/edit-conflict.md |
| Email confirmed | A person opened the link that confirms their email. | cases/email-confirmed.md |
| Empty list | A list has loaded, and there is nothing in it yet. | cases/empty-list.md |
| Empty until set up | A pane is empty because something it needs is not set up yet, such as a connected account. | cases/empty-not-set-up.md |
| Empty search | A search or a filter finds nothing. | cases/empty-search.md |
| Error page | Something broke while showing a page, and the app cannot show it. | cases/error-page.md |
| FAQ | A marketing page answers the questions a visitor asks before signing up. | cases/faq.md |
| Feature grid | A marketing page lists what the product does, so a visitor can see if it fits. | cases/feature-grid.md |
| Feedback form | A person sends feedback about the product from inside it. | cases/feedback-form.md |
| File upload | A person adds a file from their device, such as a new profile picture or the receipts for a report. | cases/file-upload.md |
| Filter menu | A person narrows a list by one choice, such as a date range, or turns the filter off. | cases/filter-menu.md |
| Forgot password | A person cannot remember their password and asks for a link to set a new one. | cases/forgot-password.md |
| Image viewer | A page shows images small, and a person wants to see one larger without leaving the page. | cases/image-viewer.md |
| Import checklist | A person picks which items to bring in from another place, such as pages from a wiki. | cases/import-checklist.md |
| Form feedback | A person submits a small form, such as a settings field, and the request ends. The three options are the three outcomes of one save: it worked in place, it failed, or the result is elsewhere. | cases/inline-form-feedback.md |
| Integrations | A person connects the product to other tools, sees which ones are connected and disconnects them. | cases/integrations-list.md |
| Member invite | A person invites someone to join a workspace. | cases/invite-member.md |
| Invoices | A billing page lists what the workspace has paid, so an admin can find an invoice, check an amount and keep a copy. | cases/invoice-list.md |
| Keyboard shortcuts help | A person wants to know which keys do what in the app, and opens a list of its keyboard shortcuts. | cases/keyboard-shortcuts.md |
| Hero | A marketing page opens by saying what the product is and asking for one thing. | cases/landing-hero.md |
| Leaderboard | A dashboard shows who did the most of something over its range, such as who left the most comments this week. | cases/leaderboard.md |
| Legal page | A person reads the terms or the privacy policy to find one answer in it, or reads all of it before they agree. | cases/legal-page.md |
| Arrival at a linked item | A person follows a link to one thing inside a page, such as a thread in a list that has filters on, or one message in a long thread. | cases/linked-item-arrival.md |
| List order | A person puts the rows of a list in the order they want, such as the folders in a sidebar or the reports they pinned. | cases/list-order.md |
| Load failure | A list or a section could not load. | cases/load-failure.md |
| Log-out confirm | A person chooses Log Out. | cases/log-out-confirm.md |
| Login page | A person who already has an account opens the product and is not logged in. | cases/login-page.md |
| Long-form page | A person reads one long piece, such as a post, a case study or a method, from the top down, and may come back to part of it. | cases/long-form-page.md |
| Long job and its result | A person starts a job that works through many items and takes more than a few seconds, such as an import of files. It runs, then says what worked and what did not. | cases/long-job.md |
| Long text in a thread | A message in a thread is very long, or a person pastes a long text into the message box. Either one would push the rest of the thread out of view. | cases/long-text-in-a-thread.md |
| List and detail | A person opens an item from a list, such as a message or a report, and reads or acts on it. | cases/master-detail.md |
| Members | An admin sees who is in the workspace, changes their roles, removes people and invites more. | cases/members-list.md |
| Mention list | A person types @ in the message box to name someone, or the agent. | cases/mention-list.md |
| Message actions | A person acts on one message: reacts to it, copies it, edits or deletes it. | cases/message-actions.md |
| Attachments | A person adds files to a message, and people open the files in a message that was sent. | cases/message-attachments.md |
| Message composer | A person writes a message at the bottom of a thread. | cases/message-composer.md |
| Message edit | A person changes the text of a message they sent. | cases/message-edit.md |
| Mention in a message | A sent message names a person or the agent with an @. | cases/message-mention.md |
| Reactions | People answer a message with an emoji instead of a reply. | cases/message-reactions.md |
| Message row | A thread shows messages from people, and sometimes from an agent. | cases/message-row.md |
| Message that did not send | A person sent a message and it did not reach the people it was for, because the app is offline or because something needs fixing first. | cases/message-send-failure.md |
| Menu on a phone | A site's links and actions do not fit in the bar on a phone, and the person still needs to reach every one. | cases/mobile-menu.md |
| Move to a folder | A person moves a thing from one folder to another, such as a report from Finance to Design. | cases/move-to-folder.md |
| Newsletter sign-up | A reader of the public site wants to hear about the product by email, without making an account. | cases/newsletter-signup.md |
| No access | A person reaches a page or a setting that their role does not let them see or change, often by a link someone sent. | cases/no-access.md |
| Page not found | A person opens a link to a page that does not exist. | cases/not-found-page.md |
| Option that is not ready yet | A set of options shows one that the product does not offer yet. Nobody can get it today, on any plan. | cases/not-ready-option.md |
| Notification setting | A person chooses how much a channel or a thread notifies them. | cases/notification-menu.md |
| OAuth consent | Another app, such as a CLI or an MCP client, asks to act for a person who is logged in, and the person must allow it. | cases/oauth-consent.md |
| Older messages | A thread is longer than what it loads at first, and a person wants the messages before the first one they see. | cases/older-messages.md |
| On and off settings | A person turns things on and off, such as which notifications they get. | cases/on-off-settings.md |
| On this page | A person reads a long page and wants to see its sections, jump to one and know which one they are in. | cases/on-this-page.md |
| First-run setup | A person has just signed up, and the app needs a few things from them before it works or before it is fully set up. | cases/onboarding.md |
| Open from a card | A person opens one thing from a grid or a list of cards, reads it and goes back to where they were. | cases/open-from-a-card.md |
| More menu | A person opens a menu of less common actions, behind one button, for a thing or for the page. | cases/overflow-menu.md |
| Setup for your own agent | The product is a tool server: an agent a person already uses can work with it. The person needs its address and the steps for their agent. | cases/own-agent-setup.md |
| Page end | A page has said what it had to say, and its last block decides what the visitor does next. | cases/page-end.md |
| Page header with actions | A page names itself at the top and offers what the person can do with it. | cases/page-header.md |
| Short list on a dashboard | A dashboard section lists things that wait on the person, such as questions or comments, and the list may be longer than the section. | cases/paged-card.md |
| Password gate | Some work is private. A visitor needs the password to read it, and someone who does not have it needs to know how to ask. | cases/password-gate.md |
| Payment method | A workspace pays by card. The admin sees which card, changes it or removes it. | cases/payment-method.md |
| People on an item | A thread or a task shows who is on it, and the person can find out who they all are. | cases/people-row.md |
| Plan change confirm | An admin chose another plan. Before anything changes they need to know what it costs and when it starts. | cases/plan-change-confirm.md |
| Plan comparison | A visitor to the public site wants to see every limit of every plan side by side before signing up. | cases/plan-comparison.md |
| Plan picker | An admin compares the plans a workspace can be on and chooses one. | cases/plan-picker.md |
| Plan sign-off | The agent wrote a plan for a task, and people approve it before the agent starts the work. | cases/plan-sign-off.md |
| Pricing section | A visitor to the public site compares the plans and signs up for one. | cases/pricing-section.md |
| Product cards | A maker lists its products on one page, and each product has its own site. | cases/product-cards.md |
| Product demo on a site | A page on the public site shows the product at work, so a visitor sees what it does before they sign up. | cases/product-demo.md |
| Product steps | A page on the public site shows how to get started, one step at a time, with the screen for each step. | cases/product-steps.md |
| Profile | A person changes how they appear and how they sign in: their picture, their name and their password. | cases/profile-form.md |
| Quick switcher | A person jumps to a channel, task or document by typing part of its name, from anywhere in the product. | cases/quick-switcher.md |
| Range switch | A person changes the time range of the numbers or a list on the same page, such as Week, Month or Quarter. | cases/range-switch.md |
| Generated summary | A long thread or record has a summary that an agent wrote, and a person opens it to catch up. | cases/record-summary.md |
| Refresh that failed | A list is on screen, and a refresh of it fails. The rows the person was reading are still good, only older. | cases/refresh-failure.md |
| Rename | A person renames something, such as a project or a channel. | cases/rename.md |
| Reply feedback | The agent has replied, and the person can say whether the reply helped. | cases/reply-feedback.md |
| Reply sources | The agent answered from things it read, and the person may want to check them. | cases/reply-sources.md |
| Page loading | A page or a pane is loading, and there is nothing to show yet. | cases/route-loading.md |
| Scope picker | A person chooses where a search or a question looks, such as one workspace or all of them. | cases/scope-picker.md |
| Section index | A section of a site, such as the guides, has its own first page that shows the places inside it, so a person can pick one. | cases/section-index.md |
| Section statement | A section on a site opens by naming itself and making its point in one large line. | cases/section-statement.md |
| Session that ended | A person is using the app when their login ends, such as after a long break or a password change somewhere else. | cases/session-expired.md |
| Set new password | A person opened the link to reset their password and now chooses a new one. | cases/set-new-password.md |
| Settings page | A person opens the settings of the product and looks for one area, such as Profile or Billing. | cases/settings-page.md |
| Share dialog | A person shares one thing, such as a report or a project, with people by name and by a link. | cases/share-dialog.md |
| Side pane | A person opens more about the page, such as its members, its history or a document, without leaving the page. | cases/side-pane.md |
| Sidebar with sections and counts | A person looks down the sidebar for a place, and for what has something new in it. | cases/sidebar-nav.md |
| Sign-up page | A person who has no account yet opens the product and wants one. | cases/sign-up-page.md |
| Sign-up from the site | A visitor pressed a Button on the public site and lands on the app's sign-up page, sometimes with a paid plan already picked. | cases/signup-from-site.md |
| Site footer | A person reaches the end of a site's page and looks for the pages that are not in the header, and who runs the site. | cases/site-footer.md |
| Site header | A site's pages name the site at the top and show the person where to go and what to do next. | cases/site-header.md |
| Site home page | The home page of a product site says what the product is, shows it, and asks for one thing. | cases/site-home-page.md |
| Site search | A site has many pages, and a person wants to reach one by its name or by a word in it, from any page. | cases/site-search.md |
| Command list | A person types / at the start of the message box to run a command. | cases/slash-command-list.md |
| Stat row | A page opens with the few numbers that say how things are going, counted over one range. | cases/stat-row.md |
| Status in a row | A row in a table or a list says what state its thing is in, such as an invoice, a plan or a connection. ODS has no separate Badge part, because `Tag` does a Badge's job. | cases/status-label.md |
| Step between records | A person goes from one thing to the next of its kind without going back to the list, such as from project to project. | cases/step-between-records.md |
| Support page | Someone who already has the product is stuck, and looks for an answer or a person to ask. | cases/support-page.md |
| Tabbed panels | A page shows several views of one thing, and a visitor reads one of them at a time. | cases/tabbed-panels.md |
| Tag filter | A person filters a list by a tag, and adds, renames and deletes the tags themselves. | cases/tag-filter.md |
| Task header | A task page shows its name, its state, who is on it and when it is due, with the panes and actions for it. | cases/task-header.md |
| Theme switcher | A person chooses between a light page, a dark page, or the one their device uses. | cases/theme-switcher.md |
| Connect a tool server | A person adds a tool server, a server that speaks the Model Context Protocol (MCP), so the agent can use its tools. | cases/tool-server-connect.md |
| Tools of a connected server | A tool server is connected. An admin sees its tools, sets what the agent may do with each one, checks that the server still works, and disconnects it. | cases/tool-server-tools.md |
| Two-step login setup | A person adds a second step to logging in, a code from an authenticator app, and later gets new backup codes or turns the second step off. | cases/two-step-setup.md |
| Type to confirm | A person asks to delete something large that cannot be brought back, such as a workspace or an account. | cases/type-to-confirm.md |
| Typing line | Other people in the thread are writing a message that has not arrived yet. | cases/typing-and-status.md |
| Undo | A person does something small that can be put back, such as archiving a report, moving a task or taking a thing off a list. It happens at once, with no confirm. | cases/undo-action.md |
| Unsaved changes | A person closes or leaves something they changed and did not save. | cases/unsaved-changes-guard.md |
| Upgrade prompt | A person reaches something their plan does not include, or a limit of their plan. | cases/upgrade-prompt.md |
| Usage against limits | A plan limits some things, such as AI agent responses, members and storage. The admin checks how close the workspace is. | cases/usage-meters.md |
| Work index | A visitor to a person's or a studio's site looks through their projects by picture and opens one to read about it. | cases/work-index.md |
| Works with | A marketing page shows the tools the product works with, so a visitor can see it fits the tools they use. | cases/works-with.md |
