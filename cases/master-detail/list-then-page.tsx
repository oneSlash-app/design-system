'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import TitleBar from '../../components/titleBar';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import PageShell from '../../components/pageShell';
import { Stack } from '../../components/layout';

type Report = { id: string; title: string; summary: string; body: string[] };

const reports: Report[] = [
  {
    id: 'q3-review',
    title: 'Q3 review',
    summary: 'Revenue, churn and what changed since June.',
    body: [
      'Revenue grew 12 percent over the quarter, led by the new team plan. Churn fell to 2.1 percent.',
      'Support tickets about sign-up dropped by a third after the new form shipped in August.',
      'The main risk is the pricing page, which still sends people to a contact form. Ben Carter owns the fix.',
    ],
  },
  {
    id: 'hiring-plan',
    title: 'Hiring plan',
    summary: 'Roles to open next half, and why.',
    body: [
      'Two roles open in January: a designer for the web app and a support lead.',
      'Omar Reyes will write both job posts. Dana Lee approves the budget on Monday.',
    ],
  },
  {
    id: 'roadmap',
    title: 'Roadmap',
    summary: 'What ships, in order, through March.',
    body: [
      'The mobile app and the new billing page ship first. Integrations follow in February.',
      'Each item lists its owner, its date and what must be true before it starts.',
    ],
  },
];

export default function MasterDetailListThenPage() {
  const [openId, setOpenId] = useState<string | null>(null);
  const report = reports.find((r) => r.id === openId);

  // A real app goes to the page's address. Back calls the router's back() when the person came from the list, so the list keeps its scroll,
  // and otherwise links to the list's address. The example swaps the view.
  if (report) {
    return (
      <PageShell>
        <Stack gap="large">
          <TitleBar
            title={report.title}
            back={<Button size="small" type="tertiary" state="enabled" decoIcon={ChevronLeft} label="Back to Reports" onClickButton={() => setOpenId(null)} />}
          />
          {report.body.map((paragraph) => (
            <Paragraph key={paragraph} measure="body">{paragraph}</Paragraph>
          ))}
        </Stack>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <Stack gap="large">
        <Heading level={1} size="h5">Reports</Heading>
        <Navigation aria-label="Reports">
          {reports.map((r) => (
            <MenuItem
              key={r.id}
              size="medium"
              label={r.title}
              secondLabel={r.summary}
              iconRight={ChevronRight}
              href={`/reports/${r.id}`}
              onClick={(event: { preventDefault: () => void }) => {
                event.preventDefault();
                setOpenId(r.id);
              }}
            />
          ))}
        </Navigation>
      </Stack>
    </PageShell>
  );
}
