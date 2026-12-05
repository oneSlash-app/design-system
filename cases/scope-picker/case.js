module.exports = {
  id: 'scope-picker',
  title: 'Scope picker',
  kind: 'design',
  level: 'organism',
  area: 'menu',
  surface: ['app'],
  situation: 'A person chooses where a search or a question looks, such as one workspace or all of them.',
  options: [
    {
      id: 'menu',
      title: 'Button with a menu',
      useWhen: 'There are a few places to choose from, and one choice means everything.',
      example: 'menu.tsx',
    },
  ],
  do: [
    "Use a small tertiary `Button` whose label is the current scope, with `actionIcon=\"ChevronDown\"` so it looks like it opens a menu.",
    'Open a navigable menu from it: `<Popover returnFocus>` around `<Menu navigable aria-label="Where to search">` with `onClick` items.',
    "Put 'All Workspaces' first, then a `Line`, then one item for each workspace.",
    "Give each item `role=\"menuitemradio\"` and mark the current scope with `isSelected`, which sets `aria-checked`.",
    "Give the Button an `aria-label` that starts with its label and says what it does: 'Acme Design, change where to search'.",
    'Set `aria-haspopup="menu"` and `aria-expanded` on the Button, and `state="selected"` while the menu is open.',
    'Say what the scope means under the control, such as which workspaces the answers use.',
  ],
  dont: [
    'Do not use a `Select` for a scope that sits in a toolbar.',
    'Do not put the scope in the Button without a chevron.',
    'Do not open the menu when the page loads.',
    'Do not keep the menu open after a choice.',
  ],
  native: 'On Apple use a toolbar `Menu` with a `Picker` inside it, and on Android a dropdown menu.',
  notBuiltYet: "Scindo on the web builds this as a Button and a hand-made list: the menu is not navigable, does not return focus, and marks the current scope only with color. It calls the first choice 'All my workspaces (3)'.",
  seenIn: [
    { product: 'Scindo', path: 'apps/web/src/components/chat/AskScopeChip.tsx' },
  ],
};
