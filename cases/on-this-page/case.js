module.exports = {
  id: 'on-this-page',
  title: 'On this page',
  kind: 'design',
  level: 'organism',
  area: 'shell',
  situation: 'A person reads a long page and wants to see its sections, jump to one and know which one they are in.',
  options: [
    {
      id: 'aside',
      title: 'List of sections beside the page',
      useWhen: 'The page has two or more sections with level 2 headings, and the window is wide enough for a column beside it.',
      example: 'aside.tsx',
    },
  ],
  do: [
    'Put `OnThisPage` in the `aside` of `PageShell`. It sticks below a `SiteHeader` and shows from the `xl` breakpoint.',
    'Build `items` from the headings of the page, in page order: the level 2 headings and the level 3 headings under them. Give each heading an `id`.',
    'Use it when the page has two items or more. With fewer it renders nothing.',
    'Keep the labels the same as the headings, in the same case.',
    "Name the nav 'On this page', which is the default, or pass an `aria-label` that fits the page.",
    'Let a click scroll the heading to just under the header and keep its item current until the scroll ends. With reduced motion it jumps.',
    "Give a heading `scroll-margin-top: var(--os-header-offset)` so a link such as `#sharing` lands below the sticky header.",
    'Keep the aside to the list. A phone does not show it, so the page must read in order without it.',
  ],
  dont: [
    'Do not take the arrow keys to jump between sections. They scroll the page and move the cursor in a field.',
    'Do not list a page with one section.',
    'Do not add the items by hand for a page whose headings change. Build them from the headings.',
    'Do not mark the current item with color only. The bar beside it moves too.',
    'Do not put a second contents list in the page.',
  ],
  native: 'On Apple use a `ScrollViewReader` with a `Menu` or `List` of sections that scrolls to an id. On Android use a `LazyColumn` with a `scrollToItem` list.',
  notBuiltYet: "Verified at origin/main. The ODS docs site builds its own list (ui/docs/pageNav.tsx): it reads the headings with a MutationObserver, marks the current one with a dot, and shows nothing below `xl`, as the case says; but it is not a part, so each site writes its own scroll spy, and it scrolls `main` and not the window. The marketing site of Scindo has no list of sections. Its section-nav.tsx takes the ArrowUp and ArrowDown keys on `window` to jump between nine sections, which stops the arrow keys scrolling the page, and nothing on the page shows where the person is. ODS `Heading` takes no scroll margin and the example may not pass `className`, so a heading in an example cannot carry `scroll-margin-top: var(--os-header-offset)`, and a `#hash` link that loads the page puts the heading under the sticky header. `Heading` needs a prop for it. A click on the list is not affected: `OnThisPage` scrolls past the header itself.",
  seenIn: [
    { product: 'ODS docs', path: 'src/app/ui/docs/pageNav.tsx' },
    { product: 'Scindo', path: 'apps/marketing/src/app/section-nav.tsx' },
  ],
};
