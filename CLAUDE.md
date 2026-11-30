# oneSlash Design System

Published as `oneslash-design-system` on npm, with a Swift package (version tags) and an Android library (Maven Central). Other repos install it, so treat a release as final.

## Checks

Run before opening a PR:

1. `npm test` (builds first)
2. `npm run check:contrast`
3. `npm run build`, then commit any changes in `dist/` and `native/`. CI fails if they are out of date. Do not edit generated files by hand.

CI does not run the browser tests. When a change affects how a part looks or behaves, run `npm run build-storybook`, then `npm run test:interactions` and `npm run test:visual`. Visual snapshots only match on macOS.

## Releases

Changing `version` in `package.json` and merging to `main` publishes the release, once all CI jobs pass. Do not run `npm publish` or create version tags by hand.

**The owner reviews every new batch before it is merged or released**: rule text, each new part in light and dark, and each option with its "use when" line. This overrides any global "merge when ready" rule. Skip the wait only when the owner says to for that work.

## Writing

Case text uses plain words, short sentences and no em dashes.
