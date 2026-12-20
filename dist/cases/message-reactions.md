# Reactions

People answer a message with an emoji instead of a reply.

For: an app

## Do

- Put the reactions in the Message's `footer`: a `Cluster` of `Tag`s, then a small 'Add reaction' `IconButton`.
- Label each chip with the emoji and the count, such as '👍 3', and give it `state="selected"` when the person reacted with it.
- Name the emoji in words in the chip's `aria-label`: 'Thumbs up, 3 reactions'. The chip's `aria-pressed` says whether the person reacted.
- Wrap each chip in a `Tooltip` that names who reacted, with the person last: 'Omar and you'.
- Add or remove the reaction when the chip is pressed, and change the count at once.
- Name the 'Add reaction' button after the row: 'Add reaction to message from Dana Lee'.
- Open the quick pick from 'Add reaction': `<Popover returnFocus>` around `<Menu navigable aria-label="Add reaction">`, one `MenuItem` per emoji, named in words.
- Mark the emoji the person already used with an 'Added' tag. Picking it again removes it.
- Close the quick pick when an emoji is picked. Focus goes back to the button that opened it.
- Move focus to the 'Add reaction' button when the chip that had it disappears, because its count reached 0.
- Use `quick-pick` when six emoji cover most reactions, and `picker` when people use many. Both name each emoji in words.
- Open the picker from 'Add reaction' in a `<Popover returnFocus aria-label="Pick a reaction">` around `EmojiPicker`. Pass the person's emoji as `selected`, so they show pressed. A pick adds or removes the reaction and closes the Popover.

## Don't

- Do not show a chip with a count of 0.
- Do not name a chip by its emoji alone. A screen reader may read it differently, or not at all.
- Do not wait for the server before the count changes.
- Do not open the quick pick on hover. Open it on a press.

## Option: Reaction chips

Use when: A message has reactions: each emoji shows under it with its count.

