'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import SectionIntro from '../../components/sectionIntro';
import OnThisPage from '../../components/onThisPage';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import LinkCard from '../../components/linkCard';
import { PageSection, Stack } from '../../components/layout';

// The same ids and names go to the sections and to the list. A real site builds both from one list.
const sections = [
  { id: 'long-form-page-start', name: 'Before you start', text: 'Pick one workspace for the trial. Invite two people who will use it every day, and keep the rest for later.' },
  { id: 'long-form-page-channels', name: 'Set up channels', text: 'Make a channel for each team or project. Name it for the subject, so a new member can tell where to write.' },
  { id: 'long-form-page-notes', name: 'Move your notes', text: 'Paste the notes you still use into a note. Leave old ones where they are until someone asks for them.' },
  { id: 'long-form-page-agent', name: 'Ask the agent', text: 'Ask a question in a channel. The agent answers from that workspace and names the notes it used.' },
  { id: 'long-form-page-review', name: 'Review after a week', text: 'Look at what the team used and what it left alone. Remove a channel that has had no message.' },
];

const items = sections.map(({ id, name }) => ({ id, label: name }));

const filler = 'Write what you decide in the thread, in one sentence. Someone who opens the page next month should not need to ask you what happened.';

export default function LongFormPageWithContents() {
  return (
    <PageShell aside={<OnThisPage items={items} />}>
      <Stack gap="giant">
        <PageHeader
          level={1}
          title="A first week with Acme"
          lede="What to set up on day one, and what to leave until you need it."
          facts={[
            { label: 'Published', value: 'Nov 12, 2026' },
            { label: 'Reading time', value: '8 minutes' },
            { label: 'Author', value: 'Dana Lee' },
          ]}
        />
        {sections.map((s) => (
          <PageSection key={s.id}>
            <SectionIntro id={s.id} name={s.name}>
              <Paragraph>{s.text}</Paragraph>
              <Paragraph tone="secondary">{filler}</Paragraph>
              {s.id === 'long-form-page-agent' && (
                <List marker="dot" size="body1" items={['Ask one question at a time.', 'Say which channel or note it is about.', 'Check the sources it names.']} />
              )}
            </SectionIntro>
          </PageSection>
        ))}
        <LinkCard href="#task-threads" title="How task threads work" caption="Next: Task threads" />
      </Stack>
    </PageShell>
  );
}
