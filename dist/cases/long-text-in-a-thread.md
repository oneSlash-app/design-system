# Long text in a thread

A message in a thread is very long, or a person pastes a long text into the message box. Either one would push the rest of the thread out of view.

For: an app, an agent

## Do

- Show the first 15 lines of a message that runs past 15, with a link Button 'Show More' under them: `type="textOnly"`, with `aria-expanded`.
- Count lines as line breaks in the text, not lines on screen.
- Change its label to 'Show Less' while the message is open. It is the same Button, so focus stays on it both ways.
- Name the Button for its message with `aria-label`: 'Show more: Notes from the budget meeting…'.
- Put the message back on 'Show Less', and keep its top in view. `Message` takes a ref: call `scrollIntoView({ block: 'nearest' })` on the row.
- Show the agent's newest reply whole, however long it is. It is the answer the person is waiting for.
- Cut between two lines. When line 15 opens a code block, cut before the block.
- Take a paste of 15 lines or more in the `Composer`'s `onPaste`: call `preventDefault()`, and show the text as a `FileChip` in `above`. The field stays as it was, and focus stays in it.
- Name the chip 'Pasted text', with the line count in `meta`: '40 lines'. A second paste makes a second chip, 'Pasted text 2'.
- Pass `onRemove`. The remove button is named for its chip: 'Remove Pasted text 2'.
- Open the text in a small `Modal` when the chip is pressed, in a `CodeBlock` with the chip's name as its `label`. Focus goes into the `Modal`, and back to the chip when it closes.
- Say what the paste added in a `role="status"` part that is on the page before its text is set: 'Pasted text added, 40 lines.'
- Move focus to the next chip when a chip is removed, or to the message box when none is left, as the case 'Attachments' says.
- Pass `canSubmit`, so a pasted text alone can be sent. Send the message with the text attached, and show it as a chip under the sent message that opens the same `Modal`.
- Keep focus in the message box after a send. The chips that waited there are gone.
- Keep the pasted text when a send fails. It stays with the message, wherever the cases 'Attachments' and 'Message that did not send' keep that message.
- Leave a paste of fewer than 15 lines to the browser. It goes into the field.

## Don't

- Do not end the cut on the line that opens a code block.
- Do not drop pasted text when a send fails.
- Do not cut the agent's newest reply.
- Do not show 'Show More' on a message of 15 lines or fewer.
- Do not scroll the page when a message opens. Only 'Show Less' scrolls, and only to bring the top of the message back.
- Do not put a long paste into the field, where it pushes the thread out of view.
- Do not give two chips the same name. Their remove buttons would read the same.

## Option: Long message

Use when: A message in the thread runs past 15 lines.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Markdown`, `Message`, `Paragraph`, `Stack`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Markdown from 'oneslash-design-system/components/markdown';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Row = { id: string; from: string; agent?: boolean; at: string; text: string };

const FENCE = '```';

