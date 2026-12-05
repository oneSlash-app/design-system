module.exports = {
  id: 'product-cards',
  title: 'Product cards',
  kind: 'design',
  level: 'organism',
  area: 'marketing',
  surface: ['site'],
  situation: 'A maker lists its products on one page, and each product has its own site.',
  options: [
    {
      id: 'grid',
      title: 'Cards in a grid',
      useWhen: 'A maker lists two to six products, and each one leads to its own site.',
      example: 'grid.tsx',
    },
  ],
  do: [
    "Follow the rule 'A marketing page asks for one main action, in the same words everywhere'. A list of products has no main action of its own: each card is a link, not a Button.",
    'Use `LinkCard` with `image`, `title`, `description` and `caption`, in `Grid columns={2}`.',
    "Pass `external`. The list stays open in its tab while the product opens in another, and a screen reader hears that the link opens in a new tab. This follows the case 'Site footer': a link to another site opens in a new tab and says so.",
    'Give each product a title that is its name, a description of one short line, and a caption that says what kind of product it is.',
    'Pass `alt: \'\'` for the picture when the title names the product, so a screen reader does not say it twice. Otherwise say what the picture shows.',
    "Open the section with `SectionIntro`, such as 'Products'.",
    'Keep to six cards or fewer.',
  ],
  dont: [
    'Do not put a Button inside a card. The card is the link.',
    'Do not link only the title or only the picture.',
    "Do not name the link 'Learn more'. The title is the name.",
    'Do not open a link to a page of your own site in a new tab.',
  ],
  native: 'On Apple use a `Link` in a `List` row with an `Image`, which opens Safari. On Android use a card that opens a custom tab.',
  notBuiltYet: "Verified at origin/main. The oneSlash homepage builds its 'Selected products' as hand-written `<a target=\"_blank\">` blocks with a logo, a pill and a heading, placed on a 12-column grid with classes and moved by scroll scripts (page.tsx). jinhwankim.com builds its project tiles from `Figure` and `Link` with `next/image` (components/ProjectCard.js, ProjectGrid.js), and works around `LinkCard` having no new-tab option with `ExternalLinkCard`, which calls `window.open` in a click handler (components/ExternalLinkCard.js). `LinkCard` now has `external`, so that wrapper is not needed.",
  seenIn: [
    { product: 'oneSlash homepage', path: 'src/app/page.tsx' },
    { product: 'jinhwankim.com', path: 'components/ProjectCard.js' },
    { product: 'jinhwankim.com', path: 'components/ProjectGrid.js' },
  ],
};
