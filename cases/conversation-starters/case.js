module.exports = {
  id: 'conversation-starters',
  title: 'Conversation starters',
  kind: 'design',
  level: 'organism',
  area: 'chat',
  surface: ['app', 'agent'],
  situation: 'A thread has no messages yet, and the person may not know what to write first.',
  options: [
    {
      id: 'chips',
      title: 'Things to ask',
      useWhen: 'A conversation with the agent: three or four things to ask it.',
      example: 'chips.tsx',
    },
    {
      id: 'none',
      title: 'No starters',
      useWhen: 'A thread between people, where the agent is not the one asked.',
      example: 'none.tsx',
    },
  ],
  do: [
    "Show the empty thread as the rule 'An empty list says what will fill it' says. Use `EmptyBox` with `size=\"large\"`, the `text` 'No messages yet', and a `secondText` that says what to do.",
    'Pass the starters as the `action`: a `Cluster` of three or four clickable `Tag`s, each a short thing to ask in the person\'s words.',
    'Pass `toggle={false}` to each starter `Tag`, so it is a plain button and not a toggle.',
    'Use `Tag`, not Button: a starter is a phrase the person might say, and a Button label is in Title Case.',
    'Fill the Composer with the starter and focus it, with the caret at the end. Do not send it: the person reads it and can change it first.',
    "Say who reads the message in the placeholder: 'Message Acme Agent'.",
    'Hide the starters once the thread has a message.',
    "Write the starters for the place: in a task, ask about the plan; in a channel, ask about what the team discussed.",
  ],
  dont: [
    'Do not send a starter on a click.',
    'Do not show starters in a thread between people. Say what to do in `secondText` instead.',
    'Do not offer more than four starters.',
    "Do not write starters in the system's words, such as 'Run summary'.",
  ],
  notBuiltYet: "Scindo on the web shows its starters as `Tag`s under the `EmptyBox`, not as its `action`. It shows them in threads between people too, and puts '@Agent' before the text.",
  seenIn: [
    { product: 'Scindo', path: 'apps/web/src/components/chat/ConversationStarters.tsx' },
    { product: 'Scindo', path: 'apps/web/src/components/chat/MessageList.tsx' },
  ],
};
