# Writing suggestion on a draft

A person has typed a message and asks for a rewrite of it before they send it.

For: an app, an agent

## Do

- Follow the case 'Message composer'. Put a small Button 'Proofread' in the `Composer`'s `tools`, and disable it while the field is empty.
- Make 'Proofread' `loading` while the rewrite is made. It keeps its label and stays focusable.
- Show the suggestion in the `above` slot, in a `Surface`: a `DiffText` with `diffWords(draft, rewrite)`, then 'Use Suggestion' as a small primary Button and 'Dismiss' as a small tertiary one.
- Let `DiffText` mark the change. It underlines added words, strikes through removed words, and adds the hidden words 'Added: ' and 'Removed: ', so color is never the only sign.
- Name the block with the `label` of `DiffText`, such as 'Suggested text'.
- Replace the draft on 'Use Suggestion', take the suggestion away and move focus to the field. Nothing is sent: the person still presses Send.
- Take the suggestion away on 'Dismiss' and move focus to the field. The draft stays as it was.
- Take the suggestion away as soon as the draft changes, since it was made for the old text. Drop a rewrite that arrives after the draft changed.
- Show 'No changes suggested.' with only 'Dismiss' when the rewrite is the same as the draft.
- Show 'The suggestion could not be made.' with 'Try Again' and 'Dismiss' when the request fails. 'Try Again' is `loading` while it runs and keeps its label, as the case 'Load failure' says.
- Keep focus on 'Proofread' when the result appears. Say it in a `role="status"` part that is on the page before its text is set: 'Suggestion ready.', 'No changes suggested.' or the failure.
- Move focus to the field when 'Try Again' goes away, so a press never loses focus.
- Show the rewrite as plain text when the draft is too long to compare, with one line above it: 'This draft is too long to mark each change.' `tooLongToDiff(draft, rewrite)` says when: `diffWords` compares up to 2,000 words and spaces on each side.
- Take the suggestion away when the message is sent.

## Don't

- Do not replace the draft without a press on 'Use Suggestion'.
- Do not show the change by color alone.
- Do not send the message from 'Use Suggestion'.
- Do not keep a suggestion after the draft has changed. 'Use Suggestion' would throw away what the person typed since.
- Do not offer 'Use Suggestion' when nothing would change.
- Do not move focus to 'Use Suggestion' when the suggestion appears. A second press of Enter would replace the draft.
- Do not change the label of 'Proofread' while it works, such as to 'Proofreading...'.

## Example: Suggestion above the field

Uses: `Button`, `Center`, `Cluster`, `Composer`, `DiffText`, `Heading`, `Message`, `Paragraph`, `Stack`, `Surface`, `TimeStamp`, `UserImage`, `VisuallyHidden`, `diffWords`, `tooLongToDiff`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import Surface from 'oneslash-design-system/components/surface';
import DiffText, { diffWords, tooLongToDiff } from 'oneslash-design-system/components/diffText';
import Button from 'oneslash-design-system/components/button';
import VisuallyHidden from 'oneslash-design-system/components/visuallyHidden';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

type Row = { id: string; from: string; at: string; text: string };

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: '2026-11-16T14:31:00Z', text: 'Finance is at 88 percent of its plan. Who has the numbers for the other teams?' },
  { id: 'm2', from: 'Omar Reyes', at: '2026-11-16T14:36:00Z', text: 'Dana collected them last week.' },
];

// The draft has mistakes in it, so a press on 'Proofread' has something to show.
const firstDraft = 'i have send teh budget numbers to Ben. We can not start untill finance signs off.';

// Stands in for the service that rewrites the draft. A real app sends the draft to the server.
const fixes: [RegExp, string][] = [
  [/\bi\b/g, 'I'],
  [/\bhave send\b/g, 'have sent'],
  [/\bteh\b/g, 'the'],
  [/\bcan not\b/g, 'cannot'],
  [/\buntill\b/g, 'until'],
  [/\brecieve/g, 'receive'],
];
const rewriteOf = (draft: string) => fixes.reduce((text, [from, to]) => text.replace(from, to), draft);

// `diffWords` compares up to 2,000 words and spaces on each side. Past that it marks the whole draft as removed
// and the whole rewrite as added, which tells the person nothing. `tooLongToDiff` says when.

// What shows above the field: a rewrite, the line that says nothing would change, or the failure.
type Suggestion = { state: 'ready'; rewrite: string } | { state: 'unchanged' } | { state: 'failed' };

