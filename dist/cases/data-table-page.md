# Data table page

A page is one long table of records, such as invoices or customers, that a person searches, sorts and acts on.

For: an app

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Put the page in `AppShell` as the case 'App shell' says, with a `TitleBar` named for the records: 'Invoices'. Under it say the total and its unit: '290 invoices'.
- Put search and a filter above the table, in a row at the end. Use the case 'Collapsible search' for the search, so the row fits a phone, and the case 'Filter menu' for the filter.
- Say what search and filter leave in the line under the title: '43 of 290 invoices match "plum", past due.'
- Wait a moment after the last key before you ask the server for a search.
- Sort a column with the Button in its `TableHeaderCell`, as the case 'Members' says. Set `sort` on the header cell of the sorted column only, and leave it unset on the others. The Button is named by its label alone, such as 'Date'.
- Right-align a number column and its header, and show the exact amount: '$1,240.00'.
- Give each row one More menu, named for the row: 'More actions for INV-1290'. Follow the case 'More menu'. Keep every action in the menu, not as Buttons in the row.
- Show the status as the case 'Status in a row' says.
- Name the table with `TableContainer aria-label="Invoices"` and give it a `minWidth`. A phone scrolls the table inside its named region, never the page.
- Show 25 rows a page when the pages come from the server, with `Pagination` named for the table below it: 'Invoice pages'. Pass `scrollTargetId` so a press of Next scrolls to the top of the page. Focus stays on Next.
- Pass ``getHref={(p) => '/invoices?page=' + p}`` when each page has its own address.
- Go back to page 1 after a sort, a search or a filter, and let the pager follow. With all the rows on the page, show no pager and no loading state.
- Keep the header and the pager while a page loads, and show 10 `Skeleton` rows. Give the first Skeleton a `label` such as 'Loading invoices', so a screen reader hears one status. Show a `Skeleton` in place of the count too.
- Show the case 'Empty list' in the table's place when there are no rows at all: 'No invoices yet', with 'Your first invoice appears here after your first payment.'
- Show the case 'Empty search' with the words searched for when no row matches. Its Button is 'Clear Search' when only words are on, and 'Clear Filter' when a filter is on too. It clears both. Focus goes to the search button.
- Show the case 'Load failure' in the table's place when a page fails to load. 'Try Again' is `loading` while it asks again and keeps its label. Keep the title and the pager.
- Reach the page from a card's 'See All' link, as the case 'Short list on a dashboard' says.

## Don't

- Do not replace the page with a spinner while a page loads. Keep the header and the pager.
- Do not show 0 for a total that is loading or failed.
- Do not show page 4 of the old list after a new sort or filter. Go back to page 1.
- Do not show 'No results' with no words, or the list's own empty text when a search found nothing.
- Do not put a Button for every action in each row. Use one More menu.
- Do not leave a table that can scroll sideways without a name.
- Do not put `sort` on more than one header cell.
- Do not number the pages as a row of buttons. A phone has no room, and 500 pages have no end.
- Do not page a list of under 50 rows.
- Do not stack a table whose columns are compared or sorted. Let it scroll in its region.

## Option: Pages from the server

