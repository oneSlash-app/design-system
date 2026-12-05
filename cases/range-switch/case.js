module.exports = {
  id: 'range-switch',
  title: 'Range switch',
  kind: 'design',
  level: 'organism',
  area: 'menu',
  surface: ['site', 'app'],
  situation: 'A person changes the time range of the numbers or a list on the same page, such as Week, Month or Quarter.',
  options: [
    {
      id: 'segmented',
      title: 'Segmented control',
      useWhen: 'Two to four short choices change the numbers on one page, and one is always on.',
      example: 'segmented.tsx',
    },
  ],
  do: [
    "Follow the rule 'A number shows its unit and never shows 0 for unknown'.",
    "Use `SegmentedControl` with `size=\"small\"` and `aria-label=\"Range\"`: 'Week', 'Month', 'Quarter'.",
    'Put it beside the heading of the numbers or list it changes, with `width="fit"` so it is as wide as its options.',
    "Keep one option on at all times. Start on 'Week', the newest numbers, unless the page is about a longer period.",
    'Change the numbers in place and keep the page, the heading and the scroll position.',
    'Move between options with the arrow keys. They select as they move.',
  ],
  dont: [
    "Do not use tabs. Tabs switch panels, and this changes one value on the same page.",
    "Do not use more than four options. Use a menu, as the case 'Filter menu' says.",
    'Do not let the person turn every option off.',
    'Do not hide a range of three choices behind a menu.',
  ],
  native: 'On Apple use a `Picker` with the `.segmented` style, and on Android a `SingleChoiceSegmentedButtonRow`.',
  notBuiltYet: 'Commentify and Scindo on the web both build this as tabs: `TabsContainer` with a `Tab` for each range. They look the same, but a screen reader hears tabs with no panels.',
  seenIn: [
    { product: 'Commentify', path: 'src/components/dashboard/RangeSwitch.tsx' },
    { product: 'Scindo', path: 'apps/web/src/components/chat/AgentAnalytics.tsx' },
  ],
};
