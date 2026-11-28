module.exports = {
  id: 'composer-limit',
  title: 'Composer at a limit',
  kind: 'design',
  level: 'organism',
  area: 'chat',
  situation: 'The agent cannot be called from the composer because the workspace reached a limit, such as its agent replies for the month.',
  options: [
    {
      id: 'notice',
      title: 'Notice',
      useWhen: 'The person cannot lift the limit.',
      example: 'notice.tsx',
    },
    {
      id: 'notice-with-action',
      title: 'Notice with an action',
      useWhen: 'The person can lift the limit.',
      example: 'notice-with-action.tsx',
    },
  ],
  do: [
    "Follow the rule 'An agent refuses clearly' word for word: \"You've used all 50 AI agent responses this month.\"",
    'Put the notice in the Composer\'s `above` slot: `<Alert variant="inline" autoDismiss={false}>`, with no close button, since the limit stands.',
    "Say when it resets and who can change it: 'Ask a workspace admin to upgrade Acme Design to Pro for more replies.'",
    "Give a person who can lift the limit 'Not Now' as a tertiary Button, then the action as a primary Button, such as 'Upgrade to Pro'. Put them in a `Cluster` under the Alert.",
    'Disable the toggle that calls the agent while the limit stands.',
    'Keep the field and send working, so messages to people still go.',
  ],
  dont: [
    'Do not disable the whole Composer. Only the agent is refused.',
    'Do not show the upgrade Button to someone who cannot upgrade.',
    'Do not show a general error, or a toast that goes away, for a limit.',
    'Do not cover the thread with a Modal when the agent is refused.',
  ],
  native: 'On Apple the notice is a row above the composer, with an Upgrade or Change Budget Cap button for admins and never a link to a web page.',
  notBuiltYet: "Scindo on the web shows the monthly limit in an overlay over the thread, and shows its Upgrade button to everyone. Its other limits show as an error Alert that the person closes.",
  seenIn: [
    { product: 'Scindo', path: 'apps/web/src/components/chat/MessageInput.tsx' },
    { product: 'Scindo', path: 'apps/web/src/components/billing/UpgradePrompt.tsx' },
    { product: 'Scindo', path: 'apps/apple/Shared/Views/ComposerView.swift' },
  ],
};
