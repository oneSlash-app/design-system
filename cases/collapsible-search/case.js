module.exports = {
  id: 'collapsible-search',
  title: 'Collapsible search',
  kind: 'design',
  level: 'organism',
  area: 'menu',
  situation: 'A person filters a list by a word, and the list should keep its room when they are not typing.',
  options: [
    {
      id: 'popover',
      title: 'Search button with a Popover',
      useWhen: 'A list has a header with little room, and a search is a filter the person sets once in a while.',
      example: 'popover.tsx',
    },
  ],
  do: [
    "Use an `IconButton` with `iconName=\"Search\"` beside the list's heading, and open a `<Popover returnFocus aria-label=\"Search\">` with a search `TextField` from it.",
    'Keep the words in the page, not in the Popover. The list stays filtered while the Popover is closed.',
    "Show that a search is on: `color=\"secondary\"` on the button, and a line such as '2 of 5 invoices match \"north\".'.",
    "Say the current search in the button's `ariaLabel`: 'Search: north'. It is plain 'Search' when no search is on.",
    'Set `aria-haspopup="dialog"` and `aria-expanded` on the button, and `state="selected"` while the Popover is open.',
    'Focus the field with `autoFocus` when the Popover opens, and name it with `aria-label`, such as `aria-label="Search invoices"`.',
    'Clear the search and close the Popover on Escape. Focus goes back to the button.',
    'Keep the search when the Popover closes any other way: Enter, a click outside, or Tab.',
    "Follow the case 'Empty search' when nothing matches. Its 'Clear Search' Button clears the filter. Focus goes to the search button, not the field, because the field is in the closed Popover.",
  ],
  dont: [
    'Do not clear the search when the Popover closes, except with Escape.',
    "Do not name the button 'Search' while a search is on. Its name says what is searched for.",
    'Do not show the filter only in color. The line under the heading says it too.',
    'Do not open the Popover when the page loads.',
  ],
  native: "On Apple use `.searchable` on the list, which collapses into the toolbar and keeps its text. On Android use a `SearchBar` that expands from the app bar.",
  notBuiltYet: "Commentify has this Popover, but its button is always named 'Search' and looks the same whether a search is on or not, so a filtered list gives no sign of why it is short. Its Popover does not give focus back to the button, and the field has only a placeholder for a name.",
  seenIn: [
    { product: 'Commentify', path: 'src/components/layout/CollapsibleSearch.tsx' },
    { product: 'Commentify', path: 'src/components/layout/CommentPanel.tsx' },
  ],
};
