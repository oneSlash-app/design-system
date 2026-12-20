'use client';
import { useEffect, useRef, useState } from 'react';
import { SmilePlus } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Tag from '../../components/tag';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import { Center, Cluster, Stack } from '../../components/layout';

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