Uses: `Center`, `Cluster`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Stack`, `Tag`, `TimeStamp`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { SmilePlus } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Tag from 'oneslash-design-system/components/tag';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

// Each emoji's name in words, for its aria-label.
const emojiNames: Record<string, string> = { '👍': 'Thumbs up', '❤️': 'Heart', '🎉': 'Party popper' };

type Reaction = { emoji: string; by: string[] };
type Row = { id: string; from: string; at: Date; text: string; reactions: Reaction[] };

const firstThread: Row[] = [
  {
    id: 'm1',
    from: 'Ben Carter',
    at: new Date('2025-01-15T11:40:00Z'),
    text: 'The pricing page is live.',
    reactions: [
      { emoji: '👍', by: ['Omar Reyes', me] },
      { emoji: '🎉', by: ['Omar Reyes'] },
    ],
  },
  { id: 'm2', from: 'Omar Reyes', at: new Date('2025-01-15T11:42:00Z'), text: 'Nice work. I will share it with the sales team.', reactions: [] },
];

const firstName = (name: string) => name.split(' ')[0];

// 'Omar and you': other people by first name, the person last.
function whoReacted(by: string[]) {
  const names = [...by.filter((n) => n !== me).map(firstName), ...(by.includes(me) ? ['you'] : [])];
  if (names.length === 1) return names[0] === 'you' ? 'You' : names[0];
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

// 'Thumbs up, 3 reactions'. The chip's aria-pressed says whether the person reacted.
function chipName(r: Reaction) {
  const count = `${r.by.length} ${r.by.length === 1 ? 'reaction' : 'reactions'}`;
  return `${emojiNames[r.emoji]}, ${count}`;
}

export default function MessageReactionsChips() {
  const [thread, setThread] = useState(firstThread);
  // Each row's 'Add reaction' button by row id. When the chip that had focus goes away, focus goes there.
  const addButtons = useRef<Record<string, HTMLButtonElement | HTMLAnchorElement | null>>({});
  const focusAdd = useRef<string | null>(null);

  useEffect(() => {
    if (!focusAdd.current) return;
    addButtons.current[focusAdd.current]?.focus();
    focusAdd.current = null;
  });

  // The count changes at once. A real app sends the change to the server and puts it back if that fails.
  function toggle(rowId: string, emoji: string) {
    const row = thread.find((m) => m.id === rowId);
    const chip = row?.reactions.find((r) => r.emoji === emoji);
    // The person's reaction was the last one, so the chip goes away.
    if (chip && chip.by.length === 1 && chip.by[0] === me) focusAdd.current = rowId;
    setThread((rows) =>
      rows.map((m) => {
        if (m.id !== rowId) return m;
        const has = m.reactions.find((r) => r.emoji === emoji);
        const reactions = has
          ? m.reactions.map((r) =>
              r.emoji !== emoji ? r : { ...r, by: r.by.includes(me) ? r.by.filter((n) => n !== me) : [...r.by, me] },
            )
          : [...m.reactions, { emoji, by: [me] }];
        // A chip with no reactions left goes away.
        return { ...m, reactions: reactions.filter((r) => r.by.length > 0) };
      }),
    );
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
              footer={
                <Cluster gap="small">
                  {m.reactions.map((r) => (
                    <Tooltip key={r.emoji} title={whoReacted(r.by)}>
                      <Tag
                        variant="contained"
                        size="small"
                        state={r.by.includes(me) ? 'selected' : 'enabled'}
                        label={`${r.emoji} ${r.by.length}`}
                        aria-label={chipName(r)}
                        onClick={() => toggle(m.id, r.emoji)}
                      />
                    </Tooltip>
                  ))}
                  {/* A real app opens the quick pick here, as the option 'Quick pick' shows; this one adds a heart. */}
                  <Tooltip title="Add reaction">
                    <IconButton
                      color="iconOnly"
                      state="enabled"
                      size="small"
                      ref={(el) => { addButtons.current[m.id] = el; }}
                      icon={SmilePlus}
                      ariaLabel={`Add reaction to message from ${m.from}`}
                      onClick={() => {
                        if (!m.reactions.some((r) => r.emoji === '❤️' && r.by.includes(me))) toggle(m.id, '❤️');
                      }}
                    />
                  </Tooltip>
                </Cluster>
              }
            >
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>
          ))}
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: Quick pick

Use when: A person adds a reaction from the six emoji people use most.

Uses: `Center`, `Cluster`, `Heading`, `IconButton`, `Menu`, `MenuItem`, `Message`, `Paragraph`, `Popover`, `Stack`, `Tag`, `TimeStamp`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { SmilePlus } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Tag from 'oneslash-design-system/components/tag';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

// The six emoji people use most, each named in words.
const quickEmoji = [
  { emoji: '👍', name: 'Thumbs up' },
  { emoji: '❤️', name: 'Heart' },
  { emoji: '😂', name: 'Tears of joy' },
  { emoji: '🎉', name: 'Party popper' },
  { emoji: '👀', name: 'Eyes' },
  { emoji: '🚀', name: 'Rocket' },
];
const emojiName = (emoji: string) => quickEmoji.find((q) => q.emoji === emoji)?.name ?? emoji;

type Reaction = { emoji: string; by: string[] };
type Row = { id: string; from: string; at: Date; text: string; reactions: Reaction[] };

const firstThread: Row[] = [
  {
    id: 'm1',
    from: 'Ben Carter',
    at: new Date('2025-01-15T11:40:00Z'),
    text: 'The pricing page is live.',
    reactions: [{ emoji: '👍', by: ['Omar Reyes', me] }],
  },
  { id: 'm2', from: 'Omar Reyes', at: new Date('2025-01-15T11:42:00Z'), text: 'Nice work. I will share it with the sales team.', reactions: [] },
];

const firstName = (name: string) => name.split(' ')[0];

// 'Omar and you': other people by first name, the person last.
function whoReacted(by: string[]) {
  const names = [...by.filter((n) => n !== me).map(firstName), ...(by.includes(me) ? ['you'] : [])];
  if (names.length === 1) return names[0] === 'you' ? 'You' : names[0];
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

// 'Thumbs up, 3 reactions'. The chip's aria-pressed says whether the person reacted.
function chipName(r: Reaction) {
  const count = `${r.by.length} ${r.by.length === 1 ? 'reaction' : 'reactions'}`;
  return `${emojiName(r.emoji)}, ${count}`;
}

export default function MessageReactionsQuickPick() {
  const [thread, setThread] = useState(firstThread);
  // Each row's 'Add reaction' button by row id. When the chip that had focus goes away, focus goes there.
  const addButtons = useRef<Record<string, HTMLButtonElement | HTMLAnchorElement | null>>({});
  const focusAdd = useRef<string | null>(null);

  useEffect(() => {
    if (!focusAdd.current) return;
    addButtons.current[focusAdd.current]?.focus();
    focusAdd.current = null;
  });
  // The row whose quick pick is open, and the button it opens from. Both stay set while it fades out.
  const [pickRow, setPickRow] = useState<Row | null>(null);
  const [pickAnchor, setPickAnchor] = useState<HTMLElement | null>(null);
  const [pickOpen, setPickOpen] = useState(false);

  // The count changes at once. A real app sends the change to the server and puts it back if that fails.
  function toggle(rowId: string, emoji: string) {
    const row = thread.find((m) => m.id === rowId);
    const chip = row?.reactions.find((r) => r.emoji === emoji);
    // The person's reaction was the last one, so the chip goes away.
    if (chip && chip.by.length === 1 && chip.by[0] === me) focusAdd.current = rowId;
    setThread((rows) =>
      rows.map((m) => {
        if (m.id !== rowId) return m;
        const has = m.reactions.find((r) => r.emoji === emoji);
        const reactions = has
          ? m.reactions.map((r) =>
              r.emoji !== emoji ? r : { ...r, by: r.by.includes(me) ? r.by.filter((n) => n !== me) : [...r.by, me] },
            )
          : [...m.reactions, { emoji, by: [me] }];
        // A chip with no reactions left goes away.
        return { ...m, reactions: reactions.filter((r) => r.by.length > 0) };
      }),
    );
  }

  function openPick(m: Row, anchor: HTMLElement) {
    if (pickOpen && pickRow?.id === m.id) {
      setPickOpen(false);
      return;
    }
    setPickRow(m);
    setPickAnchor(anchor);
    setPickOpen(true);
  }

  // Escape, a click outside and a pick close it. Popover's returnFocus gives focus back to 'Add reaction'.
  function closePick() {
    setPickOpen(false);
  }

  function pick(emoji: string) {
    if (!pickRow) return;
    closePick();
    toggle(pickRow.id, emoji);
  }

  // The open row, read from the thread so the quick pick shows its reactions as they are now.
  const openRow = thread.find((m) => m.id === pickRow?.id);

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
              footer={
                <Cluster gap="small">
                  {m.reactions.map((r) => (
                    <Tooltip key={r.emoji} title={whoReacted(r.by)}>
                      <Tag
                        variant="contained"
                        size="small"
                        state={r.by.includes(me) ? 'selected' : 'enabled'}
                        label={`${r.emoji} ${r.by.length}`}
                        aria-label={chipName(r)}
                        onClick={() => toggle(m.id, r.emoji)}
                      />
                    </Tooltip>
                  ))}
                  <Tooltip title="Add reaction">
                    <IconButton
                      color="iconOnly"
                      state={pickOpen && pickRow?.id === m.id ? 'selected' : 'enabled'}
                      size="small"
                      ref={(el) => { addButtons.current[m.id] = el; }}
                      icon={SmilePlus}
                      ariaLabel={`Add reaction to message from ${m.from}`}
                      aria-haspopup="menu"
                      aria-expanded={pickOpen && pickRow?.id === m.id}
                      onClick={(e: { currentTarget: HTMLElement }) => openPick(m, e.currentTarget)}
                    />
                  </Tooltip>
                </Cluster>
              }
            >
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>
          ))}
        </Stack>
      </Stack>
      {/* A navigable Menu focuses its first item and takes the arrow keys, Home, End and letters. */}
      <Popover open={pickOpen} anchorEl={pickAnchor} onClose={closePick} returnFocus>
        <Menu navigable aria-label="Add reaction" width={200}>
          {quickEmoji.map((q) => (
            <MenuItem
              key={q.emoji}
              size="small"
              icon={q.emoji}
              label={q.name}
              // Picking an emoji the person already used removes it.
              tag={openRow?.reactions.some((r) => r.emoji === q.emoji && r.by.includes(me)) ? { label: 'Added', variant: 'textOnly' } : undefined}
              onClick={() => pick(q.emoji)}
            />
          ))}
        </Menu>
      </Popover>
    </Center>
  );
}
```

