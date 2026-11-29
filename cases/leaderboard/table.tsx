'use client';
import { useState } from 'react';
import Heading from '../../components/heading';
import SettingsSection from '../../components/settingsSection';
import UserImage from '../../components/userImage';
import Paragraph from '../../components/paragraph';
import Pagination from '../../components/pagination';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatChange, formatCount } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';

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
