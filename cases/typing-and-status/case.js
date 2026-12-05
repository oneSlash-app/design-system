module.exports = {
  id: 'typing-and-status',
  title: 'Typing line',
  kind: 'design',
  level: 'organism',
  area: 'chat',
  surface: ['app'],
  situation: 'Other people in the thread are writing a message that has not arrived yet.',
  options: [
    {
      id: 'line',
      title: 'Line above the composer',
      useWhen: 'The default: one line just above the Composer while someone types.',
      example: 'line.tsx',
    },
  ],
  do: [
    "Show one line just above the Composer, in small secondary text: `<Paragraph size=\"caption\" tone=\"secondary\">`.",
    "Name one person by first name: 'Ben is typing…'.",
    "Name two people: 'Ben and Omar are typing…'.",
    "Name the first person and count the rest when three or more type: 'Ben and 2 others are typing…'.",
    'End the line with an ellipsis, one character.',
    'Remove the line a few seconds after the last keystroke, or when the message arrives.',
    'Leave out the person who is reading.',
    "Show an agent at work with its progress row, not as typing. The case 'Agent at work' has the pattern.",
    'Keep the line out of a live region. It changes too often to read aloud.',
  ],
  dont: [
    'Do not say an agent is typing.',
    'Do not list every name when three or more people type.',
  ],
  notBuiltYet: "Scindo on the web names people by their full name and ends the line with three dots.",
  seenIn: [
    { product: 'Scindo', path: 'apps/web/src/components/chat/TypingIndicator.tsx' },
    { product: 'Scindo', path: 'apps/web/src/hooks/use-typing-indicator.ts' },
    { product: 'Scindo', path: 'apps/web/src/components/chat/ChannelView.tsx' },
  ],
};
