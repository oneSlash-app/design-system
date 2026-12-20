# Audit log

An admin reads who did what and when in the workspace, to check on security and on changes.

For: an app

## Do

- Use this case for the whole record of a workspace, which nobody can change. Use the case 'History and activity' for what happened on one task or one document.
- Follow the case 'Data table page' for the page: a `TitleBar` named 'Audit log', and under it the count with its unit, '100 of 312 events, last 30 days.'
- Say once, under the count, how long events are kept, that they cannot be changed, and whose clock the times use: 'Times are in Pacific Time.'
- Name the table with `TableContainer aria-label="Audit log"` and give it a `minWidth`. A phone scrolls the table inside its named region, never the page.
- Show three columns: Time, Done By and Event. Show the newest first, always.
- Write each time in full, with the year, with `TimeStamp dateFormat="written"`: 'Nov 16, 2026, 2:40 PM'. Pass the `timeZone` that the line names, so the times read the same on every computer.
- Write each event as what was done, with the names and values: 'Changed the role of Mia Park from member to admin'.
- Show who did it with a small `UserImage` and the name. Show the agent with its icon face and its own name, as the rule 'An agent says what it is' says.
- Say in an agent's event who asked for it or approved it: 'Merged pull request 42, approved by Dana Lee'.
- Filter by who did it, by action and by date. Give each filter its own Button whose label is the current choice, with a chevron, as the case 'Scope picker' says: 'Anyone', 'Any Action', 'Last 30 Days'.
- Open each filter as the case 'Filter menu' says: a navigable menu of `menuitemradio` items that closes on a choice. Put the choice that turns the filter off first, then a `Line`.
- List the agent in the 'Done By' filter, after the people.
- Use presets for the date. Open the page on the last 30 days.
- Give a filter that is on a secondary Button, and add `aria-label` that starts with the label: 'Ben Carter, filter by who did it'.
- Go back to page 1 after a filter changes. Show 25 events a page with `Pagination` named 'Audit log pages', and pass `scrollTargetId`.
- Follow the case 'Empty search' when no event matches: name the filters, and offer 'Clear Filters'. It turns every filter off, and focus goes to the first filter Button.
- Put a secondary 'Export CSV' Button in the `TitleBar`. It exports what the filters leave, on every page. It is `loading` while the file is made, and keeps its label.
- Say what was exported in a toast, with the count and the file name: 'Exported 100 events to acme-audit-log.csv.'
- Write the export to the log as an event of its own: 'Exported 100 events from the audit log'.
- Show the case 'No access' to a person who is not an admin: 'You do not have access to Audit log', and who to ask.
- Show 'No events yet' in an `EmptyBox` for a new workspace, with what will appear there.

## Don't

- Do not give a row an Edit, a Delete or a More menu. A row is only read.
- Do not let a person sort the log. It is always newest first, and a filter narrows it.
- Do not show a relative time, such as '2 hours ago', or a date with no year.
- Do not show the name of the code's event, such as 'member.role_change', or an id in place of a name.
- Do not color an event by its kind. A color with no word means nothing to a screen reader.
- Do not show an agent's action under the name of the person who asked for it.
- Do not export only the page on screen.
- Do not hide the page from the navigation and show a 404 to a person who followed a link to it.
- Do not show the list's empty text, 'No events yet', when the filters found nothing or the log failed to load.

