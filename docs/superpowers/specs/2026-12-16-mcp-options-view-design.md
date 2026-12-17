# MCP options view

Approved by the owner on 2026-12-16.

## Why

People ask the ODS MCP how to design a page or a screen. The Advise flow answers with a recommendation and a page of options, built by the model as a claude.ai artifact. An MCP App view does the same with no page to build: the server ships the view, and the model only picks the case, the option and the reason.

## What

- A tool `show_options` with `case` (required), `recommended` (an option id), `reason` (up to 600 characters) and `theme` (a brand theme, default `default`). It refuses a rule case and an unknown option.
- The tool links to `ui://oneslash-design-system/options` in `_meta.ui.resourceUri` and the older `_meta["ui/resourceUri"]`.
- The result has text content for the model and for clients that show no view, and `structuredContent` with the case, the options (recommended first), the reason and the theme.
- The resource is HTML with mimeType `text/html;profile=mcp-app`. It loads `ods-<theme>.css`, `ods.js` and `ods-cases.js` from jsDelivr, pinned to the server's version. `_meta.ui.csp.resourceDomains` allows jsDelivr and Google Fonts.
- The view: the case title, the recommendation and its reason, option tabs with the recommended one first and tagged, each option's "Use when" line, the example in a 520px frame with `transform: translateZ(0)`, a Light and Dark control that starts from the host's theme, and a "Use this one" button that sends a chat message through `ui/message`.
- Both servers serve `resources/list` and `resources/read` and declare a `resources` capability. The docs route loads them from the package's `mcp/tools.js`, so it needs a package release first.

## Approaches

- Light and dark: one control for the whole view (picked), or two frames side by side. Side by side halves each frame in an inline chat view.
- Options: tabs (picked), or stacked frames. Four stacked frames make a very tall inline view.
- Bundle: loaded from jsDelivr (picked), or inlined in the resource. Inlining makes a 2 MB resource.

## Not in scope

- Several cases in one view. The model calls the tool once per case.
- Hiding the tool from clients that cannot show views. Those get the text and build the artifact as the skill says.
