'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Tag from '../../components/tag';
import List from '../../components/list';
import Pagination from '../../components/pagination';
import { Cluster, Stack } from '../../components/layout';

type Kind = 'New' | 'Improved' | 'Fixed';

// Made-up entries, newest month first. A real site loads the month named in the address.
// The prefix keeps ids unique where several examples share a page. A real site uses the slug: '/changelog#pin-a-message'.
const months: { key: string; label: string; entries: { id: string; date: string; kind: Kind; title: string; changes: string[] }[] }[] = [
  {
    key: '2026-11',
    label: 'November 2026',
    entries: [
      { id: 'changelog-by-month-pin-a-message', date: 'Nov 12, 2026', kind: 'New', title: 'Pin a message to a channel', changes: ['Pin any message from its menu. Pins show at the top of the channel.'] },
      { id: 'changelog-by-month-faster-notes', date: 'Nov 5, 2026', kind: 'Improved', title: 'Notes open faster', changes: ['A long note shows its first screen at once.', 'Search results open on the line that matched.'] },
    ],
  },
  {
    key: '2026-10',
    label: 'October 2026',
    entries: [
      { id: 'changelog-by-month-export-fix', date: 'Oct 29, 2026', kind: 'Fixed', title: 'Export keeps the order of a note', changes: ['A PDF export no longer puts a list after the text that followed it.'] },
      { id: 'changelog-by-month-agent-sources', date: 'Oct 22, 2026', kind: 'New', title: 'The agent names its sources', changes: ['Every answer lists the notes and messages it used.'] },
      { id: 'changelog-by-month-invite-fix', date: 'Oct 15, 2026', kind: 'Fixed', title: 'Invitations to a second address', changes: ['An invitation sent to an address with a plus sign now arrives.'] },
    ],
  },
  {
    key: '2026-09',
    label: 'September 2026',
    entries: [
      { id: 'changelog-by-month-dark-theme', date: 'Sep 17, 2026', kind: 'New', title: 'A dark theme', changes: ['Choose light, dark or the system setting in your profile.'] },
      { id: 'changelog-by-month-channel-order', date: 'Sep 3, 2026', kind: 'Fixed', title: 'Channels keep their order', changes: ['The sidebar no longer re-sorts a channel you moved.'] },
    ],
  },
  {
    key: '2026-08',
    label: 'August 2026',
    entries: [
      { id: 'changelog-by-month-billing-page', date: 'Aug 20, 2026', kind: 'New', title: 'A billing page', changes: ['See your plan, your usage and your invoices in one place.'] },
    ],
  },
];

const kindColor = { New: 'success', Improved: 'info', Fixed: 'default' } as const;

export default function ChangelogByMonth() {
  // Page 1 is the newest month. Next goes back in time.
  const [page, setPage] = useState(1);
  const month = months[page - 1] ?? months[0];
  return (
    <PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Changelog" lede={`${month.label}, newest first.`} />
        <Stack gap="giant">
          {month.entries.map((entry) => (
            <Stack key={entry.id} gap="large">
              <Heading level={2} size="h5" id={entry.id}>{entry.title}</Heading>
              <Cluster>
                <Tag variant="contained" size="small" color={kindColor[entry.kind]} label={entry.kind} />
                <Paragraph tone="secondary" size="body2" measure="none">{entry.date}</Paragraph>
              </Cluster>
              <List marker="dot" size="body1" items={entry.changes} />
            </Stack>
          ))}
        </Stack>
        {/* A real site passes an address that works without script, such as '/changelog?month=2026-10'. The example keeps the month in its hash. */}
        <Pagination page={page} pageCount={months.length} onPageChange={setPage} getHref={(p) => `#month-${months[p - 1].key}`} aria-label="Months" />
      </Stack>
    </PageShell>
  );
}
