'use client';
import { useRef, useState } from 'react';
import { Bot, FileText, MessageSquare } from 'lucide-react';
import AppShell from '../../components/appShell';
import SidePane, { type SidePaneHandle } from '../../components/sidePane';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import SourceCard from '../../components/sourceCard';
import { Grid, Stack } from '../../components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you write up the launch plan as a document?' };
const repliedAt = new Date('2025-01-15T11:41:00Z');
// One sentence on what the agent made. The document itself stays out of the thread.
const reply = 'I wrote the launch plan for March 3 as a document.';

const doc = { title: 'Launch plan for March 3', meta: 'Document · 4 pages' };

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

const docParagraphs = [
  'Acme ships the new home page on March 3. Omar Reyes owns the copy and Dana Lee the screens.',
  'Ben Carter writes the announcement once the screens are approved.',
];

// The threads. A real app lets each link go to its page.
const sidebar = (
  <Navigation aria-label="Main">
    <MenuItem
      size="small"
      label="Launch plan"
      icon={MessageSquare}
      href="/launch-plan"
      isSelected
      aria-current="page"
      onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
    />
  </Navigation>
);

export default function ArtifactCardCard() {
  const [navOpen, setNavOpen] = useState(false);
  // The pane opens from the card, so focus moves into it and goes back to the card on close.
  const [open, setOpen] = useState(false);
  const pane = useRef<SidePaneHandle>(null);

  // Pressed again while the pane is open, the card brings the pane forward instead of opening a second one.
  function openDocument() {
    if (open) pane.current?.focus();
    else setOpen(true);
  }

  return (
    <AppShell
      title="Launch plan"
      navOpen={navOpen}
      onNavOpenChange={setNavOpen}
      sidebar={sidebar}
      pane={
        open && (
          <SidePane ref={pane} title={doc.title} onClose={() => setOpen(false)}>
            <Stack gap="medium">
              {docParagraphs.map((text) => (
                <Paragraph key={text} measure="none">{text}</Paragraph>
              ))}
            </Stack>
          </SidePane>
        )
      }
    >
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
            footer={
              <Grid columns={2} gap="medium">
                <SourceCard icon={FileText} title={doc.title} meta={doc.meta} action="Open" onClick={openDocument} />
              </Grid>
            }
          >
            <Paragraph measure="none">{reply}</Paragraph>
          </Message>
        </Stack>
      </Stack>
    </AppShell>
  );
}
