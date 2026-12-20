'use client';
import { useState } from 'react';
import { BookOpen, Bot, FolderOpen, Inbox, MessageSquare, Settings, Sparkles } from 'lucide-react';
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
import List from '../../components/list';
import StepList from '../../components/stepList';
import SourceCard from '../../components/sourceCard';
import Switch from '../../components/switch';
import { Cluster, Grid, PageSection, Stack } from '../../components/layout';

const agentName = 'Acme Agent';
const at = (time: string) => new Date(`2026-11-16T${time}:00Z`);

// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(when: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      <TimeStamp createdAt={when} dateFormat="absolute" data="time" />
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

export default function ProductDemoClickableApp() {
  // Only the areas the app has, each built from the parts the app uses. Nothing moves by itself.
  const [area, setArea] = useState('inbox');
  const [summary, setSummary] = useState(true);
  const [mentions, setMentions] = useState(false);

  const areas = [
    {
      id: 'inbox',
      label: 'Inbox',
      decoIcon: Inbox,
      panel: (
        <Stack gap="medium">
          <Heading level={3}>Inbox</Heading>
          <Message
            aria-label="Ben Ortiz"
            avatar={<UserImage userHandle="Ben Ortiz" decorative />}
            name="Ben Ortiz"
            meta={<TimeStamp createdAt={at('09:12')} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">Can someone check the plan table before Friday?</Paragraph>
          </Message>
          <Message
            aria-label="Mia Chen"
            avatar={<UserImage userHandle="Mia Chen" decorative />}
            name="Mia Chen"
            meta={<TimeStamp createdAt={at('10:40')} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">The launch email draft is in the shared folder.</Paragraph>
          </Message>
        </Stack>
      ),
    },
    {
      id: 'projects',
      label: 'Projects',
      decoIcon: FolderOpen,
      panel: (
        <Stack gap="medium">
          <Heading level={3}>Projects</Heading>
          <List
            marker="dot"
            items={['Pricing page, due Nov 20', 'Launch email, due Nov 18', 'Plan table, due Nov 19']}
          />
        </Stack>
      ),
    },
    {
      id: 'ask',
      label: 'Ask',
      decoIcon: Sparkles,
      panel: (
        <Stack gap="medium">
          <Heading level={3}>Ask</Heading>
          <Message
            aria-label="Dana Lee"
            avatar={<UserImage userHandle="Dana Lee" decorative />}
            name="Dana Lee"
            meta={<TimeStamp createdAt={at('14:30')} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">When does the new pricing page go live?</Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={agentMeta(at('14:31'))}
            footer={
              // Plain cards: a demo on the site opens nothing.
              <Grid columns={2} gap="medium">
                <SourceCard icon={BookOpen} title="Launch plan" meta="Docs · Nov 14, 2026" />
                <SourceCard icon={MessageSquare} title="Pricing page date" meta="#launch · Nov 15, 2026" />
              </Grid>
            }
          >
            <Stack gap="medium">
              <StepList aria-label="Acme Agent's steps" steps={[{ label: 'Read the launch plan', status: 'done' }]} />
              <Paragraph measure="none">The new pricing page goes live on Nov 20, 2026.</Paragraph>
            </Stack>
          </Message>
        </Stack>
      ),
    },
    {
      id: 'settings',
      label: 'Settings',
      decoIcon: Settings,
      panel: (
        <Stack gap="medium">
          <Heading level={3}>Settings</Heading>
          <Switch label="Weekly summary" description="Every Friday, Acme sends what came in and what is still open." checked={summary} onChange={setSummary} />
          <Switch label="Mentions only" description="Tell me only when someone names me." checked={mentions} onChange={setMentions} />
        </Stack>
      ),
    },
  ];

  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="product-demo-clickable-app" name="Look around the app" statement="Pick an area to see what Acme shows there." />
        <Stack gap="large">
          <Cluster justify="end">
            <Tag variant="textOnly" size="small" label="Example" />
          </Cluster>
          <Surface padding="medium">
            <TabbedPanels id="acme-app" aria-label="Areas of the app" layout="side" items={areas} selected={area} onSelect={setArea} />
          </Surface>
        </Stack>
      </PageSection>
    </PageShell>
  );
}
