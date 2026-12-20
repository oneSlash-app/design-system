# Comment and thread

A person reads comments left on a piece of work, opens one, and reads and answers its thread.

For: an app

## Do

- Follow the cases 'Message row' and 'Message composer'.
- Show each comment as a `Message`: the face, the name, then the time and any state in `meta`, such as a text `Tag` 'Done'.
- Write a card's date and time in full, such as 'Nov 16, 2026, 2:40 PM', since a list of cards spans days.
- Say where the comment is, in a secondary line under the text: 'Homepage design, frame Hero'.
- Cut a long comment to about three lines in the text you pass, and show it in full in the thread.
- Open the thread from a link in the card, named for whose it is: 'Open thread from Ben Carter'. Say how many replies it has beside it.
- Put the card's actions in a More menu, as the case 'Message actions' says: `<Popover returnFocus>` around `<Menu navigable aria-label="Comment actions">`. The More button is in the tab order, so a keyboard always reaches it.
- Mark an unread comment with a dot `Tag` 'Unread' in `info`, as the case 'Admin inbox' does, and say it in the row's `aria-label`: 'Unread comment from Ben Carter'.
- Title the open thread with `TitleBar level={2}` 'Thread' under the page's level 1 heading. On a phone, where it takes the screen, pass `back` 'Back to Comments'.
- Give the thread a secondary 'Mark Done'. Once done it reads 'Reopen', and a text `Tag` 'Done' shows in the `meta` line.
- Announce the change politely: the app says 'Marked done.' or 'Reopened.' in a polite live region, since a screen reader may not read a Button's new name while it has focus. Do the same when the change comes from the card's menu. Show no toast, since the change is in view.
- Show the first comment in full, then the replies in order. Make a reply `compact` when the reply above is from the same person, as the case 'Message row' says.
- Put a `Composer` under the replies, named for who reads it: 'Reply to Ben Carter'. Add the reply to the thread at once and empty the box.

## Don't

- Do not show the actions on pointer hover only. A keyboard and a touch screen must reach them too.
- Do not make the whole card one clickable box. Its link opens the thread, and its buttons stay their own.
- Do not mark unread with bold text alone. Show the word.
- Do not leave out where the comment is. A comment about a frame means little without it.
- Do not group replies from two people into one row.

## Option: Comment cards

Use when: Comments show in a list or a feed, and each one opens its thread.

Uses: `Alert`, `Center`, `Cluster`, `Heading`, `IconButton`, `Link`, `Menu`, `MenuItem`, `Message`, `Paragraph`, `Popover`, `Stack`, `Tag`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useState } from 'react';
import { Bookmark, Check, Ellipsis, MailOpen, SmilePlus } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Alert from 'oneslash-design-system/components/alert';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: Open thread

Use when: One thread is open, with its replies and a reply box.

Uses: `Alert`, `Button`, `Center`, `Composer`, `Heading`, `Message`, `Paragraph`, `Stack`, `Tag`, `TimeStamp`, `TitleBar`, `UserImage`

```tsx
'use client';
import { useState } from 'react';
import { ChevronLeft } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Button from 'oneslash-design-system/components/button';
import Composer from 'oneslash-design-system/components/composer';
import Alert from 'oneslash-design-system/components/alert';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

type Reply = { id: string; from: string; at: Date; text: string };

const comment = {
  from: 'Ben Carter',
  at: new Date('2026-11-16T14:40:00Z'),
  text: 'The headline wraps to three lines on a phone, and the sign-up button drops below the fold. Can we cut the headline to one line there, or make the type a size smaller? I would rather keep the button in view than keep every word.',
  place: 'Homepage design, frame Hero',
};

const firstReplies: Reply[] = [
  { id: 'r1', from: 'Omar Reyes', at: new Date('2026-11-16T14:52:00Z'), text: 'I can cut it to "Plan your launch in one place." That fits on one line on a phone.' },
  { id: 'r2', from: 'Ben Carter', at: new Date('2026-11-16T15:01:00Z'), text: 'That works for me.' },
  { id: 'r3', from: 'Ben Carter', at: new Date('2026-11-16T15:02:00Z'), text: 'Keep the type size as it is, then.' },
];

// A reply is compact when the one above is from the same person, on the same day and less than 5 minutes older.
function isFollowOn(list: Reply[], i: number) {
  const above = list[i - 1];
  if (!above || above.from !== list[i].from) return false;
  const sameDay = above.at.toDateString() === list[i].at.toDateString();
  return sameDay && list[i].at.getTime() - above.at.getTime() < 5 * 60 * 1000;
}

export default function CommentThreadThread() {
  const [replies, setReplies] = useState(firstReplies);
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);
  // What the polite line says after the last press. The count gives each press a fresh line, so it is read again.
  const [said, setSaid] = useState<{ text: string; n: number } | null>(null);

  // A real app sends the change to the server here. The Button keeps focus as its label changes,
  // and a screen reader may not read that new name, so the polite line says it.
  function toggleDone() {
    setDone(!done);
    setSaid((s) => ({ text: done ? 'Reopened.' : 'Marked done.', n: (s?.n ?? 0) + 1 }));
  }

  function send() {
    // A real app sends the reply to the server here and shows it at once.
    setReplies((list) => [...list, { id: `r${list.length + 1}`, from: me, at: new Date('2026-11-16T15:10:00Z'), text: text.trim() }]);
    setText('');
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Comments</Heading>
        {/* On a phone the thread takes the screen, so Back goes to the list. From md a real app shows the list beside it and leaves Back out. */}
        <TitleBar
          level={2}
          title="Thread"
          back={<Button size="small" type="tertiary" state="enabled" decoIcon={ChevronLeft} label="Back to Comments" />}
          meta={
            <>
              {comment.place}
              {done && <Tag variant="textOnly" size="small" label="Done" />}
            </>
          }
          actions={
            <Button size="small" type="secondary" state="enabled" label={done ? 'Reopen' : 'Mark Done'} onClickButton={toggleDone} />
          }
        />
        {said && (
          // An inline Alert is a polite status. It leaves after 5 seconds; the Tag and the Button still show the state.
          <Alert key={said.n} variant="inline" type="success" message={said.text} onClose={() => setSaid(null)} />
        )}
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={comment.from}
            avatar={<UserImage userHandle={comment.from} decorative />}
            name={comment.from}
            meta={<TimeStamp createdAt={comment.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{comment.text}</Paragraph>
          </Message>
          {replies.map((r, i) => {
            const compact = isFollowOn(replies, i);
            return (
              <Message
                key={r.id}
                compact={compact}
                aria-label={r.from}
                avatar={compact ? undefined : <UserImage userHandle={r.from} decorative />}
                name={compact ? undefined : r.from}
                meta={compact ? undefined : <TimeStamp createdAt={r.at} dateFormat="absolute" data="time" />}
              >
                <Paragraph measure="none">{r.text}</Paragraph>
              </Message>
            );
          })}
        </Stack>
        <Composer
          id="comment-thread-reply"
          aria-label={`Reply to ${comment.from}`}
          placeholder={`Reply to ${comment.from}`}
          value={text}
          onChange={setText}
          onSubmit={send}
        />
      </Stack>
    </Center>
  );
}
```

## Native

On Apple show the comments in a `List` with a `NavigationLink` per comment, its actions in a `contextMenu` and `swipeActions`, and the thread as a pushed view with a text field in a bottom bar. On Android use a `LazyColumn` of cards that each have a clickable title, a dropdown menu for the actions, and a thread screen.