## Option: Emoji picker

Use when: People react with more than the usual six emoji.

Uses: `Center`, `Cluster`, `EmojiPicker`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Popover`, `Stack`, `Tag`, `TimeStamp`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { SmilePlus } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Tag from 'oneslash-design-system/components/tag';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import EmojiPicker from 'oneslash-design-system/components/emojiPicker';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

// Each reaction keeps the emoji's name in words, from the picker, for its chip's aria-label.
type Reaction = { emoji: string; name: string; by: string[] };
type Row = { id: string; from: string; at: Date; text: string; reactions: Reaction[] };

const firstThread: Row[] = [
  {
    id: 'm1',
    from: 'Ben Carter',
    at: new Date('2025-01-15T11:40:00Z'),
    text: 'The pricing page is live.',
    reactions: [
      { emoji: '👍', name: 'Thumbs up', by: ['Omar Reyes', me] },
      { emoji: '🙌', name: 'Raised hands', by: ['Omar Reyes'] },
    ],
  },
  { id: 'm2', from: 'Omar Reyes', at: new Date('2025-01-15T11:42:00Z'), text: 'Nice work. I will share it with the sales team.', reactions: [] },
];

const firstName = (name: string) => name.split(' ')[0];

// 'Omar and you': other people by first name, the person last.
function whoReacted(by: string[]) {
  const names = [...by.filter((n) => n !== me).map(firstName), ...(by.includes(me) ? ['you'] : [])];
  if (names.length === 1) return names[0] === 'you' ? 'You' : names[0];
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

// 'Thumbs up, 3 reactions'. The chip's aria-pressed says whether the person reacted.
function chipName(r: Reaction) {
  const count = `${r.by.length} ${r.by.length === 1 ? 'reaction' : 'reactions'}`;
  return `${r.name}, ${count}`;
}

export default function MessageReactionsPicker() {
  const [thread, setThread] = useState(firstThread);
  // Each row's 'Add reaction' button by row id. When the chip that had focus goes away, focus goes there.
  const addButtons = useRef<Record<string, HTMLButtonElement | HTMLAnchorElement | null>>({});
  const focusAdd = useRef<string | null>(null);

  useEffect(() => {
    if (!focusAdd.current) return;
    addButtons.current[focusAdd.current]?.focus();
    focusAdd.current = null;
  });
  // The row whose picker is open, and the button it opens from. Both stay set while it fades out.
  const [pickRow, setPickRow] = useState<Row | null>(null);
  const [pickAnchor, setPickAnchor] = useState<HTMLElement | null>(null);
  const [pickOpen, setPickOpen] = useState(false);

  // The count changes at once. A real app sends the change to the server and puts it back if that fails.
  function toggle(rowId: string, emoji: string, name: string) {
    const row = thread.find((m) => m.id === rowId);
    const chip = row?.reactions.find((r) => r.emoji === emoji);
    // The person's reaction was the last one, so the chip goes away.
    if (chip && chip.by.length === 1 && chip.by[0] === me) focusAdd.current = rowId;
    setThread((rows) =>
      rows.map((m) => {
        if (m.id !== rowId) return m;
        const has = m.reactions.find((r) => r.emoji === emoji);
        const reactions = has
          ? m.reactions.map((r) =>
              r.emoji !== emoji ? r : { ...r, by: r.by.includes(me) ? r.by.filter((n) => n !== me) : [...r.by, me] },
            )
          : [...m.reactions, { emoji, name, by: [me] }];
        // A chip with no reactions left goes away.
        return { ...m, reactions: reactions.filter((r) => r.by.length > 0) };
      }),
    );
  }

  function openPick(m: Row, anchor: HTMLElement) {
    if (pickOpen && pickRow?.id === m.id) {
      setPickOpen(false);
      return;
    }
    setPickRow(m);
    setPickAnchor(anchor);
    setPickOpen(true);
  }

  // Escape, a click outside and a pick close it. Popover's returnFocus gives focus back to 'Add reaction'.
  function closePick() {
    setPickOpen(false);
  }

  // The open row, read from the thread so the picker shows its reactions as they are now.
  const openRow = thread.find((m) => m.id === pickRow?.id);
  const mine = openRow ? openRow.reactions.filter((r) => r.by.includes(me)).map((r) => r.emoji) : [];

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
              footer={
                <Cluster gap="small">
                  {m.reactions.map((r) => (
                    <Tooltip key={r.emoji} title={whoReacted(r.by)}>
                      <Tag
                        variant="contained"
                        size="small"
                        state={r.by.includes(me) ? 'selected' : 'enabled'}
                        label={`${r.emoji} ${r.by.length}`}
                        aria-label={chipName(r)}
                        onClick={() => toggle(m.id, r.emoji, r.name)}
                      />
                    </Tooltip>
                  ))}
                  <Tooltip title="Add reaction">
                    <IconButton
                      color="iconOnly"
                      state={pickOpen && pickRow?.id === m.id ? 'selected' : 'enabled'}
                      size="small"
                      ref={(el) => { addButtons.current[m.id] = el; }}
                      icon={SmilePlus}
                      ariaLabel={`Add reaction to message from ${m.from}`}
                      aria-haspopup="dialog"
                      aria-expanded={pickOpen && pickRow?.id === m.id}
                      onClick={(e: { currentTarget: HTMLElement }) => openPick(m, e.currentTarget)}
                    />
                  </Tooltip>
                </Cluster>
              }
            >
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>
          ))}
        </Stack>
      </Stack>
      {/* The picker focuses its search. ArrowDown enters the grid; Tab and Shift+Tab move between the search and the grid. */}
      <Popover open={pickOpen} anchorEl={pickAnchor} onClose={closePick} returnFocus aria-label="Pick a reaction">
        <EmojiPicker
          id="message-reactions-picker"
          aria-label="Add reaction"
          // The emoji the person already used show pressed. Picking one again removes it.
          selected={mine}
          onPick={(emoji) => {
            if (!pickRow) return;
            closePick();
            toggle(pickRow.id, emoji.char, emoji.name);
          }}
        />
      </Popover>
    </Center>
  );
}
```

## Native

On Apple a reaction is added from the row's `contextMenu`, with Add Reaction, offering a few presets. For any emoji, use the system emoji keyboard (Apple) or `EmojiPickerView` (Android).
