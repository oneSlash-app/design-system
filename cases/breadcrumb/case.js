module.exports = {
  id: 'breadcrumb',
  title: 'Breadcrumb',
  kind: 'design',
  level: 'organism',
  area: 'content',
  situation: 'A page on a site sits under other pages, and the person needs to see where it is and go back up.',
  options: [
    {
      id: 'trail',
      title: 'A linked trail above the title',
      useWhen: 'The page is three or more levels deep, such as a page in a docs site or a help center.',
      example: 'trail.tsx',
    },
    {
      id: 'back-link',
      title: 'One link back to the index',
      useWhen: 'The page is two levels deep, one under its index, such as a post under the blog.',
      example: 'back-link.tsx',
    },
  ],
  do: [
    'Put `Breadcrumb` above the `PageHeader`, from the top level down to this page.',
    "Name each level by its page's title: 'Docs', 'Components', 'Code Block'.",
    'Put the current page last. It is not a link, and it is marked as the current page.',
    'Link every other level to its page.',
    "Use a tertiary `Button` with `decoIcon=\"ChevronLeft\"` and `href` for a page one level down, named for the index: 'Back to Blog'.",
    'Let a long trail wrap on a phone. Never cut a level short.',
  ],
  dont: [
    "Do not put a breadcrumb in an app page. Follow the case 'Page header with actions': Back goes one step up.",
    "Do not repeat the page's title as a link in the trail. The last level is the page itself, as text.",
    'Do not show more than four levels. A trail that long says the site has too many levels.',
    "Do not name a level by its address or a code, such as 'docs' or 'cmp-12'.",
    "Do not use a breadcrumb for a page two levels deep. One link back to its index is enough.",
  ],
  native: 'On Apple the navigation stack and its back button do this job. On Android use the top app bar with Up.',
  notBuiltYet: "The ODS docs print the page's place as plain text over the title, such as 'Components / Display', built from `groupPath`. No level is a link. Scindo's blog post has one '← All posts' link, drawn as a hand-styled caption. No product has a linked trail.",
  seenIn: [
    { product: 'ODS docs', path: 'src/app/ui/docs/docPage.tsx' },
    { product: 'ODS docs', path: 'src/app/navData.ts' },
    { product: 'Scindo', path: 'apps/marketing/src/app/blog/[slug]/page.tsx' },
  ],
};
