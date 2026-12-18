'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import SectionIntro from '../../components/sectionIntro';
import NumberedRow from '../../components/numberedRow';
import Figure from '../../components/figure';
import Image from '../../components/image';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import Surface from '../../components/surface';
import Tag from '../../components/tag';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Link from '../../components/link';
import LinkCard from '../../components/linkCard';
import { Grid, PageSection, Stack } from '../../components/layout';

// Stand-ins for the project's screens, 3:2. A real page passes its own.
const screen = (fill: string, ink: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 800'%3E%3Crect width='1200' height='800' fill='%23${fill}'/%3E%3Crect x='100' y='100' width='420' height='600' rx='24' fill='%23ffffff'/%3E%3Crect x='580' y='100' width='520' height='280' rx='24' fill='%23dfe7ef'/%3E%3Crect x='580' y='420' width='520' height='280' rx='24' fill='%23${ink}'/%3E%3Crect x='140' y='150' width='220' height='20' rx='10' fill='%23aab8c6'/%3E%3Crect x='140' y='200' width='340' height='16' rx='8' fill='%23c2cfdb'/%3E%3Crect x='140' y='240' width='300' height='16' rx='8' fill='%23c2cfdb'/%3E%3C/svg%3E`;

export default function LongFormPageCaseStudy() {
  return (
    <PageShell wide>
      <Stack gap="giant">
        {/* PageHeader, not Hero: its eyebrow is the label over the title, and its facts are a FactsRow, five across from md */}
        <PageHeader
          level={1}
          eyebrow="Agents"
          title="Invoice agent"
          lede="An agent that reads each invoice, matches it to an order and asks a person only when something does not add up."
          facts={[
            { label: 'Company', value: 'Acme' },
            { label: 'Product', value: 'Acme Invoices' },
            { label: 'Role', value: 'Lead designer' },
            { label: 'Period', value: '2025 to 2026' },
            { label: 'Key metric', value: '1,200 invoices a week' },
          ]}
        />
        <Figure caption="The queue of invoices, with the two the agent is not sure of at the top.">
          <Image src={screen('eef2f6', '2f6b4f')} alt="A list of invoices, with two marked for a person to check" width={1200} height={800} />
        </Figure>
        <PageSection>
          <SectionIntro id="case-study-problem" name="The problem" statement="Every invoice was checked by hand, even the ones that matched.">
            <Paragraph>The team spent most of the week on invoices that were right. The few that were wrong waited at the bottom of the pile.</Paragraph>
          </SectionIntro>
          <Figure caption="Before: one long list, in the order the invoices came in.">
            <Image src={screen('f1ece4', 'aab8c6')} alt="A long list of invoices with no order and no marks" width={1200} height={800} />
          </Figure>
        </PageSection>
        <PageSection>
          <SectionIntro id="case-study-review" name="Review" statement="A person sees why the agent stopped, and the order beside the invoice." />
          <Grid columns={2} align="start">
            <Figure caption="The invoice, with the line that does not match marked.">
              <Image src={screen('e6efe9', '2f6b4f')} alt="An invoice with one line marked in yellow" width={1200} height={800} />
            </Figure>
            <Figure caption="The order it was matched to.">
              <Image src={screen('eef2f6', 'aab8c6')} alt="The order, with the same line and a lower price" width={1200} height={800} />
            </Figure>
          </Grid>
        </PageSection>
        <PageSection>
          <SectionIntro id="case-study-what-it-does" name="What it does" statement="Two things the old list could not do." />
          {/* Demo cards: each picture is a small panel of real UI, not a screenshot. The cards are not links. */}
          <CardGrid columns={2}>
            <Card
              look="open"
              picture={
                <Surface>
                  <Stack gap="small">
                    <Tag variant="dot" size="small" color="success" label="Matched" />
                    <Paragraph size="body2" measure="none">Invoice 4471 matches order 1180.</Paragraph>
                    <Paragraph mono tone="secondary" size="caption" measure="none">Nov 12, 2026 · Invoice agent</Paragraph>
                  </Stack>
                </Surface>
              }
              label="Matching"
              title="It matches an invoice to its order"
              body="The agent checks each line, the count and the price. An invoice that matches is ready to pay."
            />
            <Card
              look="open"
              picture={
                <Surface>
                  <Stack gap="small">
                    <Tag variant="dot" size="small" color="warning" label="Needs a person" />
                    <Paragraph size="body2" measure="none">Line 3 has 12 boxes. The order has 10.</Paragraph>
                    <Paragraph mono tone="secondary" size="caption" measure="none">Nov 12, 2026 · Dana Lee</Paragraph>
                  </Stack>
                </Surface>
              }
              label="Asking"
              title="It says why it stopped"
              body="When a line does not match, the agent names the line and the difference, and a person decides."
            />
          </CardGrid>
        </PageSection>
        <PageSection>
          <SectionIntro id="case-study-decisions" name="Decisions" />
          <Stack gap="xlarge">
            <NumberedRow index={0} title="The agent never pays an invoice.">
              <Paragraph>It gets an invoice ready. A person pays, so the money always has a name on it.</Paragraph>
            </NumberedRow>
            <NumberedRow index={1} title="The invoices it is not sure of come first.">
              <Paragraph>The queue is sorted by what needs a person, not by date. The right ones can wait.</Paragraph>
            </NumberedRow>
            <NumberedRow index={2} title="Every stop has one reason.">
              <Paragraph>The agent names one line and one difference. A list of doubts would send people back to checking everything.</Paragraph>
            </NumberedRow>
          </Stack>
        </PageSection>
        <PageSection>
          <SectionIntro id="case-study-links" name="Links" />
          {/* Outside links open in a new tab and say so */}
          <List
            size="body1"
            items={[
              <Link key="site" href="https://invoices.acme.example" openInNewTab>Acme Invoices</Link>,
              <Link key="talk" href="https://acme.example/talks/invoice-agent" openInNewTab>A talk on the invoice agent</Link>,
            ]}
          />
        </PageSection>
        {/* A project page ends on the next project */}
        <LinkCard href="#schedule-agent" title="Schedule agent" caption="Next: Schedule agent" />
      </Stack>
    </PageShell>
  );
}
