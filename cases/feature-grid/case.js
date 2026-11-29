module.exports = {
  id: 'feature-grid',
  title: 'Feature grid',
  kind: 'design',
  level: 'organism',
  area: 'marketing',
  situation: 'A marketing page lists what the product does, so a visitor can see if it fits.',
  options: [
    {
      id: 'cards',
      title: 'Cards of equal weight',
      useWhen: 'Three to six features count the same, and each one fits an icon, a name and one line.',
      example: 'cards.tsx',
    },
    {
      id: 'rows',
      title: 'Rows with a picture',
      useWhen: 'Two to four features each need a picture to be understood.',
      example: 'rows.tsx',
    },
  ],
  do: [
    "Follow the rule 'A marketing page asks for one main action, in the same words everywhere'. A feature section does not add its own action. The page's one Button stays in the header, the hero and the end.",
    'Open the section with `SectionIntro`: a name and one statement. Its name is the h2.',
    'Use `Grid columns={3}` of `Surface` for `cards`, each with an `Icon`, a level 3 `Heading` and one line in a `Paragraph`.',
    "Use `NumberedRow` with `visual` for `rows`. The picture is beside the words from the 2xl breakpoint, swaps sides each row, and sits under the words below it. Give the picture alt text that says what is in it.",
    'Keep to six cards or fewer, and four rows or fewer. A longer list is a page of its own.',
    'Make a card a link only when it goes somewhere. Then use `LinkCard`, and the card itself is one link.',
  ],
  dont: [
    'Do not put a Button in every card.',
    'Do not make a card look like a link when it is not one.',
    'Do not fill the grid with logos of other products.',
    'Do not mix cards and rows in one section.',
  ],
  native: 'On Apple use a `List` of `Label`s, or a `TabView` of pages for a first-run tour. On Android use a list with leading icons.',
  notBuiltYet: "Verified at origin/main. Commentify's website shows nine feature cards, past the six the case allows, built by hand with `rounded-[20px]` and a scaled mock-up in each (Features.tsx). Scindo's page builds its three problem cards by hand with numbers and its works-with row from brand marks drawn by hand (page.tsx, works-with.tsx). The oneSlash homepage's four 'How we build differently' cards are built by hand and numbered '(01)' (page.tsx). None uses `Surface`, `Grid` or `NumberedRow`.",
  seenIn: [
    { product: 'Commentify website', path: 'src/components/Landing/Features.tsx' },
    { product: 'Scindo', path: 'apps/marketing/src/app/page.tsx' },
    { product: 'Scindo', path: 'apps/marketing/src/app/works-with.tsx' },
    { product: 'oneSlash homepage', path: 'src/app/page.tsx' },
  ],
};
