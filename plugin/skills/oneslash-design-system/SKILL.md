---
name: oneslash-design-system
description: Use when building or changing UI with the oneSlash Design System (the oneslash-design-system package), when asked to build a page or artifact with it, or when someone asks how to design a marketing page, a site section, an in-app screen or an agent experience and the oneSlash Design System is in use or named.
---

# oneSlash Design System

Look up the design system before writing UI or giving design advice. Do not guess part names, props or options.

## Build

1. Find the case for what you are building with `list_cases`, then read it with `get_case`. Follow its rule. If it has options, pick one by its "Use when" line.
2. Read the option's source with `get_example` and start from it.
3. Check each part you import with `list_parts` and `get_part`.
4. For a page with no bundler, such as a claude.ai artifact, call `get_browser_setup`.

If no case fits, say so, then build from the parts.

## Advise

When someone asks how to design something, such as "how should I design my pricing page" or "what should the empty state in my app look like", give a recommendation and show the options.

1. Pick the surface: `site` for a marketing or public page, `app` for a screen inside the product, `agent` for what an AI agent shows in a conversation. Ask only if you cannot tell.
2. Call `list_cases` with that surface and a few words from the question. Read the best one to three cases with `get_case`.
3. Recommend one option. Give the reason in one or two sentences, from its "Use when" line and what the person told you. Say what would make another option the better pick. A rule case has no options: give its rule and why.
4. Show the options. Call `show_options` with the case, the option you recommend and the reason. In claude.ai and Claude Desktop it shows a view with every option, the recommended one first. If you see no view, as in Claude Code, build the options page (see below).
5. Ask which one they want. Then build it as in Build, from its `get_example`.

Only offer options the cases have. If no case fits, say so and suggest a layout from the parts, without calling it an ODS option.

### The options page

When `show_options` shows no view, build one page: a claude.ai artifact where you can publish one, otherwise an HTML file the person can open.

- Load the design system with the tags from `get_browser_setup`, then add `ods-cases.js` as it says.
- At the top: the question in a few words, and the recommendation with its reason.
- One section per option: its name, its "Use when" line, a "Recommended" tag on the pick, and the example itself, rendered with `OneSlash.cases["<case id>/<option id>"]`.
- Put each example in a frame with a border, a fixed height such as 520px, `overflow: auto`, `position: relative` and `transform: translateZ(0)`. The transform keeps a dialog or a sticky bar inside its frame instead of covering the page.
- Build the page itself from the parts: a `PageShell` around a `Stack`, a `Heading` with `size="h4"` for the question and `size="h5"` for each option, and a `Tag` for "Recommended". The page follows the viewer's light or dark setting.
- Some examples open a dialog on load and move focus into it, which scrolls the page. After the page mounts, scroll back to the top: `setTimeout(() => window.scrollTo(0, 0), 300)`.
- Show the examples as they are. Do not change them in this page.

The tools come from a hosted server, so they may describe a newer version than the project has installed. If a part or prop is missing in the project, check the installed version in `node_modules/oneslash-design-system`.
