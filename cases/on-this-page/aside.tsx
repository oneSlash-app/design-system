'use client';
import SiteHeader from '../../components/siteHeader';
import PageShell from '../../components/pageShell';
import OnThisPage from '../../components/onThisPage';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';

// The page's level 2 and 3 headings, in page order. A real site builds this from the page.
const sections = [
  { id: 'on-this-page-overview', label: 'Overview', level: 2 as const, text: 'Acme keeps your files in folders that the whole team can open. Everyone sees the same files.' },
  { id: 'on-this-page-sharing', label: 'Sharing', level: 2 as const, text: 'Share a folder with a person or a team. Dana Lee can share any folder she owns.' },
  { id: 'on-this-page-links', label: 'Share by link', level: 3 as const, text: 'A link opens the folder for anyone who has it. Turn the link off to stop it.' },
  { id: 'on-this-page-people', label: 'Share with people', level: 3 as const, text: 'Choose people by name. Ben Carter and Omar Reyes can view or edit.' },
  { id: 'on-this-page-roles', label: 'Roles and access', level: 2 as const, text: 'Owners change who has access. Editors change files. Viewers read them.' },
  { id: 'on-this-page-limits', label: 'Limits', level: 2 as const, text: 'A free team holds up to 5 GB. Paid teams hold as much as they need.' },
];

// Filler for the example, so each section is long enough to scroll.
const more = 'A change shows for everyone at once, so there is one copy of each file to look after. Older versions stay for 30 days, and an owner can bring one back.';

const items = sections.map(({ id, label, level }) => ({ id, label, level }));

export default function OnThisPageAside() {
  return (
    <>
      <SiteHeader
        brand={{ href: '#top', name: 'Acme Docs' }}
        links={[{ label: 'Guides', href: '#guides', current: true }, { label: 'Reference', href: '#reference' }]}
        mainId="on-this-page-main"
      />
      {/* The list sticks below the header from xl. Below xl the page reads in order without it. */}
      <PageShell id="on-this-page-main" tabIndex={-1} aside={<OnThisPage items={items} />}>
        <Stack gap="large">
          <Heading level={1} size="h5">Share a folder</Heading>
          {sections.map((s) => (
            <Stack key={s.id} gap="medium">
              <Heading level={s.level} size={s.level === 2 ? 'h6' : 'subtitle1'} id={s.id}>{s.label}</Heading>
              <Paragraph measure="none">{s.text}</Paragraph>
              <Paragraph tone="secondary" measure="none">{more}</Paragraph>
              <Paragraph tone="secondary" measure="none">{more}</Paragraph>
            </Stack>
          ))}
        </Stack>
      </PageShell>
    </>
  );
}
