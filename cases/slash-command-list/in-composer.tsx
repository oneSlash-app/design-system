'use client';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import { Center, Stack } from '../../components/layout';

// A real app reads this from the session.
const me = 'Ben Carter';

type Command = { name: string; does: string; argument?: string };
const commands: Command[] = [
  { name: 'plan', does: 'Ask the agent for a plan before it acts' },
  { name: 'summarize', does: 'Sum up this thread', argument: '[topic]' },
  { name: 'remind', does: 'Set a reminder for this thread', argument: '[time]' },
  { name: 'status', does: 'Show what the agent is working on' },
];

const listId = 'slash-command-list-commands';
const optionId = (c: Command) => `slash-command-list-option-${c.name}`;

type Row = { id: string; from: string; at: Date; text: string; command?: boolean };

const firstThread: Row[] = [
  { id: 'm1', from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'The pricing page is live.' },
  { id: 'm2', from: 'Omar Haddad', at: new Date('2025-01-15T11:42:00Z'), text: 'I missed the morning. What did we decide?' },
];

// Opens with a / typed, so the list shows every command.
const firstText = '/';

// The word after a / at the start of the text, or null once there is a space or no /.
function commandQuery(value: string) {
  const match = value.match(/^\/(\S*)$/);
  return match ? match[1] : null;
}

const matches = (query: string) => commands.filter((c) => c.name.startsWith(query.toLowerCase()));

export default function SlashCommandListInComposer() {
  const [thread, setThread] = useState(firstThread);
  const [text, setText] = useState(firstText);
  const [query, setQuery] = useState<string | null>(commandQuery(firstText));
  const [active, setActive] = useState(0);
  // Where the caret goes after a pick; the effect below puts it there once the new text is in the field.
  const [caret, setCaret] = useState<number | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  const results = query === null ? [] : matches(query);
  // No match: the list closes.
  const open = results.length > 0;

  // The field opens with the caret at the end, after the /.
  useEffect(() => {
    const end = field.current?.value.length ?? 0;
    field.current?.setSelectionRange(end, end);
  }, []);

  useEffect(() => {
    if (caret === null || !field.current) return;
    field.current.focus();
    field.current.setSelectionRange(caret, caret);
    setCaret(null);
  }, [caret]);

  function change(value: string) {
    setText(value);
    setQuery(commandQuery(value));
    setActive(0);
  }

  // Puts '/name ' in the field with the caret at the end, so the person can type the argument. Nothing runs yet.
  function pick(c: Command) {
    const value = `/${c.name} `;
    setText(value);
    setQuery(null);
    setCaret(value.length);
  }

  // While the list is open it takes the arrows, Enter, Tab and Escape, so Enter picks instead of sending.
  function keyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' || e.key === 'Tab') {
      e.preventDefault();
      pick(results[active]);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      setQuery(null);
    }
  }

  // A real app runs the command here. This one shows it in the thread.
  function send() {
    const value = text.trim();
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), text: value, command: value.startsWith('/') }]);
    setText('');
    setQuery(null);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m) => (
            <Message
              key={m.id}
              aria-label={m.from}
              avatar={<UserImage userHandle={m.from} decorative />}
              name={m.from}
              meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
            >
              <Paragraph measure="none" mono={m.command}>{m.text}</Paragraph>
            </Message>
          ))}
        </Stack>
        <Composer
          ref={field}
          id="slash-command-list-message"
          aria-label="Message"
          placeholder="Message the team, or type / for commands"
          value={text}
          onChange={change}
          onSubmit={send}
          onKeyDown={keyDown}
          // Focus stays in the field; the field points at the list and at the highlighted row.
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-activedescendant={open ? optionId(results[active]) : undefined}
          above={
            open ? (
              <Menu role="listbox" id={listId} aria-label="Commands" width={400}>
                {results.map((c, i) => (
                  <MenuItem
                    key={c.name}
                    id={optionId(c)}
                    role="option"
                    tabIndex={-1}
                    isActive={i === active}
                    size="small"
                    iconName="SquareSlash"
                    // MenuItem has no mono label, so the command is plain text.
                    label={`/${c.name}`}
                    secondLabel={c.does}
                    tag={c.argument ? { label: c.argument, variant: 'textOnly' } : undefined}
                    onClick={() => pick(c)}
                  />
                ))}
              </Menu>
            ) : undefined
          }
        />
      </Stack>
    </Center>
  );
}
