---
name: oneslash-design-system
description: Use when building or changing UI with the oneSlash Design System (the oneslash-design-system package), or when asked to build a page or artifact with it.
---

# oneSlash Design System

Look up the design system before writing UI. Do not guess part names or props.

1. Find the case for what you are building with `list_cases`, then read it with `get_case`. Follow its rule. If it has options, pick one by its "Use when" line.
2. Read the option's source with `get_example` and start from it.
3. Check each part you import with `list_parts` and `get_part`.
4. For a page with no bundler, such as a claude.ai artifact, call `get_browser_setup`.

If no case fits, say so, then build from the parts.

The tools come from a hosted server, so they may describe a newer version than the project has installed. If a part or prop is missing in the project, check the installed version in `node_modules/oneslash-design-system`.