const thread: Row[] = [
  {
    id: 'm1',
    from: 'Ben Carter',
    at: '2026-11-16T14:31:00Z',
    // 24 lines. Line 15 opens a code block.
    text: [
      'Notes from the budget meeting with finance:',
      '',
      '- Every team sends its numbers by Monday.',
      '- Travel counts toward the team budget this year.',
      '- Software over 5,000 dollars a year needs a note.',
      '- Design is at 62 percent of its plan.',
      '- Product is at 71 percent.',
      '- Support will go over by about 4 percent.',
      '- Sales sends its numbers on Friday.',
      '- Finance is at 88 percent.',
      '- The review is on Monday at 3:00 PM.',
      '- People can join by video.',
      '',
      'Finance works out the last two columns like this:',
      FENCE,
      'percent_of_plan = spent / planned * 100',
      'left = planned - spent',
      FENCE,
      '',
      'Next steps:',
      '',
      '- Ben reads every note before the review.',
      '- Dana adds a chart that compares the two quarters.',
      '- Omar adds the conference trip to the design numbers.',
    ].join('\n'),
  },
  { id: 'm2', from: 'Dana Lee', at: '2026-11-16T14:36:00Z', text: 'Acme Agent, list every team against its plan, and what is still open before the review.' },
  {
    id: 'm3',
    from: 'Acme Agent',
    agent: true,
    at: '2026-11-16T14:37:00Z',
    // 20 lines, and never cut: it is the agent's newest reply, the answer the person is waiting for.
    text: [
      'Here is every team against its plan:',
      '',
      '- Design: 62 percent',
      '- Product: 71 percent',
      '- Support: 104 percent',
      '- Sales: 79 percent',
      '- Finance: 88 percent',
      '',
      'Still open before the review:',
      '',
      '1. Support has not said why it is over its plan.',
      '2. Sales has no note for its new software.',
      '3. Design has not added the conference trip.',
      '4. Nobody has checked the travel numbers since July.',
      '5. The chart that compares the two quarters is missing.',
      '6. Legal has not sent any numbers.',
      '',
      'Support is the only team over its plan. Its two hires in October explain most of it.',
      '',
      'I read the numbers from the budget sheet as it was at 2:36 PM.',
    ].join('\n'),
  },
];

const MAX_LINES = 15;

// The first 15 lines of a message that runs past 15, or null for a message that is shown whole.
function firstLines(text: string) {
  const lines = text.split('\n');
  if (lines.length <= MAX_LINES) return null;
  const kept = lines.slice(0, MAX_LINES);
  // The cut never ends on the line that opens a code block: when line 15 opens a block, the cut moves to before it.
  const open = kept.filter((line) => line.startsWith(FENCE)).length % 2 === 1;
  if (open && kept[kept.length - 1].startsWith(FENCE)) kept.pop();
  return kept.join('\n').trimEnd();
}

// The start of a message, cut at a word, for the name of its Button.
const firstWords = (text: string) => {
  const line = text.split('\n')[0];
  return line.length > 32 ? `${line.slice(0, 32).replace(/\s+\S*$/, '')}…` : line;
};

// The agent's newest reply is never cut. An older reply from the agent is cut like any other message.
const newestFromAgent = [...thread].reverse().find((m) => m.agent)?.id;

export default function LongTextInAThreadLongMessage() {
  // The long messages that are open. They start cut.
  const [opened, setOpened] = useState<string[]>([]);
  const rows = useRef<Record<string, HTMLElement | null>>({});
  // The message that 'Show Less' has just put back.
  const closed = useRef<string | null>(null);

  // After 'Show Less' the message is short again and its top may be above the window. This brings the top back
  // into view. It does nothing when the whole message is already in view.
  useEffect(() => {
    if (!closed.current) return;
    rows.current[closed.current]?.scrollIntoView({ block: 'nearest' });
    closed.current = null;
  });

  function toggle(id: string) {
    const open = opened.includes(id);
    if (open) closed.current = id;
    setOpened((ids) => (open ? ids.filter((x) => x !== id) : [...ids, id]));
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Budget review</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m) => {
            const preview = m.id === newestFromAgent ? null : firstLines(m.text);
            const open = opened.includes(m.id);
            return (
              <Message
                key={m.id}
                ref={(el) => {
                  rows.current[m.id] = el;
                }}
                aria-label={m.agent ? `${m.from}, agent` : m.from}
                avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot} decorative /> : <UserImage userHandle={m.from} decorative />}
                name={m.from}
                meta={
                  <>
                    {m.agent && <Tag variant="contained" size="small" label="Agent" />}
                    <TimeStamp createdAt={m.at} dateFormat="absolute" data="time" hourCycle="12" timeZone="UTC" />
                    {m.agent && <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>}
                  </>
                }
              >
                <Stack gap="small">
                  <Markdown id={`long-text-in-a-thread-${m.id}`} text={preview !== null && !open ? preview : m.text} />
                  {preview !== null && (
                    <Cluster>
                      {/* One Button for both ways, so focus stays on it. Its name says which message it opens. */}
                      <Button
                        size="small"
                        type="textOnly"
                        state="enabled"
                        label={open ? 'Show Less' : 'Show More'}
                        aria-label={`${open ? 'Show less' : 'Show more'}: ${firstWords(m.text)}`}
                        aria-expanded={open}
                        onClickButton={() => toggle(m.id)}
                      />
                    </Cluster>
                  )}
                </Stack>
              </Message>
            );
          })}
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: Long paste

