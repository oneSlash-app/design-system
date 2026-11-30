module.exports = {
  id: 'plan-comparison',
  title: 'Plan comparison',
  kind: 'design',
  level: 'organism',
  area: 'marketing',
  situation: 'A visitor to the public site wants to see every limit of every plan side by side before signing up.',
  options: [
    {
      id: 'table',
      title: 'Table under the plan cards',
      useWhen: 'A pricing page shows every limit of every plan side by side, under the plan cards.',
      example: 'table.tsx',
    },
  ],
  do: [
    "Follow the rule 'A number shows its unit and never shows 0 for unknown'.",
    "Show the same plans as the case 'Plan picker', word for word: the names, the prices and what each includes.",
    "Open the section with `SectionIntro` 'Compare plans', under the plan cards of the case 'Pricing section'.",
    "Put the table in `TableContainer aria-label=\"Compare plans\" minWidth=\"40rem\"`. It is a named region that scrolls sideways on a phone, as in the case 'Data table page', so the page never does.",
    "Put the plan names in the header row, after 'Feature', with one `TableHeaderCell` for each plan.",
    "Put the features in the first column, each in `TableCell rowHeader`, so a screen reader says the feature with each cell: Price, Members, AI agent responses, Storage, Export to PDF and Priority support.",
    "Write each cell in the plan's own words, such as 'Unlimited members'. Say what a plan has as 'Included' and what is missing as 'Not included'.",
    "Leave Buttons out of the table. The plan cards above it hold the one action for each plan, as the rule 'A marketing page asks for one main action, in the same words everywhere' says.",
  ],
  dont: [
    'Do not show a check mark or a cross with no words.',
    'Do not build the table from a grid of boxes. A screen reader cannot read it as a table.',
    'Do not hide the header row on a phone. Let the table scroll sideways in its region.',
    'Do not put a Button in every column.',
    "Do not change a price or a limit here without changing it in the cases 'Plan picker' and 'Pricing section' too.",
    'Do not dim the other columns with tabs. Every plan stays in view.',
  ],
  native: "On Apple an app has no pricing page. The plans are in the app as a `List` with the system purchase sheet, as the case 'Plan picker' says. On iPad or Mac, a `Table` with the plans as columns works too.",
  notBuiltYet: "Verified at origin/main. Scindo's compare pages (apps/marketing/src/app/compare/compare-page.tsx) draw the comparison as a grid of `div`s with no table roles, so a screen reader reads a run of text. The header row is `hidden` below md, so a phone shows each plan's name as a small prefix in each cell instead. A row of tabs ('Both' and one per product) dims the other column to 30% opacity. A missing feature is a minus icon and the words 'Not offered'. No product has a comparison of its own plans.",
  seenIn: [
    { product: 'Scindo', path: 'apps/marketing/src/app/compare/compare-page.tsx' },
  ],
};
