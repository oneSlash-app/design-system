'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Card from '../../components/card';
import Image from '../../components/image';
import { Grid, Stack } from '../../components/layout';

// Stand-ins for the pictures. A real place has its own.
const cover = (fill: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 400'%3E%3Crect width='640' height='400' fill='${fill}'/%3E%3Crect x='80' y='90' width='300' height='220' rx='20' fill='%23ffffff'/%3E%3Crect x='420' y='130' width='140' height='140' rx='70' fill='%232f6b4f'/%3E%3C/svg%3E`;
const fills = ['%23eef2f6', '%23e6efe9', '%23f1ece4'];

// Six places, each with a picture and a line that says what is there. A real site lists its own pages.
const guides = [
  { id: 'start', title: 'Get started', line: 'Name your workspace and add the first people.' },
  { id: 'channels', title: 'Channels', line: 'One place for the talk about each subject.' },
  { id: 'tasks', title: 'Tasks', line: 'Give work an owner and a due date.' },
  { id: 'notes', title: 'Notes', line: 'Write a decision once and find it later.' },
  { id: 'agent', title: 'The agent', line: 'Ask a question and see the sources it used.' },
  { id: 'billing', title: 'Plans and billing', line: 'Change plan and download invoices.' },
];

export default function SectionIndexPictures() {
  return (
    <PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Guides" lede="How to do each thing in Acme, one page for each." />
        {/* Open cards, three across from md and one on a phone. The wide gap keeps each picture with its own words. Every picture has alt="" because the title names the place. */}
        <Grid columns={3} gap="xxlarge" align="start">
          {guides.map((g, i) => (
            <Card
              key={g.id}
              look="open"
              href={`#${g.id}`}
              headingLevel={2}
              title={g.title}
              body={g.line}
              picture={<Image src={cover(fills[i % fills.length])} alt="" width={640} height={400} />}
              pictureRatio={16 / 10}
            />
          ))}
        </Grid>
      </Stack>
    </PageShell>
  );
}