Use when: A person pastes 15 lines or more into the composer.

Uses: `Button`, `Center`, `Cluster`, `CodeBlock`, `Composer`, `FileChip`, `Heading`, `Message`, `Modal`, `Paragraph`, `Stack`, `TimeStamp`, `UserImage`, `VisuallyHidden`

```tsx
'use client';
import { useRef, useState } from 'react';
import type { ClipboardEvent } from 'react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import FileChip from 'oneslash-design-system/components/fileChip';
import Modal from 'oneslash-design-system/components/modal';
import CodeBlock from 'oneslash-design-system/components/codeBlock';
import Button from 'oneslash-design-system/components/button';
import VisuallyHidden from 'oneslash-design-system/components/visuallyHidden';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

// A paste of this many lines or more becomes a chip. A shorter paste goes into the field as usual.
const LONG_PASTE = 15;

// One pasted text: a chip while it waits, and an attachment once it is sent. `number` tells two chips apart.
type Pasted = { id: string; number: number; text: string; lines: number };
type Row = { id: string; from: string; at: string; text: string; pasted?: Pasted[] };

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: '2026-11-16T14:31:00Z', text: 'Can someone paste the numbers from the finance export?' },
  { id: 'm2', from: 'Omar Reyes', at: '2026-11-16T14:36:00Z', text: 'Dana has the file.' },
];

// Made-up rows of an export: one heading line and 39 rows, 40 lines in all.
const teams = ['Design', 'Product', 'Support', 'Sales', 'Finance', 'Legal', 'People', 'Marketing', 'Data', 'Security', 'Platform', 'Mobile', 'Web'];
const months = ['Aug', 'Sep', 'Oct'];
const exportText = [
  'team,month,planned,spent',
  ...teams.flatMap((team, t) =>
    months.map((month, m) => {
      const planned = 20000 + t * 1500;
      return `${team},${month},${planned},${Math.round(planned * (0.6 + ((t * 3 + m) % 5) * 0.08))}`;
    }),
  ),
].join('\n');

// The example opens with one pasted text waiting, as if Dana had just pasted the export.
const firstChips: Pasted[] = [{ id: 'p1', number: 1, text: exportText, lines: exportText.split('\n').length }];

// A line break at the very end is not a line of its own.
const countLines = (text: string) => text.replace(/\r?\n$/, '').split(/\r?\n/).length;

// The first chip is 'Pasted text'. A second one is 'Pasted text 2', so the two differ by name, and so do their remove buttons.
const nameOf = (p: Pasted) => (p.number === 1 ? 'Pasted text' : `Pasted text ${p.number}`);
const metaOf = (p: Pasted) => `${p.lines} lines`;

export default function LongTextInAThreadLongPaste() {
  const [thread, setThread] = useState(firstThread);
  const [text, setText] = useState('');
  const [chips, setChips] = useState(firstChips);
  // The pasted text that the Modal shows. It stays set while the Modal closes, so the Modal does not go empty.
  const [viewed, setViewed] = useState<Pasted | null>(null);
  const [viewing, setViewing] = useState(false);
  // What a screen reader hears when a paste becomes a chip.
  const [said, setSaid] = useState('');
  const made = useRef(firstChips.length);
  const field = useRef<HTMLTextAreaElement>(null);

  // A long paste is taken from the field and becomes a chip. A short one is left to the browser.
  function paste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const pasted = event.clipboardData.getData('text/plain');
    const lines = countLines(pasted);
    if (lines < LONG_PASTE) return;
    event.preventDefault();
    made.current += 1;
    const chip: Pasted = { id: `p${made.current}`, number: Math.max(0, ...chips.map((c) => c.number)) + 1, text: pasted, lines };
    setChips((list) => [...list, chip]);
    setSaid(`${nameOf(chip)} added, ${metaOf(chip)}.`);
  }

  // The chip that had focus is gone. Focus goes to the next chip, or to the one before when it was the last, or
  // to the message box when none is left. FileChip takes no ref, so the next chip is found by its name.
  function remove(id: string) {
    const at = chips.findIndex((c) => c.id === id);
    const next = chips[at + 1] ?? chips[at - 1];
    const nextChip = next && field.current?.parentElement?.querySelector<HTMLElement>(`button[aria-label="${nameOf(next)}, ${metaOf(next)}"]`);
    (nextChip || field.current)?.focus();
    setChips((list) => list.filter((c) => c.id !== id));
    setSaid('');
  }

  function view(p: Pasted) {
    setViewed(p);
    setViewing(true);
  }

  function send() {
    // A real app sends the message to the server here and shows it at once, with the pasted text attached.
    // If the send fails, the message waits in the thread with its chips, as the case 'Message that did not send' says.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: '2026-11-16T14:40:00Z', text: text.trim(), pasted: chips }]);
    setText('');
    setChips([]);
    setSaid('');
  }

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
              footer={
                m.pasted && m.pasted.length > 0 ? (
                  <Cluster gap="small">
                    {m.pasted.map((p) => (
                      // A sent pasted text opens when its chip is pressed.
                      <FileChip key={p.id} kind="TXT" name={nameOf(p)} meta={metaOf(p)} onClick={() => view(p)} />
                    ))}
                  </Cluster>
                ) : undefined
              }
            >
              {m.text && <Paragraph measure="none">{m.text}</Paragraph>}
            </Message>
          ))}
        </Stack>
        <Composer
          ref={field}
          id="long-text-in-a-thread-message"
          aria-label="Message"
          placeholder="Message the team"
          value={text}
          onChange={setText}
          onSubmit={send}
          onPaste={paste}
          // A pasted text alone can be sent.
          canSubmit={text.trim() !== '' || chips.length > 0}
          above={
            chips.length > 0 ? (
              <Cluster gap="small">
                {chips.map((p) => (
                  // A press on the chip opens the text. The remove button is named for its chip: 'Remove Pasted text 2'.
                  <FileChip key={p.id} kind="TXT" name={nameOf(p)} meta={metaOf(p)} onClick={() => view(p)} onRemove={() => remove(p.id)} />
                ))}
              </Cluster>
            ) : undefined
          }
        />
        {/* A polite status, on the page before its text is set. */}
        <VisuallyHidden id="long-text-in-a-thread-status" role="status">{said}</VisuallyHidden>
      </Stack>
      {/* Closing the Modal gives focus back to the chip that opened it. */}
      <Modal
        isOpen={viewing}
        size="small"
        title={viewed ? nameOf(viewed) : undefined}
        secondTitle={viewed ? metaOf(viewed) : undefined}
        onClose={() => setViewing(false)}
        actions={<Button size="small" type="tertiary" state="enabled" label="Close" onClickButton={() => setViewing(false)} />}
      >
        {viewed && <CodeBlock id="long-text-in-a-thread-pasted" label={nameOf(viewed)} code={viewed.text} maxRows={12} framed />}
      </Modal>
    </Center>
  );
}
```

## Native

On Apple `lineLimit(15)` and on Android `maxLines = 15` count lines on screen, so a native app cuts a long message by lines on screen. Put a 'Show More' `Button` under it. On Android show a long paste as an `InputChip` above the field. On Apple the system field takes the paste as it is.
