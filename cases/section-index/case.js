module.exports = {
  id: 'section-index',
  title: 'Section index',
  kind: 'design',
  level: 'organism',
  area: 'content',
  situation: 'A section of a site, such as the guides, has its own first page that shows the places inside it, so a person can pick one.',
  options: [
    {
      id: 'cards',
      title: 'Cards with a line each',
      useWhen: 'Up to about nine places, each with a short line that says what is there.',
      example: 'cards.tsx',
    },
    {
      id: 'list',
      title: 'A list of links in groups',
      useWhen: 'More places than nine, or names that say enough without a line of their own.',
      example: 'list.tsx',
    },
  ],
  do: [
    "Use `PageHeader` with `level={1}`: the section's name is the one level 1 heading, with a `lede` of one sentence.",
    'Put the places in a `Grid columns={3}` for `cards`: three across from the medium breakpoint, one on a phone. Make each a `LinkCard` with a `title` and a `description` of one short line.',
    'Write the title as the name of the page it goes to, and the description as what a person finds there, not as a call to action.',
    'Keep a card that leaves the site, a `LinkCard` with `external`, in a group of its own, so a person is not sent away by surprise.',
    'Group the places under level 2 `SectionIntro`s for `list`, and put the places of each group in a `List`, each a `Link` with `size="subtitle1"` and a `Paragraph` line under it. Put the places a new person needs first.',
    'Order the places the way a person does the work, not alphabetically, unless there are more than about twenty.',
    "Pass `image` to the `LinkCard` when a place has an image, with alt text that says what it shows, or `alt=\"\"` when the title says it all.",
  ],
  dont: [
    'Do not put more than about nine cards in a grid. A person cannot compare more, so use `list`.',
    'Do not repeat the section name in every title.',
    'Do not write a description that repeats its title.',
    'Do not make a card out of a place with nothing in it yet. Leave it out until it has a page.',
    'Do not wrap a `LinkCard` in a second link or put a Button inside it.',
  ],
  native: 'On Apple use a `List` of `NavigationLink` rows with a subtitle, grouped in `Section`s. On Android use a `LazyColumn` of list items with supporting text, or a grid of cards for a few places.',
  notBuiltYet: "Verified at origin/main. The ODS docs overview (src/app/ui/docs/overviewGrid.tsx, `OverviewGrid`) is a grid of live covers: the link is only the title, stretched over the card with `after:absolute after:inset-0`, and its columns are one, two and three at the sm and xl breakpoints, not the medium breakpoint. It is built by hand, not from `LinkCard`, and its cover shrinks to fit with a `ResizeObserver`. Scindo's docs page (apps/marketing/src/app/docs/resource-grid.tsx, `ResourceGrid`) is a grid of four with its own anchor per card, a heading inside the link and an arrow that nudges on hover, built by hand with a reveal animation; an external card opens in a new tab with `target=\"_blank\"` but says nothing about it to a screen reader. Neither site has a grouped list of links.",
  seenIn: [
    { product: 'ODS docs', path: 'src/app/ui/docs/overviewGrid.tsx' },
    { product: 'Scindo', path: 'apps/marketing/src/app/docs/resource-grid.tsx' },
  ],
};
