module.exports = {
  id: 'message-edit',
  title: 'Message edit',
  kind: 'design',
  level: 'organism',
  area: 'chat',
  situation: 'A person changes the text of a message they sent.',
  options: [
    {
      id: 'in-place',
      title: 'Edit in place',
      useWhen: 'The default: the message body becomes the field, where the text was.',
      example: 'in-place.tsx',
    },
  ],
  do: [
    "Replace the row's body with a `Composer` that holds the text, and focus it with the caret after the text.",
    "Put 'Cancel' and 'Save' in the Composer's `actions`: `<Button type=\"tertiary\" size=\"small\">`, then `<Button type=\"primary\" size=\"small\">`.",
    'Save on Enter, and cancel on Escape. Take Escape in `onKeyDown` with `preventDefault()` and `stopPropagation()`.',
    "Pass `canSubmit` so an empty or unchanged text cannot be saved, and keep 'Save' `state=\"disabled\"` until then.",
    "Show 'Save' as `loading` while the request runs, keep its label, and disable the field and 'Cancel'.",
    "Show the new text in the row once it is saved, with '(edited)' after the time.",
    'Offer Edit only on the person\'s own messages.',
  ],
  dont: [
    'Do not open a Modal to edit a message. The text is on screen, so it becomes the field.',
    "Do not show a toast after an edit. The new text shows where the old one was.",
    "Do not change 'Save' to 'Saving…' while it runs.",
    'Do not let Escape in the field close a Modal or a panel around the thread.',
  ],
  native: "On Apple the text becomes a field in the row, with 'Cancel' and 'Save', and the row shows '(edited)' after.",
  notBuiltYet: "Scindo on the web saves and cancels with two icon buttons, a check and a cross, under the field. Scindo's Apple app shows 'Saving...' on its Save button while it saves.",
  seenIn: [
    { product: 'Scindo', path: 'apps/web/src/components/chat/MessageItem.tsx' },
    { product: 'Scindo', path: 'apps/apple/Shared/Views/MessageActionViews.swift' },
    { product: 'Scindo', path: 'apps/apple/Shared/Views/MessageRow.swift' },
  ],
};
