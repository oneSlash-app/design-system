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
    "Use `TabsContainer` with one `Tab` for each view. Write each label in Title Case, as one short word, and use `size=\"small\"` so four fit on a phone.",
    "Give each `Tab` an `id` and `controls`, and put each view in a `TabPanel` named by its Tab. Every panel is in the page; only the selected one shows. Name the tablist with `aria-labelledby` on `TabsContainer`.",
    "Keep the selected tab in state. Put the view most visitors need first.",
    "Keep two to five tabs, and four when you can: they fit on a phone. A fifth scrolls inside the row and the page does not.",
    "Give every panel the same shape: a title, a line and a short `List`, so the page does not jump when a visitor changes tab.",
    "Use stacked sections, each with its own level 2 heading, for more than five views or for views everyone must read.",
    "Use `SegmentedControl` instead when the choice changes a value, as the case 'Range switch' says.",
  ],
  dont: [
    'Do not hide something a visitor must read behind a tab.',
    "Do not use these tabs for a site's sections or an app's areas. Those are `Tab`s with `href`, as the cases 'Site header' and 'Settings page' say.",
    'Do not give a tab an icon or a long label. It will not fit on a phone.',
    'Do not change the tab on a timer.',
    'Do not nest tabs inside a panel.',
  ],
  native: 'On Apple use a segmented `Picker` for two to five views, and a `TabView` only for the app\'s own areas. On Android use a `TabRow`.',
  notBuiltYet: "Verified at origin/main. Scindo's `ScenarioTabs` (apps/marketing/src/app/scenario-tabs.tsx) uses `TabsContainer` and `Tab`, but its labels are phrases ('Building from scratch', 'Stuck on a decision', 'Reviewing a PR') that are wide for a phone row, and it renders only the active panel, so the other panels are not in the page. The options in its second panel are `div role=\"button\"` cards. jinhwankim.com's `Tabbed` (components/Tabbed.js) also renders only the selected panel and uses `size=\"small\"` Tabs. Neither site links a tab to its panel with `aria-controls`.",
  seenIn: [
    { product: 'Scindo', path: 'apps/marketing/src/app/scenario-tabs.tsx' },
    { product: 'jinhwankim.com', path: 'components/Tabbed.js' },
  ],
};
