'use client';
import { useState } from 'react';
import { BookOpen, Bot, MessageSquare, Plug } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import SourceCard from '../../components/sourceCard';
import { Center, Cluster, Grid, Stack } from '../../components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'What did we decide about the launch date?' };
const repliedAt = new Date('2025-01-15T11:41:00Z');
const reply = 'The launch moved to March 3. Ben asked for two more weeks of testing, and the team agreed in #launch on Jan 12.';

type Kind = 'chat' | 'kb';
// A source with no href is one the person cannot open: its meta says why. Each chat card links to the message it read.
type Source = { kind: Kind; title: string; where: string; href?: string };

const kinds = {
  chat: { label: 'Chat', icon: MessageSquare },
  kb: { label: 'Knowledge base', icon: BookOpen },
};

const sources: Source[] = [
  { kind: 'chat', title: 'Launch date', where: '#launch · Jan 12', href: '/chat/launch/m-1042' },
  { kind: 'kb', title: 'Launch plan 2025', where: 'Acme Design', href: '/docs/launch-plan-2025' },
  { kind: 'chat', title: 'Testing schedule', where: '#qa · Jan 10', href: '/chat/qa/m-0981' },
  { kind: 'kb', title: 'Release checklist', where: 'Acme Design', href: '/docs/release-checklist' },
  { kind: 'chat', title: 'Budget for the launch', where: 'Private channel you are not in' },
  { kind: 'kb', title: 'Press kit guide', where: 'Acme Marketing', href: '/docs/press-kit-guide' },
  { kind: 'chat', title: 'Beta feedback', where: '#beta · Jan 8', href: '/chat/beta/m-0917' },
  { kind: 'kb', title: 'Pricing for the new plans', where: 'Acme Design', href: '/docs/pricing' },
  { kind: 'chat', title: 'Launch day roles', where: '#launch · Jan 14', href: '/chat/launch/m-1107' },
  { kind: 'kb', title: 'Support playbook', where: 'Acme Support', href: '/docs/support-playbook' },
];

const visible = 6;

// 'From Chat · Knowledge base': each kind once, in the order it first appears.
function kindsTag(list: Source[]) {
  const labels: string[] = [];
  list.forEach((s) => {
    if (!labels.includes(kinds[s.kind].label)) labels.push(kinds[s.kind].label);
  });
  return `From ${labels.join(' · ')}`;
}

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

export default function ReplySourcesCards() {
  const [expanded, setExpanded] = useState(false);
  const shown = expanded ? sources : sources.slice(0, visible);
  const more = sources.length - visible;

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
            meta={agentMeta(repliedAt)}
            // A reply that used no sources has no footer at all.
            footer={
              <Stack gap="medium">
                <Cluster>
                  <Tag variant="contained" size="small" color="success" icon={Plug} label={kindsTag(sources)} />
                </Cluster>
                <Grid columns={2} gap="medium">
                  {shown.map((s) => (
                    // A source in the product is a path; one on another site is an https:// URL and opens in a new tab.
                    <SourceCard
                      key={`${s.kind}:${s.title}`}
                      icon={kinds[s.kind].icon}
                      title={s.title}
                      meta={`${kinds[s.kind].label} · ${s.where}`}
                      href={s.href}
                    />
                  ))}
                </Grid>
                {more > 0 && (
                  <Cluster>
                    <Button
                      size="small"
                      type="textOnly"
                      state="enabled"
                      label={expanded ? 'Show Fewer' : `Show ${more} More`}
                      aria-expanded={expanded}
                      onClickButton={() => setExpanded((e) => !e)}
                    />
                  </Cluster>
                )}
              </Stack>
            }
          >
            <Paragraph measure="none">{reply}</Paragraph>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
