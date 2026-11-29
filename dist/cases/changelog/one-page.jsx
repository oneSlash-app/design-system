'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import OnThisPage from '../../components/onThisPage';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Tag from '../../components/tag';
import List from '../../components/list';
import { Cluster, Stack } from '../../components/layout';
// Made-up entries, newest first. Each has an id, so a link can go straight to it.
// The prefix keeps ids unique where several examples share a page. A real site uses the slug: '/changelog#pin-a-message'.
var entries = [
    {
        id: 'changelog-pin-a-message',
        date: 'Nov 12, 2026',
        kind: 'New',
        title: 'Pin a message to a channel',
        changes: ['Pin any message from its menu. Pins show at the top of the channel.', 'A channel holds up to 10 pins. Unpin one to add another.'],
    },
    {
        id: 'changelog-faster-notes',
        date: 'Nov 5, 2026',
        kind: 'Improved',
        title: 'Notes open faster',
        changes: ['A long note shows its first screen at once and loads the rest as you scroll.', 'Search results open on the line that matched.'],
    },
    {
        id: 'changelog-export-fix',
        date: 'Oct 29, 2026',
        kind: 'Fixed',
        title: 'Export keeps the order of a note',
        changes: ['A PDF export no longer puts a list after the text that followed it.', 'An export with a table no longer cuts off the last column.'],
    },
    {
        id: 'changelog-agent-sources',
        date: 'Oct 22, 2026',
        kind: 'New',
        title: 'The agent names its sources',
        changes: ['Every answer lists the notes and messages it used.', 'Open a source from the list to see it in place.'],
    },
    {
        id: 'changelog-invite-fix',
        date: 'Oct 15, 2026',
        kind: 'Fixed',
        title: 'Invitations to a second address',
        changes: ['An invitation sent to an address with a plus sign now arrives.'],
    },
];
var kindColor = { New: 'success', Improved: 'info', Fixed: 'default' };
var items = entries.map(function (_a) {
    var id = _a.id, title = _a.title;
    return ({ id: id, label: title });
});
export default function ChangelogOnePage() {
    return (<PageShell aside={<OnThisPage items={items} aria-label="Entries"/>}>
      <Stack gap="giant">
        <PageHeader level={1} title="Changelog" lede="What changed in Acme, newest first."/>
        <Stack gap="giant">
          {entries.map(function (entry) { return (<Stack key={entry.id} gap="large">
              <Heading level={2} size="h5" id={entry.id}>{entry.title}</Heading>
              <Cluster>
                <Tag variant="contained" size="small" color={kindColor[entry.kind]} label={entry.kind}/>
                <Paragraph tone="secondary" size="body2" measure="none">{entry.date}</Paragraph>
              </Cluster>
              <List marker="dot" size="body1" items={entry.changes}/>
            </Stack>); })}
        </Stack>
      </Stack>
    </PageShell>);
}
