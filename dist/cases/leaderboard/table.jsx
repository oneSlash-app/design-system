'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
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
var people = [
    { name: 'Ben Carter', comments: 42, replies: 31, previous: 0 },
    { name: 'Omar Reyes', comments: 58, replies: 44, previous: 52 },
    { name: 'Ana Silva', comments: 9, replies: 15, previous: 12 },
    { name: 'Mia Park', comments: 42, replies: 18, previous: 40 },
    { name: 'Leo Grant', comments: 21, replies: 9, previous: 14 },
    { name: 'Dana Lee', comments: 30, replies: 27, previous: 30 },
];
// Sorted by comments, largest first. People with the same count share a rank, and the next rank skips: 1, 2, 2, 4.
var sorted = __spreadArray([], people, true).sort(function (a, b) { return b.comments - a.comments || a.name.localeCompare(b.name); });
var ranked = sorted.map(function (p) { return (__assign(__assign({}, p), { rank: sorted.findIndex(function (q) { return q.comments === p.comments; }) + 1 })); });
var PAGE_SIZE = 25;
export default function LeaderboardTable() {
    var _a = useState(1), page = _a[0], setPage = _a[1];
    var pageCount = Math.ceil(ranked.length / PAGE_SIZE);
    var rows = ranked.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    return (<Center width="page">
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
              {rows.map(function (p) { return (<TableRow key={p.name}>
                  <TableCell align="right" width="64px">{String(p.rank)}</TableCell>
                  <TableCell>
                    <Cluster gap="small">
                      <UserImage userHandle={p.name} decorative size={24}/>
                      <Paragraph size="body2" measure="none">{p.name}</Paragraph>
                    </Cluster>
                  </TableCell>
                  <TableCell align="right" width="110px">{formatCount(p.comments)}</TableCell>
                  <TableCell align="right" width="90px">{formatCount(p.replies)}</TableCell>
                  <TableCell align="right" width="200px">{formatChange(p.comments, p.previous, 'week').text}</TableCell>
                </TableRow>); })}
            </TableContainer>
            {/* Past 25 people the table pages. With one page, Pagination draws nothing. */}
            <Pagination page={page} pageCount={pageCount} onPageChange={setPage} aria-label="Pages of people" scrollTargetId="leaderboard-table-people"/>
          </Stack>
        </SettingsSection>
      </Stack>
    </Center>);
}
