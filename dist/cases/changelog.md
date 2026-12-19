# Changelog

A visitor or a customer wants to know what changed in the product lately, and may be sent to one change from a message.

For: a marketing site

## Do

- Use `PageHeader` with `level={1}`: the title 'Changelog' is the one level 1 heading, with a `lede` that says the order.
- Put the newest entry first.
- Make each entry a level 2 `Heading` with an `id` of its own, or level 3 in `month-row`. A link to `/changelog#pin-a-message` goes straight to it. `PageShell` gives it a scroll margin under a header only when it has an `aside`, as `one-page` does. In `month-row` the row gives it.
- Put the entry's kind and its date under its heading: a `Tag` ('New' in success, 'Improved' in info, 'Fixed' in the default color) and the date as 'Nov 12, 2026'. Both are plain text a screen reader reads.
- List what changed in a `List` with `marker="dot"`, one change to a line, in words a customer uses.
- Put `OnThisPage` in the `aside` of `PageShell` for `one-page`, with the entries' titles, so a long log has a list of entries beside it.
- Show one month in `by-month`, and use `Pagination` with `getHref`, one page for each month, so the month is in the address (`'/changelog?month=2026-10'`). Name it 'Months', and say the month in the `lede`: 'October 2026, newest first.'
- Make Next go to the older month in `by-month`, as it does on the blog, so a person reads back in time.
- Make each month a level 2 `Heading` with an `id` in `month-row`, such as 'October 2026', with its entries under it.
- Put `OnThisPage layout="row"` named 'Months' over the months in `month-row`, right inside the element that holds them, so it stays under the header as the page scrolls. Give it the entries too, with `level: 3`. The row does not draw them, and a link to one then lands below the row.

## Don't

- Do not leave an entry without a date. A person needs to know how old a change is.
- Do not write an entry as a post. It is a title and a list of changes, and a link to the full post when there is one.
- Do not use an `Accordion` for the entries. A person looks for a change with find in page.
- Do not name a kind that is a feeling, such as 'Exciting'. Use New, Improved or Fixed.
- Do not move the month by script only. The address must change, so a month can be shared and the Back button works.
- Do not use `TabsContainer` for the months in `month-row`. They move on one page and change no panel, and a link gives each month an address.
- Do not add an infinite scroll. It hides the footer and the older months.

## Option: All entries on one page

Use when: A few entries a month, so the whole log is a page or two long.

Uses: `Cluster`, `Heading`, `List`, `OnThisPage`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`, `Tag`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import OnThisPage from 'oneslash-design-system/components/onThisPage';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Tag from 'oneslash-design-system/components/tag';
import List from 'oneslash-design-system/components/list';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

type Kind = 'New' | 'Improved' | 'Fixed';

// Made-up entries, newest first. Each has an id, so a link can go straight to it.
// The prefix keeps ids unique where several examples share a page. A real site uses the slug: '/changelog#pin-a-message'.
const entries: { id: string; date: string; kind: Kind; title: string; changes: string[] }[] = [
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

const kindColor = { New: 'success', Improved: 'info', Fixed: 'default' } as const;

const items = entries.map(({ id, title }) => ({ id, label: title }));

export default function ChangelogOnePage() {
  return (
    <PageShell aside={<OnThisPage items={items} aria-label="Entries" />}>
      <Stack gap="giant">
        <PageHeader level={1} title="Changelog" lede="What changed in Acme, newest first." />
        <Stack gap="giant">
          {entries.map((entry) => (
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
      </Stack>
    </PageShell>
  );
}
```

## Option: One month at a time

Use when: Many entries, so a page of the whole log would be long and slow.

Uses: `Cluster`, `Heading`, `List`, `PageHeader`, `PageShell`, `Pagination`, `Paragraph`, `Stack`, `Tag`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Tag from 'oneslash-design-system/components/tag';
import List from 'oneslash-design-system/components/list';
import Pagination from 'oneslash-design-system/components/pagination';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: A row of months over one page

Use when: A few months fit on one page, and people look for a month.

Uses: `Cluster`, `Heading`, `List`, `OnThisPage`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`, `Tag`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import OnThisPage from 'oneslash-design-system/components/onThisPage';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Tag from 'oneslash-design-system/components/tag';
import List from 'oneslash-design-system/components/list';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

type Kind = 'New' | 'Improved' | 'Fixed';

// Made-up entries, newest first, under the month they came out in.
// The prefix keeps ids unique where several examples share a page. A real site uses the slug: '/changelog#pin-a-message'.
const months: { id: string; label: string; entries: { id: string; date: string; kind: Kind; title: string; changes: string[] }[] }[] = [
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

const kindColor = { New: 'success', Improved: 'info', Fixed: 'default' } as const;

// The row draws the months only. With the entries in it too, a link to an entry lands below the row.
const items = months.flatMap((month) => [
  { id: month.id, label: month.label },
  ...month.entries.map(({ id, title }) => ({ id, label: title, level: 3 as const })),
]);

export default function ChangelogMonthRow() {
  return (
    <PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Changelog" lede="What changed in Acme, newest first." />
        {/* Right inside the element that holds the months, so it stays in view until the last one ends. */}
        <OnThisPage layout="row" items={items} aria-label="Months" />
        {months.map((month) => (
          <Stack key={month.id} gap="xxlarge">
            <Heading level={2} size="h4" id={month.id}>{month.label}</Heading>
            <Stack gap="huge">
              {month.entries.map((entry) => (
                <Stack key={entry.id} gap="large">
                  <Heading level={3} size="h5" id={entry.id}>{entry.title}</Heading>
                  <Cluster>
                    <Tag variant="contained" size="small" color={kindColor[entry.kind]} label={entry.kind} />
                    <Paragraph tone="secondary" size="body2" measure="none">{entry.date}</Paragraph>
                  </Cluster>
                  <List marker="dot" size="body1" items={entry.changes} />
                </Stack>
              ))}
            </Stack>
          </Stack>
        ))}
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple show the log in a `List` with a section for each month. On Android use a `LazyColumn` with sticky month headers.
