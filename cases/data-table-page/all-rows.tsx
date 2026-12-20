'use client';
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Copy, Ellipsis, ListFilter, Mail, Search, X } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import TitleBar from '../../components/titleBar';
import Paragraph from '../../components/paragraph';
import Surface from '../../components/surface';
import EmptyBox from '../../components/emptyBox';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import TextField from '../../components/textField';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import Tag from '../../components/tag';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatCount, formatMoney } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';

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
