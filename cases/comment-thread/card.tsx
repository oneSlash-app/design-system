'use client';
import { useState } from 'react';
import { Bookmark, Check, Ellipsis, MailOpen, SmilePlus } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Alert from '../../components/alert';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import { Center, Cluster, Stack } from '../../components/layout';

type Comment = {
  id: string;
  from: string;
  when: string;
  text: string;
  place: string;
  replies: number;
  unread?: boolean;
  done?: boolean;
  saved?: boolean;
  reacted?: boolean;
};

const firstComments: Comment[] = [
  {
    id: 'c1',
    from: 'Ben Carter',
    when: 'Nov 16, 2026, 2:40 PM',
    text: 'The headline wraps to three lines on a phone, and the sign-up button drops below the fold. Can we cut the headline to one line there, or make the type a size smaller? I would rather keep the button in view than keep every word.',
    place: 'Homepage design, frame Hero',
    replies: 2,
    unread: true,
  },
  {
    id: 'c2',
    from: 'Omar Reyes',
    when: 'Nov 16, 2026, 11:15 AM',
    text: 'The Team plan should read $25 per seat, not $25.',
    place: 'Homepage design, frame Pricing',
    replies: 1,
    done: true,
  },
  {
    id: 'c3',
    from: 'Mia Park',
    when: 'Nov 15, 2026, 4:30 PM',
    text: 'The footer links need more room between them on a phone.',
    place: 'Homepage design, frame Footer',
    replies: 0,
  },
];

// The card shows about three lines. The caller cuts the text at a word, and the thread shows it in full.
function excerpt(text: string, max = 160) {
  if (text.length <= max) return text;
  return `${text.slice(0, text.lastIndexOf(' ', max))}…`;
}

function repliesLine(n: number) {
  if (n === 0) return 'No replies yet';
  return `${n} ${n === 1 ? 'reply' : 'replies'}`;
}

export default function CommentThreadCard() {
  const [comments, setComments] = useState(firstComments);
  // The comment whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
  const [menuId, setMenuId] = useState<string | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // What the polite line says after Mark Done or Reopen. The count gives each change a fresh line, so it is read again.
  const [said, setSaid] = useState<{ text: string; n: number } | null>(null);

  const menuComment = comments.find((c) => c.id === menuId);

  function openMenu(c: Comment, anchor: HTMLElement) {
    if (menuOpen && menuId === c.id) {
      setMenuOpen(false);
      return;
    }
    setMenuId(c.id);
    setMenuAnchor(anchor);
    setMenuOpen(true);
  }

  // Every item closes the menu, and the Popover gives focus back to More. The change shows on the card.
  function choose(change: (c: Comment) => Partial<Comment>) {
    const id = menuId;
    setMenuOpen(false);
    // A real app sends the change to the server here.
    setComments((list) => list.map((c) => (c.id === id ? { ...c, ...change(c) } : c)));
  }

  // Focus goes back to More, whose name does not change, so the polite line says what happened.
  function toggleDone() {
    const wasDone = !!menuComment?.done;
    choose((c) => ({ done: !c.done }));
    setSaid((s) => ({ text: wasDone ? 'Reopened.' : 'Marked done.', n: (s?.n ?? 0) + 1 }));
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Comments</Heading>
        {said && (
          // An inline Alert is a polite status. It leaves after 5 seconds; the card's Tag still shows the state.
          <Alert key={said.n} variant="inline" type="success" message={said.text} onClose={() => setSaid(null)} />
        )}
        {/* A real app gives the list that holds the cards role="feed". */}
        <Stack gap="medium">
          {comments.map((c) => (
            <Message
              key={c.id}
              aria-label={c.unread ? `Unread comment from ${c.from}` : `Comment from ${c.from}`}
              avatar={<UserImage userHandle={c.from} decorative />}
              name={c.from}
              meta={
                <>
                  {/* Cards span days, so each says its date and time in full, written by the app. */}
                  <Paragraph size="caption" tone="secondary" measure="none">{c.when}</Paragraph>
                  {c.unread && <Tag variant="dot" size="small" color="info" label="Unread" />}
                  {c.done && <Tag variant="textOnly" size="small" label="Done" />}
                  {c.saved && <Tag variant="textOnly" size="small" label="Saved" />}
                </>
              }
              footer={
                <Stack gap="small">
                  <Paragraph size="body2" tone="secondary" measure="none">{c.place}</Paragraph>
                  {c.reacted && (
                    <Cluster>
                      <Tag variant="contained" size="small" state="selected" label="👍 1" aria-label="Thumbs up, 1 reaction" />
                    </Cluster>
                  )}
                  {/* The link opens the thread. The card itself is not a button. */}
                  <Cluster gap="small">
                    <Link href={`/comments/${c.id}`} size="body2">Open thread from {c.from}</Link>
                    <Paragraph size="body2" tone="secondary" measure="none">{repliesLine(c.replies)}</Paragraph>
                  </Cluster>
                </Stack>
              }
              // One More button, in the tab order. It stays on screen while its menu is open.
              actionsVisible={menuOpen && menuId === c.id}
              actions={
                <Tooltip title="More">
                  <IconButton
                    color="iconOnly"
                    state={menuOpen && menuId === c.id ? 'selected' : 'enabled'}
                    size="small"
                    icon={Ellipsis}
                    ariaLabel={`More actions for comment from ${c.from}`}
                    aria-haspopup="menu"
                    aria-expanded={menuOpen && menuId === c.id}
                    onClick={(e: { currentTarget: HTMLElement }) => openMenu(c, e.currentTarget)}
                  />
                </Tooltip>
              }
            >
              <Paragraph measure="none">{excerpt(c.text)}</Paragraph>
            </Message>
          ))}
        </Stack>
      </Stack>
      {/* A navigable Menu focuses its first item and takes the arrow keys, Home, End and letters. */}
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label="Comment actions" width={200}>
          <MenuItem size="small" icon={SmilePlus} label={menuComment?.reacted ? 'Remove Reaction' : 'Add Reaction'} onClick={() => choose((c) => ({ reacted: !c.reacted }))} />
          <MenuItem size="small" icon={Bookmark} label={menuComment?.saved ? 'Remove from Saved' : 'Save'} onClick={() => choose((c) => ({ saved: !c.saved }))} />
          <MenuItem size="small" icon={Check} label={menuComment?.done ? 'Reopen' : 'Mark Done'} onClick={toggleDone} />
          {menuComment?.unread && <MenuItem size="small" icon={MailOpen} label="Mark as Read" onClick={() => choose(() => ({ unread: false }))} />}
        </Menu>
      </Popover>
    </Center>
  );
}
