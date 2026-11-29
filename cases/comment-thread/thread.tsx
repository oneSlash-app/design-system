'use client';
import { useState } from 'react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TitleBar from '../../components/titleBar';
import Button from '../../components/button';
import Composer from '../../components/composer';
import { Center, Stack } from '../../components/layout';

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
  { id: 'r1', from: 'Omar Reyes', at: new Date('2026-11-16T14:52:00Z'), text: 'I can cut it to "Plan your launch in one place." That fits on one line at 375.' },
  { id: 'r2', from: 'Ben Carter', at: new Date('2026-11-16T15:01:00Z'), text: 'That works for me.' },
  { id: 'r3', from: 'Ben Carter', at: new Date('2026-11-16T15:02:00Z'), text: 'Keep the type size as it is, then.' },
];

// A reply is compact when the one above is from the same person, less than 5 minutes older.
function isFollowOn(list: Reply[], i: number) {
  const above = list[i - 1];
  return !!above && above.from === list[i].from && list[i].at.getTime() - above.at.getTime() < 5 * 60 * 1000;
}

export default function CommentThreadThread() {
  const [replies, setReplies] = useState(firstReplies);
  const [text, setText] = useState('');
  const [done, setDone] = useState(false);

  function send() {
    // A real app sends the reply to the server here and shows it at once.
    setReplies((list) => [...list, { id: `r${list.length + 1}`, from: me, at: new Date(), text: text.trim() }]);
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
          back={<Button size="small" type="tertiary" state="enabled" decoIcon="ChevronLeft" label="Back to Comments" />}
          meta={
            <>
              {comment.place}
              {done && <Tag variant="textOnly" size="small" label="Done" />}
            </>
          }
          actions={
            // A real app sends the change to the server here. The Button keeps focus as its label changes.
            <Button size="small" type="secondary" state="enabled" label={done ? 'Reopen' : 'Mark Done'} onClickButton={() => setDone((d) => !d)} />
          }
        />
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
