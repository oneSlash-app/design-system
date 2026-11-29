module.exports = {
  id: 'filter-menu',
  title: 'Filter menu',
  kind: 'design',
  level: 'organism',
  area: 'menu',
  situation: 'A person narrows a list by one choice, such as a date range, or turns the filter off.',
  options: [
    {
      id: 'presets',
      title: 'Presets',
      useWhen: 'The choices are dates or a few fixed choices, and one is always on.',
      example: 'presets.tsx',
    },
    {
      id: 'with-clear',
      title: 'Presets with Clear Filter',
      useWhen: 'The filter can be off, so the list shows everything until the person picks a choice.',
      example: 'with-clear.tsx',
    },
  ],
  do: [
    'Open a navigable menu from an `IconButton`: `<Popover returnFocus>` around `<Menu navigable aria-label="Filter by date">` with `onClick` items.',
    'Pass `event.currentTarget` to the Popover as `anchorEl`, and keep the button on screen while the menu is open with `state="selected"`.',
    "Say the current filter in the button's `ariaLabel`: 'Filter by date: Last 7 Days'.",
    "Show the current filter in a `Tooltip` on the button, such as 'Last 7 Days'.",
    'Give each item `role="menuitemradio"` and mark the current one with `isSelected`. It sets `aria-checked`, so a screen reader says which one is on.',
    "Write each choice in Title Case, such as 'Last 24 Hours', and close the menu when one is chosen.",
    "Add 'Clear Filter' last, after a `Line`, when the filter can be off. Show it only while a filter is on.",
    'Show what the list holds under the heading, such as how many comments the filter leaves.',
  ],
  dont: [
    'Do not use a Tooltip as the only place that names the current filter.',
    'Do not mark the current choice with color only.',
    'Do not keep the menu open after a choice.',
    'Do not add a custom date range in a menu. ODS has no date picker yet.',
    'Do not put a destructive item in a filter menu.',
  ],
  native: 'On Apple use a `Menu` with a `Picker` inside it, so the current choice gets a check mark. On Android use a dropdown menu with radio items.',
  notBuiltYet: "ODS has no custom date range, so a range that is not a preset is not built. Commentify's date filter names its current choice only in a tooltip, and its menu is not navigable and does not return focus.",
  seenIn: [
    { product: 'Commentify', path: 'src/components/filter/DateFilter.tsx' },
  ],
};
