module.exports = {
  id: 'page-end',
  title: 'Page end',
  kind: 'design',
  level: 'organism',
  area: 'marketing',
  situation: 'A page has said what it had to say, and its last block decides what the visitor does next.',
  options: [
    {
      id: 'cta-band',
      title: 'Closing call to action',
      useWhen: 'A marketing page closes on its main action.',
      example: 'cta-band.tsx',
    },
    {
      id: 'next-link',
      title: 'Link to the next page',
      useWhen: 'A reading page leads to the next thing to read.',
      example: 'next-link.tsx',
    },
  ],
  do: [
    "Follow the rule 'A marketing page asks for one main action, in the same words everywhere'. The closing block uses the same labels as the header and the hero.",
    "For `cta-band`, use a `Surface` with a level 2 `Heading`, one line of lede and the page's actions: a primary 'Sign Up' and one secondary.",
    'Write the heading as a statement the visitor can say yes to, and the lede as the one doubt it removes.',
    "For `next-link`, use one `LinkCard` with the next page's title and a caption that says it is next: 'Next: Pricing'.",
    'Put the block after the last section and before the `SiteFooter`.',
  ],
  dont: [
    'Do not use both blocks on one page. A page ends one way.',
    'Do not add a new action that the header and the hero do not have.',
    'Do not close a reading page on a sign-up banner.',
    "Do not name the link 'Next'. Name the page.",
  ],
  native: 'On Apple a screen ends with its content. A flow moves on with a `NavigationLink` or a toolbar button. On Android use the same with a navigation bar.',
  notBuiltYet: "Verified at origin/main; the brief's claims about pageNav.tsx and the Scindo closing were false. Commentify's website ends with a centered h2, a hand-made action row and a caption line, after plans that say 'Start with Pro' and 'Get started free' (Closing.tsx). Scindo's marketing page has no closing block: it ends with the FAQ and then the footer (page.tsx), so its last action is in the pricing tiers, 'Start free' and 'Choose Pro' on its own CTA button (cta-button.tsx). pricing-cta.tsx is unused. The ODS docs have no next link: pageNav.tsx is the 'On this page' list, and a search of its source finds no next or previous page link. jinhwankim.com already ends its pages this way: one `LinkCard` after the last section, such as 'More Design Agent', with a title and no caption (app/design-agent/scindo/page.js, app/design-translation/geocentric-clock/page.js).",
  seenIn: [
    { product: 'Commentify website', path: 'src/components/Landing/Closing.tsx' },
    { product: 'Scindo', path: 'apps/marketing/src/app/page.tsx' },
    { product: 'Scindo', path: 'apps/marketing/src/app/cta-button.tsx' },
    { product: 'ODS docs', path: 'src/app/ui/docs/pageNav.tsx' },
    { product: 'jinhwankim.com', path: 'app/design-agent/scindo/page.js' },
  ],
};
