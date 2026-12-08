# oneSlash Design System

Helps Claude build UI with the [oneSlash Design System](https://oneslash-design-system-docs.vercel.app). Claude looks up the design case and the parts before it writes code, so it does not guess names or props.

## What it adds

- A hosted MCP server at `https://oneslash-design-system-docs.vercel.app/api/mcp`. Its six tools only read published design system files. It needs no account or key.
- A short skill that tells Claude when to use those tools.

It runs nothing on your computer.

## Install

```
/plugin install oneslash-design-system --marketplace oneSlash-app/design-system
```

## Try it

Ask: "Using the oneSlash Design System, which case fits a share dialog?"

## Data

The server receives what Claude passes to a tool, such as search words or a part name, and the usual details of a web request. See the [privacy page](https://oneslash-design-system-docs.vercel.app/privacy). Help: support@oneslash.io.
