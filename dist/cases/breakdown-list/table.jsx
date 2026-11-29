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
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatCount, formatMoney, formatPercent } from '../../components/formatNumber';
import { Center, Stack } from '../../components/layout';
// A real app counts these on the server.
var models = [
    { name: 'Atlas Large', responses: 5120, cost: 61.4 },
    { name: 'Atlas Medium', responses: 3010, cost: 18.06 },
    { name: 'Birch 4', responses: 1680, cost: 12.3 },
    { name: 'Birch 4 Mini', responses: 960, cost: 1.92 },
    { name: 'Cedar Pro', responses: 620, cost: 4.65 },
    { name: 'Cedar Lite', responses: 410, cost: 0.41 },
    { name: 'Delta 2', responses: 280, cost: 0.84 },
    { name: 'Delta 1', responses: 170, cost: 0.17 },
    { name: 'Elm', responses: 90, cost: 0.004 },
    { name: 'Fern', responses: 60, cost: 0 },
];
// Largest first: the table is sorted by its main number.
var rows = __spreadArray([], models, true).sort(function (a, b) { return b.responses - a.responses; });
var total = rows.reduce(function (sum, m) { return sum + m.responses; }, 0);
var totalCost = rows.reduce(function (sum, m) { return sum + m.cost; }, 0);
export default function BreakdownListTable() {
    return (<Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={2} size="h6">Responses and cost by model</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">{formatCount(total)} responses this month, largest first.</Paragraph>
        </Stack>
        {/* A named table sits in a region that scrolls sideways by itself, so the page never does. */}
        <TableContainer aria-label="Responses and cost by model" minWidth="520px">
          <TableHeader>
            <TableRow>
              <TableHeaderCell>Model</TableHeaderCell>
              <TableHeaderCell align="right" width="120px" sort="descending">Responses</TableHeaderCell>
              <TableHeaderCell align="right" width="90px">Share</TableHeaderCell>
              <TableHeaderCell align="right" width="110px">Cost</TableHeaderCell>
            </TableRow>
          </TableHeader>
          {rows.map(function (m) { return (<TableRow key={m.name}>
              <TableCell>{m.name}</TableCell>
              <TableCell align="right" width="120px">{formatCount(m.responses)}</TableCell>
              <TableCell align="right" width="90px">{formatPercent(m.responses / total)}</TableCell>
              <TableCell align="right" width="110px">{formatMoney(m.cost)}</TableCell>
            </TableRow>); })}
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell align="right" width="120px">{formatCount(total)}</TableCell>
            <TableCell align="right" width="90px">{formatPercent(1)}</TableCell>
            <TableCell align="right" width="110px">{formatMoney(totalCost)}</TableCell>
          </TableRow>
        </TableContainer>
      </Stack>
    </Center>);
}
