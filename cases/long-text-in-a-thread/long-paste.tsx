'use client';
import { useRef, useState } from 'react';
import type { ClipboardEvent } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import FileChip from '../../components/fileChip';
import Modal from '../../components/modal';
import CodeBlock from '../../components/codeBlock';
import Button from '../../components/button';
import VisuallyHidden from '../../components/visuallyHidden';
import { Center, Cluster, Stack } from '../../components/layout';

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
