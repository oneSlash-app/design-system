'use client';
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import OnThisPage from '../../components/onThisPage';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Tag from '../../components/tag';
import List from '../../components/list';
import { Cluster, Stack } from '../../components/layout';
// Made-up entries, newest first, under the month they came out in.
// The prefix keeps ids unique where several examples share a page. A real site uses the slug: '/changelog#pin-a-message'.
var months = [
    {
        id: 'changelog-month-2026-11',
        label: 'November 2026',
        entries: [
            { id: 'changelog-month-row-pin-a-message', date: 'Nov 12, 2026', kind: 'New', title: 'Pin a message to a channel', changes: ['Pin any message from its menu. Pins show at the top of the channel.', 'A channel holds up to 10 pins. Unpin one to add another.'] },
            { id: 'changelog-month-row-faster-notes', date: 'Nov 5, 2026', kind: 'Improved', title: 'Notes open faster', changes: ['A long note shows its first screen at once.', 'Search results open on the line that matched.'] },
        ],
    },
    {
        id: 'changelog-month-2026-10',
        label: 'October 2026',
        entries: [
            { id: 'changelog-month-row-export-fix', date: 'Oct 29, 2026', kind: 'Fixed', title: 'Export keeps the order of a note', changes: ['A PDF export no longer puts a list after the text that followed it.', 'An export with a table no longer cuts off the last column.'] },
            { id: 'changelog-month-row-agent-sources', date: 'Oct 22, 2026', kind: 'New', title: 'The agent names its sources', changes: ['Every answer lists the notes and messages it used.', 'Open a source from the list to see it in place.'] },
            { id: 'changelog-month-row-invite-fix', date: 'Oct 15, 2026', kind: 'Fixed', title: 'Invitations to a second address', changes: ['An invitation sent to an address with a plus sign now arrives.'] },
            { id: 'changelog-month-row-task-filters', date: 'Oct 8, 2026', kind: 'Improved', title: 'Task filters stay as you left them', changes: ['A task list opens with the filters you used last.'] },
        ],
    },
    {
        id: 'changelog-month-2026-09',
        label: 'September 2026',
        entries: [
            { id: 'changelog-month-row-dark-theme', date: 'Sep 17, 2026', kind: 'New', title: 'A dark theme', changes: ['Choose light, dark or the system setting in your profile.'] },
            { id: 'changelog-month-row-channel-order', date: 'Sep 3, 2026', kind: 'Fixed', title: 'Channels keep their order', changes: ['The sidebar no longer re-sorts a channel you moved.'] },
        ],
    },
];
var kindColor = { New: 'success', Improved: 'info', Fixed: 'default' };
// The row draws the months only. With the entries in it too, a link to an entry lands below the row.
var items = months.flatMap(function (month) { return __spreadArray([
    { id: month.id, label: month.label }
], month.entries.map(function (_a) {
    var id = _a.id, title = _a.title;
    return ({ id: id, label: title, level: 3 });
}), true); });
export default function ChangelogMonthRow() {
    return (<PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Changelog" lede="What changed in Acme, newest first."/>
        {/* Right inside the element that holds the months, so it stays in view until the last one ends. */}
        <OnThisPage layout="row" items={items} aria-label="Months"/>
        {months.map(function (month) { return (<Stack key={month.id} gap="xxlarge">
            <Heading level={2} size="h4" id={month.id}>{month.label}</Heading>
            <Stack gap="huge">
              {month.entries.map(function (entry) { return (<Stack key={entry.id} gap="large">
                  <Heading level={3} size="h5" id={entry.id}>{entry.title}</Heading>
                  <Cluster>
                    <Tag variant="contained" size="small" color={kindColor[entry.kind]} label={entry.kind}/>
                    <Paragraph tone="secondary" size="body2" measure="none">{entry.date}</Paragraph>
                  </Cluster>
                  <List marker="dot" size="body1" items={entry.changes}/>
                </Stack>); })}
            </Stack>
          </Stack>); })}
      </Stack>
    </PageShell>);
}
