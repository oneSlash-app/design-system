module.exports = {
  id: 'tabbed-panels',
  title: 'Tabbed panels',
  kind: 'design',
  level: 'organism',
  area: 'marketing',
  situation: 'A page shows several views of one thing, and a visitor reads one of them at a time.',
  options: [
    {
      id: 'tabs',
      title: 'Tabs over one panel',
      useWhen: 'There are two to five views of one thing, and a visitor reads one.',
      example: 'tabs.tsx',
    },
  ],
  do: [
    "Put the section's name in `SectionIntro`, so the section has a level 2 heading. Give the panel's title a level 3 `Heading`.",
    "Use `TabsContainer` with one `Tab` for each view. Write each label in Title Case, as one short word.",
    "Keep the selected tab in state and show its panel under the tabs. Put the view most visitors need first: it is the one panel in the page before the script runs.",
    "Keep two to five tabs. On a phone the row scrolls inside itself and the page does not.",
    "Give every panel the same shape: a title, a line and a short `List`, so the page does not jump when a visitor changes tab.",
    "For more than five views, or views everyone must read, use stacked sections, each with its own level 2 heading.",
    "Use `SegmentedControl` instead when the choice changes a value, as the case 'Range switch' says.",
  ],
  dont: [
    'Do not hide something a visitor must read behind a tab.',
    'Do not use tabs to move between pages. A link to each page is the better choice.',
    'Do not give a tab an icon or a long label. It will not fit on a phone.',
    'Do not change the tab on a timer.',
    'Do not nest tabs inside a panel.',
  ],
  native: 'On Apple use a segmented `Picker` for two to five views, and a `TabView` only for the app\'s own areas. On Android use a `TabRow`.',
  notBuiltYet: "Verified at origin/main. Scindo's `ScenarioTabs` (apps/marketing/src/app/scenario-tabs.tsx) uses `TabsContainer` and `Tab`, but its labels are phrases ('Building from scratch', 'Stuck on a decision', 'Reviewing a PR') that are wide for a phone row, and it renders only the active panel. The options in its second panel are `div role=\"button\"` cards. jinhwankim.com's `Tabbed` (components/Tabbed.js) also renders only the selected panel and uses `size=\"small\"` Tabs. Neither site links a tab to its panel, and neither does this case: `Tab` has no panel id, so a screen reader hears the tabs and the panel as separate things. The panel of a tab that is not selected is not in the page before the script runs.",
  seenIn: [
    { product: 'Scindo', path: 'apps/marketing/src/app/scenario-tabs.tsx' },
    { product: 'jinhwankim.com', path: 'components/Tabbed.js' },
  ],
};
