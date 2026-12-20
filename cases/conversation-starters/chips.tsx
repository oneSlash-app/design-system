'use client';
import { useEffect, useRef, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import EmptyBox from '../../components/emptyBox';
import Tag from '../../components/tag';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';
const agentName = 'Acme Agent';

// Things to ask, in the person's words.
const starters = [
  'Summarize the launch plan',
  'Draft the launch email',
  'List what is still open',
  'Check the pricing page for mistakes',
];

type Row = { id: string; from: string; at: Date; text: string };

export default function ConversationStartersChips() {
  const [thread, setThread] = useState<Row[]>([]);
  const [text, setText] = useState('');
  // Set when a starter fills the field; the effect below focuses it with the caret at the end.
  const [filled, setFilled] = useState(0);
  const field = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!filled || !field.current) return;
    const end = field.current.value.length;
    field.current.focus();
    field.current.setSelectionRange(end, end);
  }, [filled]);

  // Fills the field and does not send: the person can change it first.
  function fillWith(starter: string) {
    setText(starter);
    setFilled((n) => n + 1);
  }

  function send() {
    // A real app sends the message to the agent here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), text: text.trim() }]);
    setText('');
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">{`Ask ${agentName}`}</Heading>
        {thread.length === 0 ? (
          <EmptyBox
            size="large"
            icon={MessageCircle}
            text="No messages yet"
            secondText={`Ask ${agentName} about the launch, or start with one of these.`}
            action={
              <Cluster gap="small">
                {starters.map((s) => (
                  <Tag key={s} variant="contained" size="small" label={s} toggle={false} onClick={() => fillWith(s)} />
                ))}
              </Cluster>
            }
          />
        ) : (
          // A real app gives the list that holds the rows role="log".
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
        )}
        <Composer
          ref={field}
          id="conversation-starters-chips-message"
          aria-label="Message"
          placeholder={`Message ${agentName}`}
          value={text}
          onChange={setText}
          onSubmit={send}
        />
      </Stack>
    </Center>
  );
}
