'use client';
import { useEffect, useRef, useState } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import Surface from '../../components/surface';
import DiffText, { diffWords } from '../../components/diffText';
import Button from '../../components/button';
import VisuallyHidden from '../../components/visuallyHidden';
import { Center, Cluster, Stack } from '../../components/layout';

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
// and the whole rewrite as added, which tells the person nothing.
const pieces = (text: string) => text.split(/(\s+)/).filter((piece) => piece !== '').length;
const tooLongToCompare = (draft: string, rewrite: string) => pieces(draft) > 2000 || pieces(rewrite) > 2000;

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
                    (tooLongToCompare(text, suggestion.rewrite) ? (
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
