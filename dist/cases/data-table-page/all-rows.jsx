'use client';
import { useEffect, useRef, useState } from 'react';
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
var customers = ['Plumvale', 'Harbor Studio', 'Tindrel Labs', 'Pine and Co', 'Cedar Works', 'Bright Dental', 'Maple Design', 'Atlas Freight', 'Juniper Foods', 'Orchard Legal'];
var monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// A real app reads all of them in one request: 42 is few enough to hold, sort and filter in the page.
var all = Array.from({ length: 42 }, function (_, i) {
    var day = new Date(Date.UTC(2026, 10, 28 - i));
    return {
        id: "inv-".concat(i),
        number: "INV-".concat(1042 - i),
        customer: customers[(i * 7 + 3) % customers.length],
        day: i,
        date: "".concat(monthNames[day.getUTCMonth()], " ").concat(day.getUTCDate(), ", ").concat(day.getUTCFullYear()),
        cents: 2400 + ((i * 5303) % 40000),
        status: i % 11 === 4 ? 'Past due' : i % 9 === 5 ? 'Refunded' : 'Paid',
    };
});
var statuses = ['Paid', 'Past due', 'Refunded'];
export default function DataTablePageAllRows() {
    var _a = useState(''), query = _a[0], setQuery = _a[1];
    var _b = useState(null), status = _b[0], setStatus = _b[1];
    // Opens newest first.
    var _c = useState({ by: 'date', dir: 'descending' }), sort = _c[0], setSort = _c[1];
    var _d = useState(null), searchAnchor = _d[0], setSearchAnchor = _d[1];
    var _e = useState(false), searchOpen = _e[0], setSearchOpen = _e[1];
    var _f = useState(null), filterAnchor = _f[0], setFilterAnchor = _f[1];
    var _g = useState(false), filterOpen = _g[0], setFilterOpen = _g[1];
    var _h = useState(null), menuRow = _h[0], setMenuRow = _h[1];
    var _j = useState(null), menuAnchor = _j[0], setMenuAnchor = _j[1];
    var _k = useState(false), menuOpen = _k[0], setMenuOpen = _k[1];
    var mounted = useRef(true);
    var toastIds = useRef([]);
    var searchButton = useRef(null);
    // On unmount it closes every toast it opened.
    useEffect(function () {
        mounted.current = true;
        return function () {
            mounted.current = false;
            toastIds.current.forEach(function (id) { return dismissToast(id); });
            toastIds.current = [];
        };
    }, []);
    // The first press on a column sorts it A to Z, and the next one reverses it. The rows are here, so it answers at once.
    function handleSort(by) {
        setSort(function (current) { return ({ by: by, dir: current.by === by && current.dir === 'ascending' ? 'descending' : 'ascending' }); });
    }
    var words = query.trim();
    var rows = all
        .filter(function (inv) { return (status === null || inv.status === status) && (words === '' || "".concat(inv.number, " ").concat(inv.customer).toLowerCase().includes(words.toLowerCase())); })
        .sort(function (a, b) {
        var order = sort.by === 'customer' ? a.customer.localeCompare(b.customer) : sort.by === 'amount' ? a.cents - b.cents : b.day - a.day;
        return (sort.dir === 'ascending' ? order : -order) || a.day - b.day;
    });
    var filtering = words !== '' || status !== null;
    // The line under the title says the total, and what the search and the filter leave.
    var matching = [words !== '' ? "\"".concat(words, "\"") : null, status !== null ? status.toLowerCase() : null].filter(Boolean).join(', ');
    var countLine = filtering ? "".concat(formatCount(rows.length), " of ").concat(formatCount(all.length), " invoices match ").concat(matching, ".") : "".concat(formatCount(all.length), " ").concat(all.length === 1 ? 'invoice' : 'invoices');
    // The Button clears the words and the filter. Focus goes to the search button, because the field is in the closed Popover.
    function clearFilter() {
        var _a;
        setQuery('');
        setStatus(null);
        (_a = searchButton.current) === null || _a === void 0 ? void 0 : _a.focus();
    }
    function openMenu(inv, anchor) {
        if (menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === inv.id) {
            setMenuOpen(false);
            return;
        }
        setMenuRow(inv);
        setMenuAnchor(anchor);
        setMenuOpen(true);
    }
    function choose(action) {
        if (!menuRow)
            return;
        var inv = menuRow;
        setMenuOpen(false);
        action(inv);
    }
    function sendReceipt(inv) {
        toastIds.current.push(toast({ type: 'success', message: "Receipt for ".concat(inv.number, " sent to ").concat(inv.customer, ".") }));
    }
    // Only reads 'copied' when the number reached the clipboard.
    function copyNumber(inv) {
        var failedCopy = function () {
            if (!mounted.current)
                return;
            toastIds.current.push(toast({ type: 'error', message: "Copying is blocked here. Select the number and copy it: ".concat(inv.number) }));
        };
        if (!navigator.clipboard)
            return failedCopy();
        navigator.clipboard.writeText(inv.number).then(function () {
            if (!mounted.current)
                return;
            toastIds.current.push(toast({ type: 'success', message: 'Invoice number copied.' }));
        }, failedCopy);
    }
    // The sorted column has `sort`; the others leave it unset, so exactly one header carries `aria-sort`.
    function sortHeader(by, label, width, align) {
        var active = sort.by === by;
        var button = (<Button size="small" type="tertiary" state={active ? 'selected' : 'enabled'} label={label} decoIcon={active ? (sort.dir === 'ascending' ? 'ArrowUp' : 'ArrowDown') : undefined} onClickButton={function () { return handleSort(by); }}/>);
        return (<TableHeaderCell width={width} align={align} sort={active ? sort.dir : undefined}>
        {align === 'right' ? <Cluster justify="end">{button}</Cluster> : button}
      </TableHeaderCell>);
    }
    function statusTag(s) {
        // The case 'Status in a row': a dot and a color only for a state that needs action.
        return s === 'Past due' ? <Tag variant="dot" size="small" color="error" label={s}/> : <Tag variant="textOnly" size="small" label={s}/>;
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <TitleBar title="Invoices"/>
          <Paragraph tone="secondary" size="body2" measure="none">{countLine}</Paragraph>
        </Stack>

        {/* Search and the filter sit above the table, as the cases 'Collapsible search' and 'Filter menu' say. */}
        <Cluster gap="small" justify="end">
          <Tooltip title={words !== '' ? "Search: ".concat(words) : 'Search'}>
            <IconButton ref={searchButton} color={words !== '' ? 'secondary' : 'iconOnly'} state={searchOpen ? 'selected' : 'enabled'} size="small" iconName="Search" ariaLabel={words !== '' ? "Search: ".concat(words) : 'Search'} aria-haspopup="dialog" aria-expanded={searchOpen} onClick={function (e) {
            setSearchAnchor(e.currentTarget);
            setSearchOpen(function (o) { return !o; });
        }}/>
          </Tooltip>
          <Tooltip title={status ? status : 'Filter by status'}>
            <IconButton color={status ? 'secondary' : 'iconOnly'} state={filterOpen ? 'selected' : 'enabled'} size="small" iconName="ListFilter" ariaLabel={status ? "Filter by status: ".concat(status) : 'Filter by status'} aria-haspopup="menu" aria-expanded={filterOpen} onClick={function (e) {
            setFilterAnchor(e.currentTarget);
            setFilterOpen(function (o) { return !o; });
        }}/>
          </Tooltip>
        </Cluster>

        {all.length === 0 ? (
        // A new workspace has none. The case 'Empty list' says what to write.
        <Surface minHeight="tall" align="center">
            <EmptyBox size="large" text="No invoices yet" secondText="Your first invoice appears here after your first payment."/>
          </Surface>) : rows.length === 0 ? (<Surface minHeight="tall" align="center">
            <EmptyBox size="large" icon="Search" text={words !== '' ? "No ".concat(status ? "".concat(status.toLowerCase(), " ") : '', "invoices match \"").concat(words, "\"") : "No ".concat(status === null || status === void 0 ? void 0 : status.toLowerCase(), " invoices")} secondText={words !== '' ? 'Check the spelling, or search for fewer words.' : 'Choose another status, or clear the filter.'} action={<Button size="medium" type="secondary" state="enabled" label={status !== null ? 'Clear Filter' : 'Clear Search'} onClickButton={clearFilter}/>}/>
          </Surface>) : (<TableContainer aria-label="Invoices" minWidth="640px">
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
            {rows.map(function (inv) { return (<TableRow key={inv.id}>
                <TableCell width="110px">{inv.number}</TableCell>
                <TableCell>{inv.customer}</TableCell>
                <TableCell width="140px">{inv.date}</TableCell>
                {/* A table shows the exact amount, right-aligned. */}
                <TableCell width="130px" align="right">{formatMoney(inv.cents / 100)}</TableCell>
                <TableCell width="120px">{statusTag(inv.status)}</TableCell>
                <TableCell width="90px">
                  <Tooltip title="More">
                    <IconButton color="iconOnly" state={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === inv.id ? 'selected' : 'enabled'} size="small" iconName="Ellipsis" ariaLabel={"More actions for ".concat(inv.number)} aria-haspopup="menu" aria-expanded={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === inv.id} onClick={function (e) { return openMenu(inv, e.currentTarget); }}/>
                  </Tooltip>
                </TableCell>
              </TableRow>); })}
          </TableContainer>)}
      </Stack>

      <Popover open={searchOpen} anchorEl={searchAnchor} onClose={function () { return setSearchOpen(false); }} returnFocus aria-label="Search">
        <Menu width={288}>
          <TextField id="data-table-page-all-rows-search" type="search" size="small" autoFocus aria-label="Search invoices" placeholder="Search invoices" value={query} onChange={function (e) { return setQuery(e.target.value); }} onKeyDown={function (e) {
            // Escape clears the search and closes. Enter closes and keeps it.
            if (e.key === 'Escape') {
                e.preventDefault();
                setQuery('');
                setSearchOpen(false);
            }
            else if (e.key === 'Enter') {
                e.preventDefault();
                setSearchOpen(false);
            }
        }}/>
        </Menu>
      </Popover>
      <Popover open={filterOpen} anchorEl={filterAnchor} onClose={function () { return setFilterOpen(false); }} returnFocus>
        <Menu navigable aria-label="Filter by status" width={200}>
          {statuses.map(function (s) { return (<MenuItem key={s} size="small" label={s === 'Past due' ? 'Past Due' : s} isSelected={s === status} role="menuitemradio" onClick={function () {
                setFilterOpen(false);
                setStatus(s);
            }}/>); })}
          {status && <Line />}
          {status && (<MenuItem size="small" iconName="X" label="Clear Filter" onClick={function () {
                setFilterOpen(false);
                setStatus(null);
            }}/>)}
        </Menu>
      </Popover>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label={menuRow ? "Actions for ".concat(menuRow.number) : 'Invoice actions'} width={220}>
          <MenuItem size="small" iconName="Copy" label="Copy Invoice Number" onClick={function () { return choose(copyNumber); }}/>
          <MenuItem size="small" iconName="Mail" label="Send Receipt" onClick={function () { return choose(sendReceipt); }}/>
        </Menu>
      </Popover>
    </Center>);
}
