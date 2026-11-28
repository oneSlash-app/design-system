# Mention list

A person types @ in the message box to name someone, or the agent.

**Not built yet:** Scindo on the web builds its list from buttons, so a screen reader in the field does not hear which name is highlighted. It shows no 'Agent' tag on the agent's row.

## Do

- Open the list when the text before the caret ends in @ and a word, and filter it as the person types.
- Show it in the Composer's `above` slot: `<Menu role="listbox" id="…" aria-label="People and agents">` of `MenuItem`s with `role="option"`, an `id` and `tabIndex={-1}`.
- Show each person's avatar and name. Pass the avatar as `icon={<UserImage … decorative />}`, since a person may have no picture.
- Put the agent first, with its icon avatar and an 'Agent' tag, as the rule 'An agent says what it is' says.
- Keep focus in the text area. Give it `role="combobox"`, `aria-expanded`, `aria-controls` with the list's id, and `aria-activedescendant` with the highlighted row's id.
- Move the highlight with the arrow keys and mark it with `isActive`. Enter or Tab picks it, and Escape closes the list.
- Take those keys in `onKeyDown` with `preventDefault()` while the list is open, so Enter picks instead of sending. For Escape also call `stopPropagation()`.
- Put the name in at the caret with a space after it, and put the caret after the space.
- Close the list when no name matches.
- Leave out the person who is typing.

## Don't

- Do not move focus into the list. The person keeps typing in the field.
- Do not send the message on the Enter that picks a name.
- Do not show an empty list.
- Do not show the agent with a photo or an initial.

## Example: List in the composer

Uses: `Center`, `Composer`, `Heading`, `Menu`, `MenuItem`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the session and the workspace.
const me = 'Ben Carter';
type Member = { id: string; name: string; agent?: boolean };
// The agent comes first.
const members: Member[] = [
  { id: 'acme-agent', name: 'Acme Agent', agent: true },
  { id: 'dana-lee', name: 'Dana Lee' },
  { id: 'daniel-kim', name: 'Daniel Kim' },
  { id: 'omar-haddad', name: 'Omar Haddad' },
  { id: 'priya-shah', name: 'Priya Shah' },
];

const listId = 'mention-list-suggestions';
const optionId = (m: Member) => `mention-list-option-${m.id}`;

type Row = { id: string; from: string; at: Date; text: string };

const firstThread: Row[] = [
  { id: 'm1', from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'The pricing page is live.' },
  { id: 'm2', from: 'Omar Haddad', at: new Date('2025-01-15T11:42:00Z'), text: 'Who checks the links before we announce it?' },
];

// Opens with the person part-way through a mention, so the list shows.
const firstText = 'Can you check the links, @';

// The word after the @ that ends the text before the caret, or null when there is none.
function mentionQuery(before: string) {
  const match = before.match(/@(\w*)$/);
  return match ? match[1] : null;
}

// Names with a word that starts with what was typed. The person typing is left out.
function matches(query: string) {
  const q = query.toLowerCase();
  return members.filter((m) => m.name !== me && m.name.toLowerCase().split(' ').some((w) => w.startsWith(q)));
}

export default function MentionListInComposer() {
  const [thread, setThread] = useState(firstThread);
  const [text, setText] = useState(firstText);
  const [query, setQuery] = useState<string | null>(mentionQuery(firstText));
  const [active, setActive] = useState(0);
  // Where the caret goes after a pick; the effect below puts it there once the new text is in the field.
  const [caret, setCaret] = useState<number | null>(null);
  const field = useRef<HTMLTextAreaElement>(null);

  const results = query === null ? [] : matches(query);
  // No match: the list closes.
  const open = results.length > 0;

  // The field opens with the caret at the end, after the @.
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
    setQuery(mentionQuery(value.slice(0, at)));
    setActive(0);
  }

  // Puts '@Name ' in place of the @ and the word typed so far, and the caret after the space.
  function pick(m: Member) {
    const at = field.current?.selectionStart ?? text.length;
    const before = text.slice(0, at);
    const start = before.lastIndexOf('@');
    if (start < 0) return;
    const inserted = `@${m.name} `;
    setText(before.slice(0, start) + inserted + text.slice(at));
    setQuery(null);
    setCaret(start + inserted.length);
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

  function send() {
    // A real app sends the message to the server here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), text: text.trim() }]);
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
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>
          ))}
        </Stack>
        <Composer
          ref={field}
          id="mention-list-message"
          aria-label="Message"
          placeholder="Message the team"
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
              <Menu role="listbox" id={listId} aria-label="People and agents" width={280}>
                {results.map((m, i) => (
                  <MenuItem
                    key={m.id}
                    id={optionId(m)}
                    role="option"
                    tabIndex={-1}
                    isActive={i === active}
                    size="small"
                    // A person may have no picture, so the avatar goes in icon: UserImage shows the initial.
                    icon={m.agent ? <UserImage userHandle={m.name} icon={Bot} size={20} decorative /> : <UserImage userHandle={m.name} size={20} decorative />}
                    label={m.name}
                    tag={m.agent ? { label: 'Agent' } : undefined}
                    onClick={() => pick(m)}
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

On Apple the list shows above the field, the agent with a sparkles icon and people with a person icon. A name is picked with a click or a tap.

Seen in: Scindo.
