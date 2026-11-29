'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import LinkCard from '../../components/linkCard';
import { Grid, Stack } from '../../components/layout';

// Six places, each with a line that says what is there. A real site lists its own pages.
const guides = [
  { id: 'start', title: 'Get started', line: 'Name your workspace and add the first people.' },
  { id: 'channels', title: 'Channels', line: 'One place for the talk about each subject.' },
  { id: 'tasks', title: 'Tasks', line: 'Give work an owner and a due date.' },
  { id: 'notes', title: 'Notes', line: 'Write a decision once and find it later.' },
  { id: 'agent', title: 'The agent', line: 'Ask a question and see the sources it used.' },
  { id: 'billing', title: 'Plans and billing', line: 'Change plan and download invoices.' },
];

export default function SectionIndexCards() {
  return (
    <PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Guides" lede="How to do each thing in Acme, one page for each." />
        {/* Three across from md, one on a phone. Every card is one link, named by its title and its line. */}
        <Grid columns={3}>
          {guides.map((g) => (
            <LinkCard key={g.id} href={`#${g.id}`} title={g.title} description={g.line} />
          ))}
        </Grid>
      </Stack>
    </PageShell>
  );
}
