# Reply sources

The agent answered from things it read, and the person may want to check them.

**Not built yet:** Scindo cannot hide the sources again once they are all shown, and its button reads 'Show N more', in sentence case. The meta of a card that cannot be opened does not say why.

## Do

- Follow the rule 'An agent shows its sources': put the sources in the reply's `footer`, directly under the reply.
- Name the kinds of source in one `Tag`, in the order they first appear: 'From Chat · Knowledge base'.
- Show each source as a `SourceCard` with an icon for its kind, its title, and in `meta` its kind and where it lives: 'Chat · #launch · Jan 12'.
- Lay the cards out in `<Grid columns={2}>` and show the first six.
- Show the rest with a text-only 'Show N More' Button, with the number of hidden cards. It then reads 'Show Fewer', which hides them again.
- Make a card the person can open a link with `href`. A source on another site opens in a new tab.
- Make a card the person cannot open static, with no `href` and no `onClick`, and say why in `meta`: 'Chat · Private channel you are not in'.
- Keep a static card's look at rest the same as the others'. It has no hover look.
- Link each card to its own source, such as the message it read. Two cards never share a link.
- Show only the `Tag` when the reply read only the messages already on screen above it, as the rule allows.
- Show no sources section when the reply used no sources.
- Mark the agent's row as the rule 'An agent says what it is' says.
- Give the list that holds the rows `role="log"`.

## Don't

- Do not show sources on a person's message.
- Do not link a card to any site other than the product or the service the source came from.
- Do not make a card look clickable when the person cannot open it.
- Do not show more than six cards before the person asks for the rest.

## Option: Source cards

Use when: The reply read things a person can open.

Uses: `Button`, `Center`, `Cluster`, `Grid`, `Heading`, `Message`, `Paragraph`, `SourceCard`, `Stack`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useState } from 'react';
import { BookOpen, Bot, MessageSquare, Plug } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import SourceCard from 'oneslash-design-system/components/sourceCard';
import { Center, Cluster, Grid, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: Tag only

Use when: The reply read only the messages already on screen above it.

Uses: `Center`, `Cluster`, `Heading`, `Message`, `Paragraph`, `Stack`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { Bot, Plug } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

const thread = [
  { from: 'Ben Carter', at: new Date('2025-01-15T11:36:00Z'), text: 'Testing needs two more weeks. It now ends on January 31.' },
  { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Acme Agent, what does that do to the launch date?' },
];
const repliedAt = new Date('2025-01-15T11:41:00Z');
// The agent read only the messages above, which the person can already see.
const reply = 'If testing ends on January 31, the launch moves to March 3. That keeps the two weeks Ben asked for.';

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

export default function ReplySourcesTagOnly() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m) => (
            <Message
              key={m.from}
              aria-label={m.from}
              avatar={<UserImage userHandle={m.from} decorative />}
              name={m.from}
              meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
            >
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>
          ))}
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={agentMeta(repliedAt)}
            // One kind of source, already on screen: the tag says where the answer came from, and no cards follow.
            footer={
              <Cluster>
                <Tag variant="contained" size="small" color="success" icon={Plug} label="From Chat" />
              </Cluster>
            }
          >
            <Paragraph measure="none">{reply}</Paragraph>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple the cards fill as many columns as fit. A card with a link opens it in the browser, and a card with nothing to open cannot be tapped.

Seen in: Scindo.
