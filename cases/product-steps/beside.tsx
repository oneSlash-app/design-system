'use client';
import { Bot, BookOpen, Building2, FolderOpen, MessageSquare, Sparkles, Users } from 'lucide-react';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Surface from '../../components/surface';
import TabbedPanels from '../../components/tabbedPanels';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import List from '../../components/list';
import StepList from '../../components/stepList';
import SourceCard from '../../components/sourceCard';
import useAutoAdvance from '../../components/useAutoAdvance';
import { Cluster, Grid, PageSection, Stack } from '../../components/layout';

const agentName = 'Acme Agent';
const at = (time: string) => new Date(`2026-11-16T${time}:00Z`);

// Five steps with short labels. Each panel is the screen the visitor sees at that step, built from the app's parts.
const steps = [
  {
    id: 'workspace',
    label: 'Make a workspace',
    decoIcon: Building2,
    panel: (
      <Surface padding="medium">
        <Stack gap="medium">
          <Heading level={3}>Make a workspace</Heading>
          <Paragraph measure="none">Name it and pick its address. It takes a minute.</Paragraph>
          <List marker="dot" items={['Name: Acme', 'Address: acme.example', 'Owner: Dana Lee']} />
        </Stack>
      </Surface>
    ),
  },
  {
    id: 'invite',
    label: 'Invite your team',
    decoIcon: Users,
    panel: (
      <Surface padding="medium">
        <Stack gap="medium">
          <Heading level={3}>Invite your team</Heading>
          <Paragraph measure="none">Each person gets an email with a link to join.</Paragraph>
          <List marker="dot" items={['Ben Ortiz, member', 'Mia Chen, member', 'Sam Park, admin']} />
        </Stack>
      </Surface>
    ),
  },
  {
    id: 'connect',
    label: 'Connect your docs',
    decoIcon: FolderOpen,
    panel: (
      <Surface padding="medium">
        <Stack gap="medium">
          <Heading level={3}>Connect your docs</Heading>
          <Paragraph measure="none">Acme Agent reads only the folders you pick.</Paragraph>
          <Grid columns={2} gap="medium">
            <SourceCard icon={BookOpen} title="Launch plan" meta="Docs · Nov 14, 2026" />
            <SourceCard icon={BookOpen} title="Plans for 2027" meta="Docs · Nov 10, 2026" />
          </Grid>
        </Stack>
      </Surface>
    ),
  },
  {
    id: 'ask',
    label: 'Ask a question',
    decoIcon: MessageSquare,
    panel: (
      <Surface padding="medium">
        <Stack gap="medium">
          <Heading level={3}>Ask a question</Heading>
          <Message
            aria-label="Dana Lee"
            avatar={<UserImage userHandle="Dana Lee" decorative />}
            name="Dana Lee"
            meta={<TimeStamp createdAt={at('14:30')} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">When does the new pricing page go live?</Paragraph>
          </Message>
        </Stack>
      </Surface>
    ),
  },
  {
    id: 'answer',
    label: 'Check the answer',
    decoIcon: Sparkles,
    panel: (
      <Surface padding="medium">
        <Stack gap="medium">
          <Heading level={3}>Check the answer</Heading>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={
              <>
                <Tag variant="contained" size="small" label="Agent" />
                <TimeStamp createdAt={at('14:31')} dateFormat="absolute" data="time" />
              </>
            }
            footer={<SourceCard icon={MessageSquare} title="Pricing page date" meta="#launch · Nov 15, 2026" />}
          >
            <Stack gap="medium">
              <StepList aria-label="Acme Agent's steps" steps={[{ label: 'Read the launch plan', status: 'done' }]} />
              <Paragraph measure="none">The new pricing page goes live on Nov 20, 2026.</Paragraph>
            </Stack>
          </Message>
        </Stack>
      </Surface>
    ),
  },
];

export default function ProductStepsBeside() {
  // Each step shows for 6 seconds. The steps start stopped with reduced motion, and hold while the pointer is
  // over them or focus is inside them. Picking a step shows it and pauses.
  const { index, setIndex, playing, toggle, holdProps } = useAutoAdvance(steps.length);

  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="product-steps-beside" name="Get started" statement="Five steps from a new workspace to your first answer." />
        <Stack gap="large">
          {/* Pause or Play comes first, so a keyboard reaches it before the steps. It is one Button whose label
              says what a press does next, so focus stays on it when the label changes. */}
          <Cluster justify="between">
            <Button size="small" type="secondary" state="enabled" label={playing ? 'Pause' : 'Play'} onClickButton={toggle} />
            <Tag variant="textOnly" size="small" label="Example" />
          </Cluster>
          {/* No live region: a screen reader is not read each step as it changes. */}
          <TabbedPanels
            onPointerEnter={holdProps.onPointerEnter}
            onPointerLeave={holdProps.onPointerLeave}
            onFocus={holdProps.onFocus}
            onBlur={holdProps.onBlur}
            id="product-steps"
            aria-label="Steps to get started"
            layout="side"
            items={steps}
            selected={steps[index].id}
            onSelect={(id) => setIndex(steps.findIndex((s) => s.id === id))}
          />
        </Stack>
      </PageSection>
    </PageShell>
  );
}