Use when: There are more rows than fit on a page, they come from the server, and the page holds 25 of them.

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `IconButton`, `Line`, `Menu`, `MenuItem`, `Pagination`, `Paragraph`, `Popover`, `Skeleton`, `Stack`, `Surface`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Tag`, `TextField`, `TitleBar`, `Toaster`, `Tooltip`, `dismissToast`, `formatCount`, `formatMoney`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, CloudOff, Copy, Ellipsis, ListFilter, Mail, Search, X } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Skeleton from 'oneslash-design-system/components/skeleton';
import Surface from 'oneslash-design-system/components/surface';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import TextField from 'oneslash-design-system/components/textField';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import Tag from 'oneslash-design-system/components/tag';
import Pagination from 'oneslash-design-system/components/pagination';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatCount, formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Status = 'Paid' | 'Past due' | 'Refunded';
type Invoice = { id: string; number: string; customer: string; day: number; date: string; cents: number; status: Status };
type SortBy = 'customer' | 'date' | 'amount';
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const customers = ['Plumvale', 'Harbor Studio', 'Tindrel Labs', 'Pine and Co', 'Cedar Works', 'Bright Dental', 'Maple Design', 'Atlas Freight', 'Juniper Foods', 'Orchard Legal'];
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// A real app asks the server for one page. This makes the 290 invoices the server would hold, newest first.
const all: Invoice[] = Array.from({ length: 290 }, (_, i) => {
  const day = new Date(Date.UTC(2026, 10, 28 - i));
  return {
    id: `inv-${i}`,
    number: `INV-${1290 - i}`,
    customer: customers[(i * 7 + 3) % customers.length],
    day: i,
    date: `${monthNames[day.getUTCMonth()]} ${day.getUTCDate()}, ${day.getUTCFullYear()}`,
    cents: 2400 + ((i * 5303) % 40000),
    status: i % 11 === 4 ? 'Past due' : i % 9 === 5 ? 'Refunded' : 'Paid',
  };
});

const statuses: Status[] = ['Paid', 'Past due', 'Refunded'];
const PAGE_SIZE = 25;

export default function DataTablePagePaged() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Status | null>(null);
  // Opens newest first.
  const [sort, setSort] = useState<{ by: SortBy; dir: 'ascending' | 'descending' }>({ by: 'date', dir: 'descending' });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const [searchAnchor, setSearchAnchor] = useState<HTMLElement | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [menuRow, setMenuRow] = useState<Invoice | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout>>();
  const failedOnce = useRef(false);
  const mounted = useRef(true);
  const toastIds = useRef<string[]>([]);
  const searchButton = useRef<Focusable>(null);

  // On unmount it stops the request and closes every toast it opened.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
      toastIds.current.forEach((id) => dismissToast(id));
      toastIds.current = [];
    };
  }, []);

  // The server sorts and filters, so the page asks it again for every change. The header and the pager stay while it answers.
  function request(forPage: number) {
    clearTimeout(timer.current);
    setLoading(true);
    timer.current = setTimeout(() => {
      setLoading(false);
      // The failure stays on screen, with its Button, until the new answer arrives.
      setFailed(false);
      // Stands in for a network failure, once: page 3 fails the first time it is asked for.
      if (forPage === 3 && !failedOnce.current) {
        failedOnce.current = true;
        setFailed(true);
      }
    }, 600);
  }

  // A sort, a search or a filter goes back to page 1: page 4 of the old list means nothing in the new one.
  // A real app waits a moment after the last key before it asks the server for a search.
  function change(next: { query?: string; status?: Status | null; sort?: { by: SortBy; dir: 'ascending' | 'descending' } }) {
    if (next.query !== undefined) setQuery(next.query);
    if (next.status !== undefined) setStatus(next.status);
    if (next.sort !== undefined) setSort(next.sort);
    setPage(1);
    request(1);
  }

  function goToPage(next: number) {
    setPage(next);
    request(next);
  }

  // The first press on a column sorts it A to Z, and the next one reverses it.
  function handleSort(by: SortBy) {
    change({ sort: { by, dir: sort.by === by && sort.dir === 'ascending' ? 'descending' : 'ascending' } });
  }

  const words = query.trim();
  const found = all
    .filter((inv) => (status === null || inv.status === status) && (words === '' || `${inv.number} ${inv.customer}`.toLowerCase().includes(words.toLowerCase())))
    .sort((a, b) => {
      const order = sort.by === 'customer' ? a.customer.localeCompare(b.customer) : sort.by === 'amount' ? a.cents - b.cents : b.day - a.day;
      return (sort.dir === 'ascending' ? order : -order) || a.day - b.day;
    });
  const pageCount = Math.ceil(found.length / PAGE_SIZE);
  const rows = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const filtering = words !== '' || status !== null;

  // The line under the title says the total, and what the search and the filter leave.
  const matching = [words !== '' ? `"${words}"` : null, status !== null ? status.toLowerCase() : null].filter(Boolean).join(', ');
  const countLine = filtering ? `${formatCount(found.length)} of ${formatCount(all.length)} invoices match ${matching}.` : `${formatCount(all.length)} ${all.length === 1 ? 'invoice' : 'invoices'}`;

  // The Button clears the words and the filter. Focus goes to the search button, because the field is in the closed Popover.
  function clearFilter() {
    change({ query: '', status: null });
    searchButton.current?.focus();
  }

  function openMenu(inv: Invoice, anchor: HTMLElement) {
    if (menuOpen && menuRow?.id === inv.id) {
      setMenuOpen(false);
      return;
    }
    setMenuRow(inv);
    setMenuAnchor(anchor);
    setMenuOpen(true);
  }

  function choose(action: (inv: Invoice) => void) {
    if (!menuRow) return;
    const inv = menuRow;
    setMenuOpen(false);
    action(inv);
  }

  function sendReceipt(inv: Invoice) {
    toastIds.current.push(toast({ type: 'success', message: `Receipt for ${inv.number} sent to ${inv.customer}.` }));
  }

  // Only reads 'copied' when the number reached the clipboard.
  function copyNumber(inv: Invoice) {
    const failedCopy = () => {
      if (!mounted.current) return;
      toastIds.current.push(toast({ type: 'error', message: `Copying is blocked here. Select the number and copy it: ${inv.number}` }));
    };
    if (!navigator.clipboard) return failedCopy();
    navigator.clipboard.writeText(inv.number).then(() => {
      if (!mounted.current) return;
      toastIds.current.push(toast({ type: 'success', message: 'Invoice number copied.' }));
    }, failedCopy);
  }

  // The sorted column has `sort`; the others leave it unset, so exactly one header carries `aria-sort`.
  function sortHeader(by: SortBy, label: string, width?: string, align?: 'right') {
    const active = sort.by === by;
    const button = (
      <Button
        size="small"
        type="tertiary"
        state={active ? 'selected' : 'enabled'}
        label={label}
        decoIcon={active ? (sort.dir === 'ascending' ? ArrowUp : ArrowDown) : undefined}
        onClickButton={() => handleSort(by)}
      />
    );
    return (
      <TableHeaderCell width={width} align={align} sort={active ? sort.dir : undefined}>
        {align === 'right' ? <Cluster justify="end">{button}</Cluster> : button}
      </TableHeaderCell>
    );
  }

  function statusTag(s: Status) {
    // The case 'Status in a row': a dot and a color only for a state that needs action.
    return s === 'Past due' ? <Tag variant="dot" size="small" color="error" label={s} /> : <Tag variant="textOnly" size="small" label={s} />;
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <TitleBar title="Invoices" id="data-table-page-paged-top" />
          {loading ? <Skeleton variant="text" width="medium" /> : <Paragraph tone="secondary" size="body2" measure="none">{countLine}</Paragraph>}
        </Stack>

        {/* Search and the filter sit above the table, as the cases 'Collapsible search' and 'Filter menu' say. */}
        <Cluster gap="small" justify="end">
          <Tooltip title={words !== '' ? `Search: ${words}` : 'Search'}>
            <IconButton
              ref={searchButton}
              color={words !== '' ? 'secondary' : 'iconOnly'}
              state={searchOpen ? 'selected' : 'enabled'}
              size="small"
              icon={Search}
              ariaLabel={words !== '' ? `Search: ${words}` : 'Search'}
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              onClick={(e: { currentTarget: HTMLElement }) => {
                setSearchAnchor(e.currentTarget);
                setSearchOpen((o) => !o);
              }}
            />
          </Tooltip>
          <Tooltip title={status ? status : 'Filter by status'}>
            <IconButton
              color={status ? 'secondary' : 'iconOnly'}
              state={filterOpen ? 'selected' : 'enabled'}
              size="small"
              icon={ListFilter}
              ariaLabel={status ? `Filter by status: ${status}` : 'Filter by status'}
              aria-haspopup="menu"
              aria-expanded={filterOpen}
              onClick={(e: { currentTarget: HTMLElement }) => {
                setFilterAnchor(e.currentTarget);
                setFilterOpen((o) => !o);
              }}
            />
          </Tooltip>
        </Cluster>

        {all.length === 0 ? (
          // A new workspace has none. The case 'Empty list' says what to write.
          <Surface minHeight="tall" align="center">
            <EmptyBox size="large" text="No invoices yet" secondText="Your first invoice appears here after your first payment." />
          </Surface>
        ) : failed ? (
          // The table's place: the header goes too, because nothing is left to sort. The pager stays.
          <Surface minHeight="tall" align="center">
            <EmptyBox
              size="large"
              icon={CloudOff}
              text="Could not load invoices"
              secondText="Check your connection and try again."
              action={<Button size="medium" type="primary" state="enabled" label="Try Again" loading={loading} onClickButton={() => request(page)} />}
            />
          </Surface>
        ) : !loading && found.length === 0 ? (
          <Surface minHeight="tall" align="center">
            <EmptyBox
              size="large"
              icon={Search}
              text={words !== '' ? `No ${status ? `${status.toLowerCase()} ` : ''}invoices match "${words}"` : `No ${status?.toLowerCase()} invoices`}
              secondText={words !== '' ? 'Check the spelling, or search for fewer words.' : 'Choose another status, or clear the filter.'}
              action={<Button size="medium" type="secondary" state="enabled" label={status !== null ? 'Clear Filter' : 'Clear Search'} onClickButton={clearFilter} />}
            />
          </Surface>
        ) : (
          <TableContainer aria-label="Invoices" minWidth="640px">
            <TableHeader>
              <TableRow>
                <TableHeaderCell width="110px">Invoice</TableHeaderCell>
                {sortHeader('customer', 'Customer')}
                {sortHeader('date', 'Date', '140px')}
                {sortHeader('amount', 'Amount', '130px', 'right')}
                <TableHeaderCell width="120px">Status</TableHeaderCell>
                <TableHeaderCell width="90px">Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {loading
              ? Array.from({ length: 10 }, (_, i) => (
                  <TableRow key={i}>
                    {/* One status for the ten rows: the Skeleton with a label is announced once. */}
                    <TableCell width="110px">{i === 0 ? <Skeleton label="Loading invoices" /> : <Skeleton />}</TableCell>
                    <TableCell><Skeleton width="large" /></TableCell>
                    <TableCell width="140px"><Skeleton /></TableCell>
                    <TableCell width="130px"><Skeleton /></TableCell>
                    <TableCell width="120px"><Skeleton width="large" /></TableCell>
                    <TableCell width="90px"><Skeleton width="small" /></TableCell>
                  </TableRow>
                ))
              : rows.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell width="110px">{inv.number}</TableCell>
                    <TableCell>{inv.customer}</TableCell>
                    <TableCell width="140px">{inv.date}</TableCell>
                    {/* A table shows the exact amount, right-aligned. */}
                    <TableCell width="130px" align="right">{formatMoney(inv.cents / 100)}</TableCell>
                    <TableCell width="120px">{statusTag(inv.status)}</TableCell>
                    <TableCell width="90px">
                      <Tooltip title="More">
                        <IconButton
                          color="iconOnly"
                          state={menuOpen && menuRow?.id === inv.id ? 'selected' : 'enabled'}
                          size="small"
                          icon={Ellipsis}
                          ariaLabel={`More actions for ${inv.number}`}
                          aria-haspopup="menu"
                          aria-expanded={menuOpen && menuRow?.id === inv.id}
                          onClick={(e: { currentTarget: HTMLElement }) => openMenu(inv, e.currentTarget)}
                        />
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
          </TableContainer>
        )}

        {/* It shows nothing with one page. A real app also passes `getHref`, so each page has an address. */}
        <Pagination aria-label="Invoice pages" page={page} pageCount={pageCount} onPageChange={goToPage} scrollTargetId="data-table-page-paged-top" />
      </Stack>

      <Popover open={searchOpen} anchorEl={searchAnchor} onClose={() => setSearchOpen(false)} returnFocus aria-label="Search">
        <Menu width={288}>
          <TextField
            id="data-table-page-paged-search"
            type="search"
            size="small"
            autoFocus
            aria-label="Search invoices"
            placeholder="Search invoices"
            value={query}
            onChange={(e) => change({ query: e.target.value })}
            onKeyDown={(e) => {
              // Escape clears the search and closes. Enter closes and keeps it.
              if (e.key === 'Escape') {
                e.preventDefault();
                change({ query: '' });
                setSearchOpen(false);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                setSearchOpen(false);
              }
            }}
          />
        </Menu>
      </Popover>
      <Popover open={filterOpen} anchorEl={filterAnchor} onClose={() => setFilterOpen(false)} returnFocus>
        <Menu navigable aria-label="Filter by status" width={200}>
          {statuses.map((s) => (
            <MenuItem
              key={s}
              size="small"
              label={s === 'Past due' ? 'Past Due' : s}
              isSelected={s === status}
              role="menuitemradio"
              onClick={() => {
                setFilterOpen(false);
                change({ status: s });
              }}
            />
          ))}
          {status && <Line />}
          {status && (
            <MenuItem
              size="small"
              icon={X}
              label="Clear Filter"
              onClick={() => {
                setFilterOpen(false);
                change({ status: null });
              }}
            />
          )}
        </Menu>
      </Popover>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label={menuRow ? `Actions for ${menuRow.number}` : 'Invoice actions'} width={220}>
          <MenuItem size="small" icon={Copy} label="Copy Invoice Number" onClick={() => choose(copyNumber)} />
          <MenuItem size="small" icon={Mail} label="Send Receipt" onClick={() => choose(sendReceipt)} />
        </Menu>
      </Popover>
    </Center>
  );
}
```