export default function DraftSuggestionAboveTheField() {
  const [thread, setThread] = useState(firstThread);
  const [text, setText] = useState(firstDraft);
  const [suggestion, setSuggestion] = useState<Suggestion | null>(null);
  // Which Button asked for the rewrite that is being made. Only that one shows loading.
  const [working, setWorking] = useState<'proofread' | 'try-again' | null>(null);
  // What a screen reader hears when the result appears.
  const [said, setSaid] = useState('');
  const requests = useRef(0);
  const request = useRef<ReturnType<typeof setTimeout>>();
  const field = useRef<HTMLTextAreaElement>(null);

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(request.current), []);

  function ask(from: 'proofread' | 'try-again') {
    if (working || text.trim() === '') return;
    const draft = text;
    requests.current += 1;
    // Stands in for a failure, once: the second request fails.
    const fails = requests.current === 2;
    setWorking(from);
    setSaid('');
    // Stands in for the request to the server.
    request.current = setTimeout(() => {
      setWorking(null);
      if (fails) {
        setSuggestion({ state: 'failed' });
        setSaid('The suggestion could not be made.');
        return;
      }
      const rewrite = rewriteOf(draft);
      if (rewrite === draft) {
        setSuggestion({ state: 'unchanged' });
        setSaid('No changes suggested.');
      } else {
        setSuggestion({ state: 'ready', rewrite });
        setSaid('Suggestion ready.');
      }
      // 'Try Again' is gone, so focus goes to the field. After 'Proofread' focus stays where it is.
      if (from === 'try-again') field.current?.focus();
    }, 900);
  }

  // Takes away whatever shows above the field, and drops a rewrite that is still being made.
  function clear() {
    clearTimeout(request.current);
    setWorking(null);
    setSuggestion(null);
    setSaid('');
  }

  // An edit to the draft takes the suggestion away: it was made for the old text.
  function change(value: string) {
    setText(value);
    if (suggestion || working) clear();
  }

  // The only way the draft is replaced. Nothing is sent: the person still presses Send.
  function accept(rewrite: string) {
    setText(rewrite);
    clear();
    field.current?.focus();
  }

  function dismiss() {
    clear();
    field.current?.focus();
  }

  function send() {
    // A real app sends the message to the server here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: '2026-11-16T14:40:00Z', text: text.trim() }]);
    setText('');
    clear();
  }

  const empty = text.trim() === '';

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Budget review</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m) => (
            <Message
              key={m.id}
              aria-label={m.from}
              avatar={<UserImage userHandle={m.from} decorative />}
              name={m.from}
              meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" hourCycle="12" timeZone="UTC" />}
            >
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>
          ))}
        </Stack>
        <Composer
          ref={field}
          id="draft-suggestion-message"
          aria-label="Message"
          placeholder="Message the team"
          value={text}
          onChange={change}
          onSubmit={send}
          above={
            suggestion ? (
              <Surface padding="small">
                <Stack gap="medium">
                  {suggestion.state === 'ready' &&
                    (tooLongToDiff(text, suggestion.rewrite) ? (
                      <>
                        <Paragraph size="body2" tone="secondary" measure="none">This draft is too long to mark each change.</Paragraph>
                        {/* With no added or removed word, DiffText shows the rewrite as plain text and keeps its line breaks. */}
                        <DiffText words={[{ kind: 'same', text: suggestion.rewrite }]} label="Suggested text" />
                      </>
                    ) : (
                      // Added words are underlined and removed words are struck through, each with a hidden word.
                      <DiffText words={diffWords(text, suggestion.rewrite)} label="Suggested text" />
                    ))}
                  {suggestion.state === 'unchanged' && <Paragraph size="body2" measure="none">No changes suggested.</Paragraph>}
                  {suggestion.state === 'failed' && <Paragraph size="body2" measure="none">The suggestion could not be made.</Paragraph>}
                  <Cluster gap="small">
                    {suggestion.state === 'ready' && (
                      <Button size="small" type="primary" state="enabled" label="Use Suggestion" onClickButton={() => accept(suggestion.rewrite)} />
                    )}
                    {suggestion.state === 'failed' && (
                      // It keeps its label while it works. While 'Proofread' asks again, it waits.
                      <Button size="small" type="primary" state={working === 'proofread' ? 'disabled' : 'enabled'} label="Try Again" loading={working === 'try-again'} onClickButton={() => ask('try-again')} />
                    )}
                    <Button size="small" type="tertiary" state="enabled" label="Dismiss" onClickButton={dismiss} />
                  </Cluster>
                </Stack>
              </Surface>
            ) : undefined
          }
          tools={
            // It keeps its label and stays focusable while the rewrite is made.
            <Button
              size="small"
              type="tertiary"
              state={empty || working === 'try-again' ? 'disabled' : 'enabled'}
              label="Proofread"
              loading={working === 'proofread'}
              onClickButton={() => ask('proofread')}
            />
          }
        />
        {/* A polite status, on the page before its text is set. */}
        <VisuallyHidden id="draft-suggestion-status" role="status">{said}</VisuallyHidden>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple a text field gets Writing Tools from the system, but only on devices with Apple Intelligence. An app may offer its own 'Proofread' so that everyone has it. Leave Writing Tools on as well. Put 'Proofread' as a text button with the composer's tools. Show the rewrite above the field, inside the composer's box, as a `Text` with added words underlined and removed words struck through, then 'Use Suggestion' as `.odsProminentButton()` and 'Dismiss'. Say the result with `AccessibilityNotification.Announcement`. On Android show the rewrite in a `Card` above the field and mark the words with `TextDecoration.Underline` and `TextDecoration.LineThrough`.
