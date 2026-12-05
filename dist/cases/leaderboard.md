# Leaderboard

A dashboard shows who did the most of something over its range, such as who left the most comments this week.

For: an app

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Say what is counted and over which range, in the title and the description: 'Most active this week', 'Comments each person left from Nov 10 to Nov 16, 2026'.
- Show the top five in a `SettingsSection` as a `List marker="number"`, so the list's numbers are the ranks.
- Make each row a `Cluster justify="between"`: the face as `UserImage decorative size={24}` and the name, then the count with its unit, '42 comments', and the change beside it. On a phone they wrap under the name.
- Write the change in words with `formatChange`: 'Up 12% from last week', 'New this week'.
- List people with the same count in the top five by name. The table shows the shared rank.
- Show the person viewing their own row under the list, with their rank, when they are not in the top five.
- End the list with a `Link` 'See All People' to the table of everyone.
- Show everyone in a table, as the case 'Breakdown of a total' says: Rank, Person, Comments, Replies and Change. Mark the sorted column with `sort`, and right-align the numbers. Leave out the Total row: a ranking is read by person.
- Give people with the same count the same rank in the table, and skip the next: '2', '2', '4'.
- Page the table with `Pagination` past 25 people.
- Leave out the person viewing only when the heading says so, such as 'Most active this week, besides you'.

## Don't

- Do not give the top people medals, crowns or their own colors.
- Do not show the change as an arrow alone, or as a percent with no period.
- Do not draw a bar against the top person. The rank and the number say it, and a bar with no total reads like a share.
- Do not show a count with no unit.

## Option: Ranked list

Use when: The top five or so people, read in order on a dashboard.

Uses: `Center`, `Cluster`, `Heading`, `Link`, `List`, `Paragraph`, `SettingsSection`, `Stack`, `UserImage`, `formatChange`, `formatCount`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import List from 'oneslash-design-system/components/list';
import UserImage from 'oneslash-design-system/components/userImage';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import { formatChange, formatCount } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app counts these on the server, largest first. `previous` is last week's count.
// The table example has a tie for second; this list has none, since its numbers are the ranks.
const people = [
  { name: 'Omar Reyes', comments: 58, previous: 52 },
  { name: 'Ben Carter', comments: 42, previous: 0 },
  { name: 'Mia Park', comments: 37, previous: 41 },
  { name: 'Dana Lee', comments: 30, previous: 30 },
  { name: 'Leo Grant', comments: 21, previous: 14 },
  { name: 'Ana Silva', comments: 9, previous: 12 },
];

const top = people.slice(0, 5);

export default function LeaderboardRanked() {
  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Dashboard</Heading>
        <SettingsSection title="Most active this week" description="Comments each person left from Nov 10 to Nov 16, 2026" id="leaderboard-ranked-people">
          <Stack gap="large">
            {/* The list's numbers are the ranks. The count and the change say the rest, so there are no bars. */}
            <List
              marker="number"
              items={top.map((p) => (
                <Cluster key={p.name} justify="between" gap="small">
                  <Cluster gap="small">
                    <UserImage userHandle={p.name} decorative size={24} />
                    <Paragraph measure="none">{p.name}</Paragraph>
                  </Cluster>
                  <Cluster gap="small">
                    <Paragraph measure="none">{`${formatCount(p.comments)} ${p.comments === 1 ? 'comment' : 'comments'}`}</Paragraph>
                    <Paragraph size="body2" tone="secondary" measure="none">{formatChange(p.comments, p.previous, 'week').text}</Paragraph>
                  </Cluster>
                </Cluster>
              ))}
            />
            {/* A real app goes to the table of everyone. */}
            <Link href="/people" size="body2">See All People</Link>
          </Stack>
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```

## Option: Table of everyone

Use when: Everyone, sorted and compared on more than one number.

Uses: `Center`, `Cluster`, `Heading`, `Pagination`, `Paragraph`, `SettingsSection`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `UserImage`, `formatChange`, `formatCount`

```tsx
'use client';
import { useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import UserImage from 'oneslash-design-system/components/userImage';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Pagination from 'oneslash-design-system/components/pagination';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatChange, formatCount } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app counts these on the server. `previous` is last week's count of comments.
const people = [
  { name: 'Ben Carter', comments: 42, replies: 31, previous: 0 },
  { name: 'Omar Reyes', comments: 58, replies: 44, previous: 52 },
  { name: 'Ana Silva', comments: 9, replies: 15, previous: 12 },
  { name: 'Mia Park', comments: 42, replies: 18, previous: 40 },
  { name: 'Leo Grant', comments: 21, replies: 9, previous: 14 },
  { name: 'Dana Lee', comments: 30, replies: 27, previous: 30 },
];

// Sorted by comments, largest first. People with the same count share a rank, and the next rank skips: 1, 2, 2, 4.
const sorted = [...people].sort((a, b) => b.comments - a.comments || a.name.localeCompare(b.name));
const ranked = sorted.map((p) => ({ ...p, rank: sorted.findIndex((q) => q.comments === p.comments) + 1 }));

const PAGE_SIZE = 25;

export default function LeaderboardTable() {
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(ranked.length / PAGE_SIZE);
  const rows = ranked.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">People</Heading>
        <SettingsSection title="Comments by person this week" description="Everyone who commented from Nov 10 to Nov 16, 2026, by comments" id="leaderboard-table-people">
          <Stack gap="large">
            {/* A named table sits in a region that scrolls sideways by itself, so the page never does. */}
            <TableContainer aria-label="Comments by person this week" minWidth="640px">
              <TableHeader>
                <TableRow>
                  <TableHeaderCell align="right" width="64px">Rank</TableHeaderCell>
                  <TableHeaderCell>Person</TableHeaderCell>
                  <TableHeaderCell align="right" width="110px" sort="descending">Comments</TableHeaderCell>
                  <TableHeaderCell align="right" width="90px">Replies</TableHeaderCell>
                  <TableHeaderCell align="right" width="200px">Change</TableHeaderCell>
                </TableRow>
              </TableHeader>
              {rows.map((p) => (
                <TableRow key={p.name}>
                  <TableCell align="right" width="64px">{String(p.rank)}</TableCell>
                  <TableCell>
                    <Cluster gap="small">
                      <UserImage userHandle={p.name} decorative size={24} />
                      <Paragraph size="body2" measure="none">{p.name}</Paragraph>
                    </Cluster>
                  </TableCell>
                  <TableCell align="right" width="110px">{formatCount(p.comments)}</TableCell>
                  <TableCell align="right" width="90px">{formatCount(p.replies)}</TableCell>
                  <TableCell align="right" width="200px">{formatChange(p.comments, p.previous, 'week').text}</TableCell>
                </TableRow>
              ))}
            </TableContainer>
            {/* Past 25 people the table pages. With one page, Pagination draws nothing. */}
            <Pagination page={page} pageCount={pageCount} onPageChange={setPage} aria-label="Pages of people" scrollTargetId="leaderboard-table-people" />
          </Stack>
        </SettingsSection>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a `List` of rows with the rank, a face, the name and the count with `monospacedDigit()`, and a `Table` for everyone on a Mac or iPad. On Android use a `LazyColumn` of rows, and a table screen for everyone.