## Option: All rows, sorted in place

Use when: There are under about 50 rows, so the page holds them all and sorts and filters them at once.

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `IconButton`, `Line`, `Menu`, `MenuItem`, `Paragraph`, `Popover`, `Stack`, `Surface`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Tag`, `TextField`, `TitleBar`, `Toaster`, `Tooltip`, `dismissToast`, `formatCount`, `formatMoney`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Ellipsis, ListFilter, Mail, Search, X } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Surface from 'oneslash-design-system/components/surface';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import TextField from 'oneslash-design-system/components/textField';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import Tag from 'oneslash-design-system/components/tag';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatCount, formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Status = 'Paid' | 'Past due' | 'Refunded';
type Invoice = { id: string; number: string; customer: string; day: number; date: string; cents: number; status: Status };
type SortBy = 'customer' | 'date' | 'amount';
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const customers = ['Plumvale', 'Harbor Studio', 'Tindrel Labs', 'Pine and Co', 'Cedar Works', 'Bright Dental', 'Maple Design', 'Atlas Freight', 'Juniper Foods', 'Orchard Legal'];
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// A real app reads all of them in one request: 42 is few enough to hold, sort and filter in the page.
const all: Invoice[] = Array.from({ length: 42 }, (_, i) => {
  const day = new Date(Date.UTC(2026, 10, 28 - i));
  return {
    id: `inv-${i}`,
    number: `INV-${1042 - i}`,
    customer: customers[(i * 7 + 3) % customers.length],
    day: i,
    date: `${monthNames[day.getUTCMonth()]} ${day.getUTCDate()}, ${day.getUTCFullYear()}`,
    cents: 2400 + ((i * 5303) % 40000),
    status: i % 11 === 4 ? 'Past due' : i % 9 === 5 ? 'Refunded' : 'Paid',
  };
});

const statuses: Status[] = ['Paid', 'Past due', 'Refunded'];

export default function DataTablePageAllRows() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<Status | null>(null);
  // Opens newest first.
  const [sort, setSort] = useState<{ by: SortBy; dir: 'ascending' | 'descending' }>({ by: 'date', dir: 'descending' });

  const [searchAnchor, setSearchAnchor] = useState<HTMLElement | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [menuRow, setMenuRow] = useState<Invoice | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const mounted = useRef(true);
  const toastIds = useRef<string[]>([]);
  const searchButton = useRef<Focusable>(null);

  // On unmount it closes every toast it opened.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      toastIds.current.forEach((id) => dismissToast(id));
      toastIds.current = [];
    };
  }, []);

  // The first press on a column sorts it A to Z, and the next one reverses it. The rows are here, so it answers at once.
  function handleSort(by: SortBy) {
    setSort((current) => ({ by, dir: current.by === by && current.dir === 'ascending' ? 'descending' : 'ascending' }));
  }

  const words = query.trim();
  const rows = all
    .filter((inv) => (status === null || inv.status === status) && (words === '' || `${inv.number} ${inv.customer}`.toLowerCase().includes(words.toLowerCase())))
    .sort((a, b) => {
      const order = sort.by === 'customer' ? a.customer.localeCompare(b.customer) : sort.by === 'amount' ? a.cents - b.cents : b.day - a.day;
      return (sort.dir === 'ascending' ? order : -order) || a.day - b.day;
    });
  const filtering = words !== '' || status !== null;

  // The line under the title says the total, and what the search and the filter leave.
  const matching = [words !== '' ? `"${words}"` : null, status !== null ? status.toLowerCase() : null].filter(Boolean).join(', ');
  const countLine = filtering ? `${formatCount(rows.length)} of ${formatCount(all.length)} invoices match ${matching}.` : `${formatCount(all.length)} ${all.length === 1 ? 'invoice' : 'invoices'}`;

  // The Button clears the words and the filter. Focus goes to the search button, because the field is in the closed Popover.
  function clearFilter() {
    setQuery('');
    setStatus(null);
    searchButton.current?.focus();
  }

  function openMenu(inv: Invoice, anchor: HTMLElement) {
    if (menuOpen && menuRow?.id === inv.id) {
      setMenuOpen(false);
      return;
    }
    setMenuRow(inv);
    setMenuAnchor(anchor);
    setMenuOpen(true);
  }

  function choose(action: (inv: Invoice) => void) {
    if (!menuRow) return;
    const inv = menuRow;
    setMenuOpen(false);
    action(inv);
  }

  function sendReceipt(inv: Invoice) {
    toastIds.current.push(toast({ type: 'success', message: `Receipt for ${inv.number} sent to ${inv.customer}.` }));
  }

  // Only reads 'copied' when the number reached the clipboard.
  function copyNumber(inv: Invoice) {
    const failedCopy = () => {
      if (!mounted.current) return;
      toastIds.current.push(toast({ type: 'error', message: `Copying is blocked here. Select the number and copy it: ${inv.number}` }));
    };
    if (!navigator.clipboard) return failedCopy();
    navigator.clipboard.writeText(inv.number).then(() => {
      if (!mounted.current) return;
      toastIds.current.push(toast({ type: 'success', message: 'Invoice number copied.' }));
    }, failedCopy);
  }

  // The sorted column has `sort`; the others leave it unset, so exactly one header carries `aria-sort`.
  function sortHeader(by: SortBy, label: string, width?: string, align?: 'right') {
    const active = sort.by === by;
    const button = (
      <Button
        size="small"
        type="tertiary"
        state={active ? 'selected' : 'enabled'}
        label={label}
        decoIcon={active ? (sort.dir === 'ascending' ? ArrowUp : ArrowDown) : undefined}
        onClickButton={() => handleSort(by)}
      />
    );
    return (
      <TableHeaderCell width={width} align={align} sort={active ? sort.dir : undefined}>
        {align === 'right' ? <Cluster justify="end">{button}</Cluster> : button}
      </TableHeaderCell>
    );
  }

  function statusTag(s: Status) {
    // The case 'Status in a row': a dot and a color only for a state that needs action.
    return s === 'Past due' ? <Tag variant="dot" size="small" color="error" label={s} /> : <Tag variant="textOnly" size="small" label={s} />;
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <TitleBar title="Invoices" />
          <Paragraph tone="secondary" size="body2" measure="none">{countLine}</Paragraph>
        </Stack>

        {/* Search and the filter sit above the table, as the cases 'Collapsible search' and 'Filter menu' say. */}
        <Cluster gap="small" justify="end">
          <Tooltip title={words !== '' ? `Search: ${words}` : 'Search'}>
            <IconButton
              ref={searchButton}
              color={words !== '' ? 'secondary' : 'iconOnly'}
              state={searchOpen ? 'selected' : 'enabled'}
              size="small"
              icon={Search}
              ariaLabel={words !== '' ? `Search: ${words}` : 'Search'}
              aria-haspopup="dialog"
              aria-expanded={searchOpen}
              onClick={(e: { currentTarget: HTMLElement }) => {
                setSearchAnchor(e.currentTarget);
                setSearchOpen((o) => !o);
              }}
            />
          </Tooltip>
          <Tooltip title={status ? status : 'Filter by status'}>
            <IconButton
              color={status ? 'secondary' : 'iconOnly'}
              state={filterOpen ? 'selected' : 'enabled'}
              size="small"
              icon={ListFilter}
              ariaLabel={status ? `Filter by status: ${status}` : 'Filter by status'}
              aria-haspopup="menu"
              aria-expanded={filterOpen}
              onClick={(e: { currentTarget: HTMLElement }) => {
                setFilterAnchor(e.currentTarget);
                setFilterOpen((o) => !o);
              }}
            />
          </Tooltip>
        </Cluster>

        {all.length === 0 ? (
          // A new workspace has none. The case 'Empty list' says what to write.
          <Surface minHeight="tall" align="center">
            <EmptyBox size="large" text="No invoices yet" secondText="Your first invoice appears here after your first payment." />
          </Surface>
        ) : rows.length === 0 ? (
          <Surface minHeight="tall" align="center">
            <EmptyBox
              size="large"
              icon={Search}
              text={words !== '' ? `No ${status ? `${status.toLowerCase()} ` : ''}invoices match "${words}"` : `No ${status?.toLowerCase()} invoices`}
              secondText={words !== '' ? 'Check the spelling, or search for fewer words.' : 'Choose another status, or clear the filter.'}
              action={<Button size="medium" type="secondary" state="enabled" label={status !== null ? 'Clear Filter' : 'Clear Search'} onClickButton={clearFilter} />}
            />
          </Surface>
        ) : (
          <TableContainer aria-label="Invoices" minWidth="640px">
            <TableHeader>
              <TableRow>
                <TableHeaderCell width="110px">Invoice</TableHeaderCell>
                {sortHeader('customer', 'Customer')}
                {sortHeader('date', 'Date', '140px')}
                {sortHeader('amount', 'Amount', '130px', 'right')}
                <TableHeaderCell width="120px">Status</TableHeaderCell>
                <TableHeaderCell width="90px">Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {rows.map((inv) => (
              <TableRow key={inv.id}>
                <TableCell width="110px">{inv.number}</TableCell>
                <TableCell>{inv.customer}</TableCell>
                <TableCell width="140px">{inv.date}</TableCell>
                {/* A table shows the exact amount, right-aligned. */}
                <TableCell width="130px" align="right">{formatMoney(inv.cents / 100)}</TableCell>
                <TableCell width="120px">{statusTag(inv.status)}</TableCell>
                <TableCell width="90px">
                  <Tooltip title="More">
                    <IconButton
                      color="iconOnly"
                      state={menuOpen && menuRow?.id === inv.id ? 'selected' : 'enabled'}
                      size="small"
                      icon={Ellipsis}
                      ariaLabel={`More actions for ${inv.number}`}
                      aria-haspopup="menu"
                      aria-expanded={menuOpen && menuRow?.id === inv.id}
                      onClick={(e: { currentTarget: HTMLElement }) => openMenu(inv, e.currentTarget)}
                    />
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableContainer>
        )}
      </Stack>

      <Popover open={searchOpen} anchorEl={searchAnchor} onClose={() => setSearchOpen(false)} returnFocus aria-label="Search">
        <Menu width={288}>
          <TextField
            id="data-table-page-all-rows-search"
            type="search"
            size="small"
            autoFocus
            aria-label="Search invoices"
            placeholder="Search invoices"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              // Escape clears the search and closes. Enter closes and keeps it.
              if (e.key === 'Escape') {
                e.preventDefault();
                setQuery('');
                setSearchOpen(false);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                setSearchOpen(false);
              }
            }}
          />
        </Menu>
      </Popover>
      <Popover open={filterOpen} anchorEl={filterAnchor} onClose={() => setFilterOpen(false)} returnFocus>
        <Menu navigable aria-label="Filter by status" width={200}>
          {statuses.map((s) => (
            <MenuItem
              key={s}
              size="small"
              label={s === 'Past due' ? 'Past Due' : s}
              isSelected={s === status}
              role="menuitemradio"
              onClick={() => {
                setFilterOpen(false);
                setStatus(s);
              }}
            />
          ))}
          {status && <Line />}
          {status && (
            <MenuItem
              size="small"
              icon={X}
              label="Clear Filter"
              onClick={() => {
                setFilterOpen(false);
                setStatus(null);
              }}
            />
          )}
        </Menu>
      </Popover>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label={menuRow ? `Actions for ${menuRow.number}` : 'Invoice actions'} width={220}>
          <MenuItem size="small" icon={Copy} label="Copy Invoice Number" onClick={() => choose(copyNumber)} />
          <MenuItem size="small" icon={Mail} label="Send Receipt" onClick={() => choose(sendReceipt)} />
        </Menu>
      </Popover>
    </Center>
  );
}
```

## Native

On Apple use a `Table` with `KeyPathComparator` for the sort columns, `.searchable` for search, and a `Menu` in the toolbar for the filter. On Android use a `LazyColumn` of rows with a `SearchBar`, and load the next page when the end comes into view.
