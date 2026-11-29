'use client';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import NumberedRow from '../../components/numberedRow';
import Paragraph from '../../components/paragraph';
import Image from '../../components/image';
import { PageSection, Stack } from '../../components/layout';

// Stand-ins for pictures of the product. A real page passes screenshots.
const channels =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 320'%3E%3Crect width='480' height='320' fill='%23eef2f6'/%3E%3Crect x='30' y='30' width='120' height='260' rx='10' fill='%23dfe7ef'/%3E%3Crect x='170' y='40' width='200' height='36' rx='10' fill='%23ffffff'/%3E%3Crect x='230' y='96' width='220' height='36' rx='10' fill='%232f6b4f'/%3E%3Crect x='170' y='152' width='180' height='36' rx='10' fill='%23ffffff'/%3E%3Crect x='170' y='250' width='280' height='36' rx='10' fill='%23ffffff'/%3E%3C/svg%3E";
const knowledge =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 320'%3E%3Crect width='480' height='320' fill='%23efe9df'/%3E%3Crect x='40' y='40' width='400' height='40' rx='10' fill='%23ffffff'/%3E%3Crect x='40' y='100' width='190' height='170' rx='10' fill='%23ffffff'/%3E%3Crect x='250' y='100' width='190' height='80' rx='10' fill='%23dfe7ef'/%3E%3Crect x='250' y='190' width='190' height='80' rx='10' fill='%23dfe7ef'/%3E%3C/svg%3E";
const agent =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 320'%3E%3Crect width='480' height='320' fill='%23e6efe9'/%3E%3Crect x='40' y='40' width='260' height='40' rx='10' fill='%23ffffff'/%3E%3Crect x='180' y='100' width='260' height='60' rx='10' fill='%232f6b4f'/%3E%3Crect x='40' y='180' width='300' height='60' rx='10' fill='%23ffffff'/%3E%3Crect x='40' y='256' width='200' height='30' rx='10' fill='%23dfe7ef'/%3E%3C/svg%3E";

export default function FeatureGridRows() {
  return (
    <PageShell wide>
      <PageSection gap="xxlarge">
        <SectionIntro id="features" name="Features" statement="Three things Acme does for your team." />
        {/* Each row is a number, a title, a few words and a picture. The picture is beside the words from 2xl and swaps sides each row, and under them below that. */}
        <Stack gap="giant">
          <NumberedRow
            index={0}
            title="Channels and threads"
            proof="One place for talk and for tasks."
            visual={<Image src={channels} alt="A channel with three messages and a list of channels beside it" width={480} height={320} />}
          >
            <Paragraph tone="secondary" measure="none">Talk in channels. Turn any message into a task with its own thread.</Paragraph>
          </NumberedRow>
          <NumberedRow
            index={1}
            title="Notes the whole team can search"
            proof="Search finds a decision, not only a message."
            visual={<Image src={knowledge} alt="A search box over a page of notes and two smaller notes" width={480} height={320} />}
          >
            <Paragraph tone="secondary" measure="none">Write a note once. Everyone on the team finds it in the same place.</Paragraph>
          </NumberedRow>
          <NumberedRow
            index={2}
            title="Answers that show their source"
            proof="Its answers say where they came from."
            visual={<Image src={agent} alt="The agent's reply to a question, with the message it used linked under it" width={480} height={320} />}
          >
            <Paragraph tone="secondary" measure="none">Ask a question. The agent answers and links to the message it used.</Paragraph>
          </NumberedRow>
        </Stack>
      </PageSection>
    </PageShell>
  );
}
