# Command list

A person types / at the start of the message box to run a command.

**Not built yet:** Scindo on the web builds its list from buttons, so a screen reader in the field does not hear which command is highlighted. Both Scindo apps run a command with no argument as soon as it is picked.

## Do

- Open the list when the text starts with /. A bare / opens it, each letter after it narrows it, and a space closes it.
- Show at most 8 commands. Typing more letters finds the rest.
- Build it as a combobox. The text area gets `role="combobox"`, `aria-expanded`, `aria-controls` and `aria-activedescendant`, and the list in `above` is a `Menu role="listbox"` of `MenuItem role="option"` rows with `isActive` and `aria-selected`.
- Show each command with one line on what it does, and the argument it takes, such as '[topic]'. A menu row has no code font yet, so the command is plain text.
- Keep focus in the message box while the list is open, so the person keeps typing.
- Use the same keys as the case 'Mention list': the arrows move, Enter or Tab picks, Escape closes.
- Leave Enter and the arrow keys to an input method while it is still composing, such as for Korean or Japanese.
- Close the list when the caret moves out of the command being typed, and when focus leaves the message box.
- Check the word at the caret again on Enter or Tab, and pick only if a command still matches. Shift+Tab picks nothing.
- Put the command and a space in place of the '/word' before the caret, and keep the text after it.
- Put the caret after that space, so the person can type the argument.
- Run the command when the person sends it. Every command works this way, even one that takes no argument.
- Close the list when no command matches.

## Don't

- Do not move focus into the list. The person keeps typing in the field.
- Do not run a command on the Enter that picks it.
- Do not show an empty list.
- Do not open the list for a / in the middle of the text.

## Example: List in the composer

Uses: `Center`, `Composer`, `Heading`, `Menu`, `MenuItem`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState, type KeyboardEvent, type SyntheticEvent } from 'react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

type Command = { name: string; does: string; argument?: string };
const commands: Command[] = [
  { name: 'plan', does: 'Ask the agent for a plan before it acts' },
  { name: 'summarize', does: 'Sum up this thread', argument: '[topic]' },
  { name: 'remind', does: 'Set a reminder for this thread', argument: '[time]' },
  { name: 'status', does: 'Show what the agent is working on' },
];

const listId = 'slash-command-list-commands';
// The list shows at most this many commands; typing more letters narrows it.
const MAX_MATCHES = 8;
const optionId = (c: Command) => `slash-command-list-option-${c.name}`;

type Row = { id: string; from: string; at: Date; text: string; command?: boolean };

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The pricing page is live.' },
  { id: 'm2', from: 'Omar Reyes', at: new Date('2025-01-15T11:42:00Z'), text: 'I missed the morning. What did we decide?' },
];

// Opens with a / typed, so the list shows every command.
const firstText = '/';

// The word after a / at the start of the text before the caret, or null once there is a space or no /.
function commandQuery(before: string) {
  const match = before.match(/^\/(\S*)$/);
  return match ? match[1] : null;
}

// The query for where the caret is now.
function queryAtCaret(field: HTMLTextAreaElement) {
  return commandQuery(field.value.slice(0, field.selectionStart ?? field.value.length));
}

const matches = (query: string) => commands.filter((c) => c.name.startsWith(query.toLowerCase())).slice(0, MAX_MATCHES);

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
    const at = field.current?.selectionStart ?? value.length;
    setQuery(commandQuery(value.slice(0, at)));
    setActive(0);
  }

  // The caret moved (an arrow key, a click, Home or End): the list follows the word at the caret, and
  // closes when the caret leaves it.
  function caretMoved(e: SyntheticEvent<HTMLTextAreaElement>) {
    const next = queryAtCaret(e.currentTarget);
    if (next === query) return;
    setQuery(next);
    setActive(0);
  }

  // Puts '/name ' in place of the '/word' before the caret and keeps the text after it. The caret goes
  // after the space, so the person can type the argument. Nothing runs yet.
  function pick(c: Command) {
    const at = field.current?.selectionStart ?? text.length;
    const insert = `/${c.name} `;
    // One space between the command and what follows, not two.
    const after = text.slice(at).replace(/^ /, '');
    setText(insert + after);
    setQuery(null);
    setCaret(insert.length);
  }

  // While the list is open it takes the arrows, Enter, Tab and Escape, so Enter picks instead of sending.
  function keyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // An input method (Korean, Japanese, Chinese) uses Enter and the arrows while it composes: leave them to it.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter' || (e.key === 'Tab' && !e.shiftKey)) {
      // Check the word at the caret again before taking the key. If nothing matches now, the list
      // closes and the key does what it always does: Enter sends, Tab moves on. Shift+Tab is never a pick.
      const now = queryAtCaret(e.currentTarget);
      const found = now === null ? [] : matches(now);
      if (found.length === 0) {
        setQuery(null);
        return;
      }
      e.preventDefault();
      pick(found[now === query ? Math.min(active, found.length - 1) : 0]);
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
          onSelect={caretMoved}
          // A press on a row keeps focus in the field, so this runs only when focus leaves for good.
          onBlur={() => setQuery(null)}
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
                    aria-selected={i === active}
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
```

## Native

On Apple the list shows above the field with the command, what it does and, when it takes an argument, its usage. Escape closes the list on a Mac.

Seen in: Scindo.
