'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Surface from '../../components/surface';
import RadioGroup from '../../components/radioGroup';
import { Center, Cluster, Stack } from '../../components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you add the Team plan to the pricing page?' };
const askedAt = new Date('2025-01-15T11:41:00Z');

const question = 'Which layout should the pricing page use?';

const options = [
  { value: 'columns', label: 'Three columns', secondLabel: 'One card per plan, side by side. Easy to compare.', badge: 'Recommended' },
  { value: 'table', label: 'Table', secondLabel: 'Plans as columns and features as rows.' },
  { value: 'switch', label: 'One plan at a time', secondLabel: 'A switch moves between the plans.' },
];

type Status = 'open' | 'chosen' | 'cancelled';

// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      <TimeStamp createdAt={at} dateFormat="absolute" data="time" />
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

export default function AgentOptionsCards() {
  // The recommended option starts selected: the agent has a view, and the person can pick another.
  const [selected, setSelected] = useState('columns');
  const [status, setStatus] = useState<Status>('open');
  const [pending, setPending] = useState<'choose' | 'cancel' | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // On unmount it stops the request.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Decided once: the buttons go away, so a second click cannot change it.
  // Nothing takes their place, so a real app moves focus to the message box.
  function decide(action: 'choose' | 'cancel') {
    if (pending || status !== 'open' || (action === 'choose' && selected === '')) return;
    setPending(action);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setStatus(action === 'choose' ? 'chosen' : 'cancelled');
    }, 1200);
  }

  const chosen = options.find((o) => o.value === selected);

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={request.from}
            avatar={<UserImage userHandle={request.from} decorative />}
            name={request.from}
            meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={agentMeta(askedAt)}
          >
            <Surface padding="small">
              <Stack gap="medium">
                {/* A real app announces the decided Tag in a polite live region. */}
                <Cluster gap="small">
                  <Heading level={2} size="subtitle1">{question}</Heading>
                  {status === 'chosen' && <Tag variant="contained" size="small" color="success" label="Chosen" />}
                  {status === 'cancelled' && <Tag variant="contained" size="small" label="Cancelled" />}
                </Cluster>
                {status === 'open' && (
                  <>
                    <RadioGroup
                      variant="card"
                      aria-label={question}
                      options={options}
                      selectedValue={selected}
                      onChange={setSelected}
                      disabled={pending !== null}
                    />
                    {/* The product sets the waiting time and counts it down. When it is up, the card is marked Cancelled. */}
                    <Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then cancels.</Paragraph>
                    <Cluster gap="small">
                      <Button size="small" type="tertiary" state={pending === 'choose' ? 'disabled' : 'enabled'} label="Cancel" loading={pending === 'cancel'} onClickButton={() => decide('cancel')} />
                      <Button size="small" type="primary" state={selected === '' || pending === 'cancel' ? 'disabled' : 'enabled'} label="Choose" loading={pending === 'choose'} onClickButton={() => decide('choose')} />
                    </Cluster>
                  </>
                )}
                {/* Once decided, only the chosen option is left on the card. */}
                {status === 'chosen' && chosen && <Paragraph measure="none">{chosen.label}</Paragraph>}
              </Stack>
            </Surface>
          </Message>
          {status === 'cancelled' && (
            // One line in the thread on what was not done, under the card.
            <Message compact aria-label={`${agentName}, agent`}>
              <Paragraph measure="none">Cancelled. Nothing was changed.</Paragraph>
            </Message>
          )}
        </Stack>
      </Stack>
    </Center>
  );
}
