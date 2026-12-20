'use client';
import { BookOpen, Bot, ListChecks, MessagesSquare, Paperclip, Search } from 'lucide-react';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import Surface from '../../components/surface';
import Icon from '../../components/icon';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Grid, PageSection, Stack } from '../../components/layout';

const features = [
  { icon: MessagesSquare, title: 'Channels', line: 'A channel for each subject, open to the whole team.' },
  { icon: ListChecks, title: 'Task threads', line: 'Every task keeps its own replies.' },
  { icon: BookOpen, title: 'Notes', line: 'Notes and decisions the whole team can search.' },
  { icon: Bot, title: 'Agent answers', line: 'Ask a question and see where the answer came from.' },
  { icon: Paperclip, title: 'Files', line: 'Keep a file next to the talk about it.' },
  { icon: Search, title: 'Search', line: 'Find any message, task or file from one box.' },
] as const;

export default function FeatureGridCards() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="features" name="Features" statement="Everything your team needs to stay on the same page." />
        {/* Three across from md, one on a phone. Nothing here is a link, so nothing looks like one. */}
        <Grid columns={3}>
          {features.map((f) => (
            <Surface key={f.title} padding="medium">
              <Stack gap="medium">
                <Icon icon={f.icon} size="medium" color="secondary" />
                <Heading level={3} size="h6">{f.title}</Heading>
                <Paragraph tone="secondary" size="body2" measure="none">{f.line}</Paragraph>
              </Stack>
            </Surface>
          ))}
        </Grid>
      </PageSection>
    </PageShell>
  );
}
