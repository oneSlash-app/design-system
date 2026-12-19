module.exports = {
  id: 'open-from-a-card',
  title: 'Open from a card',
  kind: 'design',
  level: 'organism',
  area: 'content',
  surface: ['site', 'app'],
  situation: 'A person opens one thing from a grid or a list of cards, reads it and goes back to where they were.',
  options: [
    {
      id: 'grow',
      title: 'The page grows out of its card',
      useWhen: 'The content is already there, and a person goes in and out of several, such as projects or templates.',
      example: 'grow.tsx',
    },
    {
      id: 'drawer',
      title: 'A Drawer beside the cards',
      useWhen: 'The content is a few lines, and the person wants the cards in view while they read it.',
      example: 'drawer.tsx',
    },
    {
      id: 'page',
      title: 'A page of its own',
      useWhen: 'The thing needs an address to share, or its content comes from the server.',
      example: 'page.tsx',
    },
  ],
  do: [
    'Use `OpenFrom` for `grow`, with the cards as the `list` and the open one as the `page`. Put each card in an `OpenItem`, so a press on its link opens it here and a press for a new tab still opens its address.',
    "Start the page with a Button back to the list, named for it: 'All Projects'.",
    'Start the page with a heading. Focus goes to it when the page opens, and back to the card when it closes.',
    'Count on the list to be as it was. `OpenFrom` keeps it, with its filter and its scroll place.',
    "Use a `Drawer` with `side=\"end\"` for `drawer`, as the case 'Side pane' says.",
    "Use `Card` with an `href` for `page`. Going back is the browser's own Back.",
    'Make the whole card one link or one button, named by its title.',
  ],
  dont: [
    'Do not open a long page in a Modal.',
    'Do not wait for the server inside `grow`. If the content is not there yet, use `page`.',
    'Do not add a motion of your own to a card that opens. It gives way under the press by itself.',
    'Do not start the list at its top again when a person comes back.',
  ],
  native: 'On Apple push the page with a `NavigationLink`, with `.matchedTransitionSource(id:in:)` on the card and `.navigationTransition(.zoom(sourceID:in:))` on the page. On Android navigate to the page with the system transition.',
  notBuiltYet: 'Verified on 2026-12-19. `OpenFrom` is new in 2.44.0 and no product uses it yet. The browser can animate a change of address, but in a test on the docs site a slow page froze the screen for more than 0.2 seconds, so ODS does not ship it.',
  seenIn: [
    { product: 'ODS', path: 'components/openFrom.tsx' },
  ],
};