## Example: Table with filters and an export

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `Line`, `Menu`, `MenuItem`, `Pagination`, `Paragraph`, `Popover`, `Stack`, `Surface`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `TimeStamp`, `TitleBar`, `Toaster`, `UserImage`, `dismissToast`, `formatCount`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot, ChevronDown, Download, Search } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Surface from 'oneslash-design-system/components/surface';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Button from 'oneslash-design-system/components/button';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import UserImage from 'oneslash-design-system/components/userImage';
import Pagination from 'oneslash-design-system/components/pagination';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatCount } from 'oneslash-design-system/components/formatNumber';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Kind = 'members' | 'billing' | 'keys' | 'settings' | 'logins' | 'agent';
type Event = { id: string; at: number; who: string; kind: Kind; what: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const agentName = 'Acme Agent';
// Everyone who can show in the log. The agent is listed under its own name, after the people.
const people = ['Dana Lee', 'Ben Carter', 'Omar Reyes', 'Mia Park'];

// `label` is the menu item, in Title Case. `current` names the choice in the line under the title.
const kinds: { value: Kind; label: string; current: string }[] = [
  { value: 'members', label: 'Members', current: 'members' },
  { value: 'billing', label: 'Billing', current: 'billing' },
  { value: 'keys', label: 'API Keys', current: 'API keys' },
  { value: 'settings', label: 'Settings', current: 'settings' },
  { value: 'logins', label: 'Log Ins', current: 'log ins' },
  { value: 'agent', label: 'Agent Actions', current: 'agent actions' },
];
// A range is a preset, as the case 'Filter menu' says. `hours` is how far back it reaches.
const ranges = [
  { value: 'day', label: 'Last 24 Hours', current: 'last 24 hours', hours: 24 },
  { value: 'week', label: 'Last 7 Days', current: 'last 7 days', hours: 24 * 7 },
  { value: 'month', label: 'Last 30 Days', current: 'last 30 days', hours: 24 * 30 },
  { value: 'quarter', label: 'Last 90 Days', current: 'last 90 days', hours: 24 * 90 },
  { value: 'all', label: 'All Time', current: 'all time', hours: Infinity },
];

// What each person did, written as the rest of a sentence that starts with their name.
// An agent's action says who asked for it or approved it.
const actions: { who: string; kind: Kind; what: string }[] = [
  { who: 'Dana Lee', kind: 'members', what: 'Invited Leo Grant as a member' },
  { who: agentName, kind: 'agent', what: 'Merged pull request 42, approved by Dana Lee' },
  { who: 'Ben Carter', kind: 'keys', what: "Created the API key 'Deploy'" },
  { who: 'Omar Reyes', kind: 'logins', what: 'Logged in from a new device' },
  { who: 'Dana Lee', kind: 'billing', what: 'Changed the plan from Pro to Business' },
  { who: 'Mia Park', kind: 'settings', what: 'Changed the workspace name to Acme Design' },
  { who: 'Ben Carter', kind: 'members', what: 'Changed the role of Mia Park from member to admin' },
  { who: agentName, kind: 'agent', what: 'Sent the weekly report, asked by Ben Carter' },
  { who: 'Dana Lee', kind: 'keys', what: "Revoked the API key 'Old laptop'" },
  { who: 'Omar Reyes', kind: 'settings', what: 'Turned on two-step login for everyone' },
  { who: 'Ben Carter', kind: 'billing', what: 'Updated the payment method' },
  { who: 'Mia Park', kind: 'logins', what: 'Logged in from a new device' },
  { who: 'Dana Lee', kind: 'members', what: 'Removed Ana Silva from the workspace' },
];

// The zone the line under the count names. Every time in the table is printed in it.
const TIME_ZONE = 'America/Los_Angeles';
// 'Now' in the example is Nov 16, 2026, 2:40 PM Pacific Time, which is 8 hours behind UTC in November.
const NOW = Date.UTC(2026, 10, 16, 22, 40);
const HOUR = 60 * 60 * 1000;
// A real app asks the server for one page. This makes the 312 events the server would hold, newest first.
const firstEvents: Event[] = Array.from({ length: 312 }, (_, i) => {
  const at = NOW - (i * 7 + 2) * HOUR - ((i * 13) % 60) * 60 * 1000;
  const action = actions[(i * 5 + 1) % actions.length];
  // Each merge is of its own pull request.
  return { id: `e-${i}`, at, ...action, what: action.what.replace('request 42', `request ${420 - i}`) };
});

const PAGE_SIZE = 25;

export default function AuditLogTable() {
  const [events, setEvents] = useState(firstEvents);
  // null means the filter is off. The range always has a choice, and opens on the last 30 days.
  const [who, setWho] = useState<string | null>(null);
  const [kind, setKind] = useState<Kind | null>(null);
  const [range, setRange] = useState('month');
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);

  const [menu, setMenu] = useState<'who' | 'kind' | 'range'>('who');
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const whoButton = useRef<Focusable>(null);

  // On unmount it stops the export and closes every toast it opened.
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      toastIds.current.forEach((id) => dismissToast(id));
      toastIds.current = [];
    },
    [],
  );

  const currentKind = kinds.find((k) => k.value === kind);
  const currentRange = ranges.find((r) => r.value === range) ?? ranges[2];
  const found = events.filter((e) => (who === null || e.who === who) && (kind === null || e.kind === kind) && NOW - e.at <= currentRange.hours * HOUR);
  const pageCount = Math.ceil(found.length / PAGE_SIZE);
  const rows = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // The line under the title says the total, and what the filters leave.
  const parts = [who, currentKind?.current, range !== 'all' ? currentRange.current : null].filter(Boolean);
  const eventsWord = (n: number) => (n === 1 ? 'event' : 'events');
  const countLine =
    parts.length > 0
      ? `${formatCount(found.length)} of ${formatCount(events.length)} events, ${parts.join(', ')}.`
      : `${formatCount(events.length)} ${eventsWord(events.length)}`;

  function toggleMenu(which: 'who' | 'kind' | 'range', anchor: HTMLElement) {
    if (menuOpen && menu === which) {
      setMenuOpen(false);
      return;
    }
    setMenu(which);
    setMenuAnchor(anchor);
    setMenuOpen(true);
  }

  // A new filter goes back to page 1: page 4 of the old list means nothing in the new one.
  function choose(next: { who?: string | null; kind?: Kind | null; range?: string }) {
    if (next.who !== undefined) setWho(next.who);
    if (next.kind !== undefined) setKind(next.kind);
    if (next.range !== undefined) setRange(next.range);
    setPage(1);
    setMenuOpen(false);
  }

  // The Button goes away with the empty text, so focus goes to the first filter.
  function clearFilters() {
    choose({ who: null, kind: null, range: 'all' });
    whoButton.current?.focus();
  }

  // The file holds what the filters leave, every page of it. An export is an event too, so it is written to the log.
  function exportEvents() {
    if (exporting) return;
    setExporting(true);
    const count = found.length;
    // Stands in for the server making the file. A real app starts the download here.
    timer.current = setTimeout(() => {
      setExporting(false);
      setEvents((list) => [
        { id: `e-export-${list.length}`, at: NOW, who: 'Dana Lee', kind: 'settings', what: `Exported ${formatCount(count)} ${eventsWord(count)} from the audit log` },
        ...list,
      ]);
      toastIds.current.push(toast({ type: 'success', message: `Exported ${formatCount(count)} ${eventsWord(count)} to acme-audit-log.csv.` }));
    }, 900);
  }

  // The label is the current choice, and the chevron says it opens a menu, as the case 'Scope picker' says.
  function filterButton(which: 'who' | 'kind' | 'range', label: string, on: boolean, does: string) {
    return (
      <Button
        ref={which === 'who' ? whoButton : undefined}
        size="small"
        type={on ? 'secondary' : 'tertiary'}
        state={menuOpen && menu === which ? 'selected' : 'enabled'}
        label={label}
        actionIcon={ChevronDown}
        aria-label={`${label}, ${does}`}
        aria-haspopup="menu"
        aria-expanded={menuOpen && menu === which}
        onClickButton={(e: { currentTarget: HTMLElement }) => toggleMenu(which, e.currentTarget)}
      />
    );
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <TitleBar
            title="Audit log"
            id="audit-log-table-top"
            actions={
              <Button
                size="small"
                type="secondary"
                state={found.length === 0 ? 'disabled' : 'enabled'}
                label="Export CSV"
                decoIcon={Download}
                loading={exporting}
                onClickButton={exportEvents}
              />
            }
          />
          <Paragraph role="status" tone="secondary" size="body2" measure="none">{countLine}</Paragraph>
          {/* Said once, on the page: how long the log is kept, that nobody can change it, and whose clock the times use. */}
          <Paragraph tone="secondary" size="body2" measure="none">
            Events are kept for 1 year and cannot be changed or deleted. Times are in Pacific Time.
          </Paragraph>
        </Stack>

        {/* Three filters, so each is a Button that names its own choice. An icon could not say which is which. */}
        <Cluster gap="small">
          {filterButton('who', who ?? 'Anyone', who !== null, 'filter by who did it')}
          {filterButton('kind', currentKind?.label ?? 'Any Action', kind !== null, 'filter by action')}
          {filterButton('range', currentRange.label, range !== 'all', 'filter by date')}
        </Cluster>

        {/* A real app shows 10 Skeleton rows while a page loads and the case 'Load failure' when it fails, as the case 'Data table page' says. */}
        {events.length === 0 ? (
          // A new workspace has none. The rule 'An empty list says what will fill it' says what to write.
          <Surface minHeight="tall" align="center">
            <EmptyBox size="large" text="No events yet" secondText="Changes to members, billing, API keys and settings appear here." />
          </Surface>
        ) : found.length === 0 ? (
          // The case 'Empty search': what was looked for, and a way to clear it.
          <Surface minHeight="tall" align="center">
            <EmptyBox
              size="large"
              icon={Search}
              text={`No events match ${parts.join(', ')}`}
              secondText="Choose another filter, or clear the filters."
              action={<Button size="medium" type="secondary" state="enabled" label="Clear Filters" onClickButton={clearFilters} />}
            />
          </Surface>
        ) : (
          // Newest first, always. The log has no sort, no More menu and no row action: a row is only read.
          <TableContainer aria-label="Audit log" minWidth="640px">
            <TableHeader>
              <TableRow>
                <TableHeaderCell width="200px">Time</TableHeaderCell>
                <TableHeaderCell width="170px">Done By</TableHeaderCell>
                <TableHeaderCell>Event</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {rows.map((e) => (
              <TableRow key={e.id}>
                <TableCell width="200px">
                  {/* The exact time, with the year: 'Nov 16, 2026, 2:40 PM'. */}
                  <TimeStamp createdAt={e.at} dateFormat="written" timeZone={TIME_ZONE} textSize="medium" textColor="primary" />
                </TableCell>
                <TableCell width="170px">
                  {/* The agent shows its icon face and its own name, never a person's. */}
                  <Cluster gap="small">
                    {e.who === agentName ? <UserImage userHandle={e.who} icon={Bot} size={20} decorative /> : <UserImage userHandle={e.who} size={20} decorative />}
                    {e.who}
                  </Cluster>
                </TableCell>
                <TableCell>{e.what}</TableCell>
              </TableRow>
            ))}
          </TableContainer>
        )}

        {/* It shows nothing with one page. A real app also passes `getHref`, so each page has an address. */}
        <Pagination aria-label="Audit log pages" page={page} pageCount={pageCount} onPageChange={setPage} scrollTargetId="audit-log-table-top" />
      </Stack>

      {/* One menu is open at a time. Each gives focus back to its own Button. */}
      <Popover open={menuOpen && menu === 'who'} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label="Filter by who did it" width={220}>
          <MenuItem size="small" label="Anyone" isSelected={who === null} role="menuitemradio" onClick={() => choose({ who: null })} />
          <Line />
          {people.map((p) => (
            <MenuItem key={p} size="small" label={p} isSelected={who === p} role="menuitemradio" onClick={() => choose({ who: p })} />
          ))}
          <MenuItem size="small" label={agentName} isSelected={who === agentName} role="menuitemradio" onClick={() => choose({ who: agentName })} />
        </Menu>
      </Popover>
      <Popover open={menuOpen && menu === 'kind'} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label="Filter by action" width={220}>
          <MenuItem size="small" label="Any Action" isSelected={kind === null} role="menuitemradio" onClick={() => choose({ kind: null })} />
          <Line />
          {kinds.map((k) => (
            <MenuItem key={k.value} size="small" label={k.label} isSelected={kind === k.value} role="menuitemradio" onClick={() => choose({ kind: k.value })} />
          ))}
        </Menu>
      </Popover>
      <Popover open={menuOpen && menu === 'range'} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label="Filter by date" width={220}>
          {ranges.map((r) => (
            <MenuItem key={r.value} size="small" label={r.label} isSelected={range === r.value} role="menuitemradio" onClick={() => choose({ range: r.value })} />
          ))}
        </Menu>
      </Popover>
    </Center>
  );
}
```

## Native

On Apple use a `Table` on a Mac and a `List` on a phone, with a `Menu` in the toolbar for each filter and `ShareLink` or `fileExporter` for the export. On Android use a `LazyColumn` with filter chips above it, and the system share sheet for the file.
