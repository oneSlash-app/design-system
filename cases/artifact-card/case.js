module.exports = {
  id: 'artifact-card',
  title: 'Document card',
  kind: 'design',
  level: 'organism',
  area: 'agent',
  surface: ['agent'],
  situation: 'The agent made a document for the person, such as a plan or a report.',
  options: [
    {
      id: 'card',
      title: 'In the thread',
      useWhen: 'A reply made a document.',
      example: 'card.tsx',
    },
  ],
  do: [
    "Keep the reply to one sentence on what the agent made. Then put the card in the reply's `footer`.",
    "Show the document as a `SourceCard`: an icon for its kind, its title, its kind and length in `meta` ('Document · 4 pages'), and `action=\"Open\"`.",
    'Open the document from the card with `onClick`, in a pane beside the thread.',
    'Move focus into the pane when it opens.',
    'Give the pane a Close control, and move focus back to the card when the pane closes.',
    'Bring the open pane forward when the person presses the card again, instead of opening a second one.',
    "Mark the agent's row as the rule 'An agent says what it is' says.",
    'Give the list that holds the rows `role="log"`.',
  ],
  dont: [
    'Do not paste the document into the thread.',
    'Do not repeat or list what the document says in the reply.',
    "Do not show the document's card on a person's message.",
  ],
  native: 'On Mac the card opens the document in the canvas beside the thread. On iPhone it opens the document in a read-only sheet.',
  notBuiltYet: "Scindo's card shows the kind, the title and 'Open' on one line, with no icon and no length. Its reply is not short: it is cut to its first lines.",
  seenIn: [
    { product: 'Scindo', path: 'apps/web/src/components/chat/MessageItem.tsx' },
    { product: 'Scindo', path: 'apps/web/src/components/chat/CanvasPane.tsx' },
    { product: 'Scindo', path: 'apps/apple/Shared/Views/MessageRow.swift' },
  ],
};
