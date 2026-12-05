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
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import TitleBar from '../../components/titleBar';
import Paragraph from '../../components/paragraph';
import Checkbox from '../../components/checkBox';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Modal from '../../components/modal';
import Tag from '../../components/tag';
import Surface from '../../components/surface';
import EmptyBox from '../../components/emptyBox';
import Pagination from '../../components/pagination';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatCount, formatMoney } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';
var customers = ['Willow Bakery', 'Harbor Studio', 'Lumen Labs', 'Pine and Co', 'Cedar Works', 'Bright Dental', 'Maple Design', 'Atlas Freight'];
var monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// A real app asks the server for one page. This makes the 240 invoices the server would hold, newest first.
var firstInvoices = Array.from({ length: 240 }, function (_, i) {
    var day = new Date(Date.UTC(2026, 10, 16 - i));
    return {
        id: "inv-".concat(i),
        number: "INV-".concat(1290 - i),
        customer: customers[(i * 5 + 1) % customers.length],
        date: "".concat(monthNames[day.getUTCMonth()], " ").concat(day.getUTCDate(), ", ").concat(day.getUTCFullYear()),
        cents: 2400 + ((i * 5303) % 40000),
        status: i % 11 === 4 ? 'Past due' : 'Paid',
    };
});
var PAGE_SIZE = 25;
var plural = function (n) { return "".concat(formatCount(n), " ").concat(n === 1 ? 'invoice' : 'invoices'); };
// Names up to three invoices, then counts the rest: INV-1290, INV-1289 and 23 more.
function nameInvoices(list) {
    var _a;
    var names = list.slice(0, 3).map(function (inv) { return inv.number; });
    var rest = list.length - names.length;
    if (rest > 0)
        return "".concat(plural(list.length), ": ").concat(names.join(', '), " and ").concat(formatCount(rest), " more");
    if (names.length <= 1)
        return (_a = names[0]) !== null && _a !== void 0 ? _a : '';
    return "".concat(names.slice(0, -1).join(', '), " and ").concat(names[names.length - 1]);
}
export default function BulkActionsPagedTable() {
    var _a = useState(firstInvoices), invoices = _a[0], setInvoices = _a[1];
    var _b = useState(1), page = _b[0], setPage = _b[1];
    // The picked invoices by id, on any page. Opens with three picked, so the bar shows.
    var _c = useState(['inv-0', 'inv-1', 'inv-3']), picked = _c[0], setPicked = _c[1];
    var _d = useState(null), menuAnchor = _d[0], setMenuAnchor = _d[1];
    var _e = useState(false), menuOpen = _e[0], setMenuOpen = _e[1];
    // The invoices the confirm names. They stay set while the Modal fades out.
    var _f = useState([]), toDelete = _f[0], setToDelete = _f[1];
    var _g = useState(false), confirming = _g[0], setConfirming = _g[1];
    var _h = useState(false), deleting = _h[0], setDeleting = _h[1];
    var timer = useRef();
    var toastIds = useRef([]);
    var clearButton = useRef(null);
    // With no invoice left there is no header Checkbox, so focus goes to the empty state's Button.
    var createButton = useRef(null);
    // Holds the header Checkbox. Checkbox takes no ref, so focus goes to the box inside this line.
    var headerBox = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // On unmount it stops the request and closes every toast it opened.
    useEffect(function () { return function () {
        clearTimeout(timer.current);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var headerCheckbox = function () { var _a, _b; return (_b = (_a = headerBox.current) === null || _a === void 0 ? void 0 : _a.querySelector('input')) !== null && _b !== void 0 ? _b : createButton.current; };
    var pageCount = Math.ceil(invoices.length / PAGE_SIZE);
    var rows = invoices.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    var pickedInvoices = invoices.filter(function (inv) { return picked.includes(inv.id); });
    var count = pickedInvoices.length;
    var everyRow = count > 0 && count === invoices.length;
    // The header Checkbox speaks for the page shown.
    var onPage = rows.filter(function (inv) { return picked.includes(inv.id); }).length;
    var wholePage = rows.length > 0 && onPage === rows.length;
    function toggle(id, on) {
        setPicked(function (list) { return (on ? __spreadArray(__spreadArray([], list, true), [id], false) : list.filter(function (x) { return x !== id; })); });
    }
    // Mixed or empty: pick every row on this page. All picked: unpick them. Rows on other pages stay as they are.
    function togglePage(on) {
        var ids = rows.map(function (inv) { return inv.id; });
        setPicked(function (list) { return (on ? __spreadArray(__spreadArray([], list.filter(function (x) { return !ids.includes(x); }), true), ids, true) : list.filter(function (x) { return !ids.includes(x); })); });
    }
    // 'Select All 240' goes away once every row is picked, so focus goes to 'Clear Selection'.
    function pickEveryRow() {
        setPicked(invoices.map(function (inv) { return inv.id; }));
        focusNext.current = function () { var _a; return (_a = clearButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The bar and its Buttons go, so focus goes to the header Checkbox.
    function clearSelection() {
        setPicked([]);
        focusNext.current = function () { var _a; return (_a = headerCheckbox()) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function choose(action) {
        setMenuOpen(false);
        action();
    }
    function markPaid() {
        setInvoices(function (list) { return list.map(function (inv) { return (picked.includes(inv.id) ? __assign(__assign({}, inv), { status: 'Paid' }) : inv); }); });
        toastIds.current.push(toast({ type: 'success', message: "".concat(plural(count), " marked as paid.") }));
    }
    // Escape, a click outside and Cancel all close it, except while the request runs.
    function closeConfirm() {
        if (deleting)
            return;
        setConfirming(false);
    }
    function deletePicked() {
        if (deleting)
            return;
        var ids = toDelete.map(function (inv) { return inv.id; });
        setDeleting(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setDeleting(false);
            var left = invoices.filter(function (inv) { return !ids.includes(inv.id); });
            setInvoices(left);
            // Fewer pages may be left: stay on this page if it still exists, or go to the last one.
            setPage(function (p) { return Math.min(p, Math.max(1, Math.ceil(left.length / PAGE_SIZE))); });
            setPicked([]);
            setConfirming(false);
            toastIds.current.push(toast({ type: 'success', message: "".concat(plural(ids.length), " deleted.") }));
        }, 1200);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        {/* The case 'Data table page' adds search, a filter and sorting here. */}
        <Stack gap="small">
          <TitleBar title="Invoices" id="bulk-actions-paged-table-top"/>
          <Paragraph tone="secondary" size="body2" measure="none">{plural(invoices.length)}</Paragraph>
        </Stack>

        {/* The toolbar. While any invoice is picked, the bar takes its place. */}
        <Cluster justify="between">
          <Cluster gap="small">
            {/* On the page from the start, so each new count is heard once. */}
            <Paragraph id="bulk-actions-paged-table-count" role="status" size="body2" measure="none">
              {count > 0 ? "".concat(formatCount(count), " selected") : ''}
            </Paragraph>
            {count > 0 && !everyRow && (<Button size="small" type="textOnly" state="enabled" label={"Select All ".concat(formatCount(invoices.length))} onClickButton={pickEveryRow}/>)}
          </Cluster>
          {count > 0 ? (<Cluster gap="small">
              <Button size="small" type="secondary" state="enabled" label="Export" onClickButton={function () { return toastIds.current.push(toast({ type: 'success', message: "Export of ".concat(plural(count), " sent to dana@acme.example.") })); }}/>
              <Button size="small" type="secondary" color="danger" state="enabled" label="Delete" onClickButton={function () { setToDelete(pickedInvoices); setConfirming(true); }}/>
              <Tooltip title="More">
                <IconButton color="iconOnly" state={menuOpen ? 'selected' : 'enabled'} size="small" iconName="Ellipsis" ariaLabel={"More actions for ".concat(plural(count))} aria-haspopup="menu" aria-expanded={menuOpen} onClick={function (e) {
                setMenuAnchor(e.currentTarget);
                setMenuOpen(function (o) { return !o; });
            }}/>
              </Tooltip>
              <Button ref={clearButton} size="small" type="tertiary" state="enabled" label="Clear Selection" onClickButton={clearSelection}/>
            </Cluster>) : invoices.length === 0 ? null : (<Button size="small" type="secondary" state="enabled" label="Export All" onClickButton={function () { return toastIds.current.push(toast({ type: 'success', message: "Export of ".concat(plural(invoices.length), " sent to dana@acme.example.") })); }}/>)}
        </Cluster>

        {invoices.length === 0 ? (
        // The case 'Empty list' takes the table's place.
        <Surface minHeight="tall" align="center">
            <EmptyBox size="large" text="No invoices yet" secondText="Your next invoice appears here after the next payment." action={<Button ref={createButton} size="medium" type="primary" state="enabled" label="Create Invoice" onClickButton={function () { return console.info('Open the new invoice form'); }}/>}/>
          </Surface>) : (<TableContainer aria-label="Invoices" minWidth="640px">
            <TableHeader>
              <TableRow>
                <TableHeaderCell width="48px">
                  <Paragraph ref={headerBox} measure="none">
                    <Checkbox aria-label="Select all invoices on this page" checked={wholePage} indeterminate={onPage > 0 && !wholePage} onChange={togglePage}/>
                  </Paragraph>
                </TableHeaderCell>
                <TableHeaderCell width="110px">Invoice</TableHeaderCell>
                <TableHeaderCell>Customer</TableHeaderCell>
                <TableHeaderCell width="130px">Date</TableHeaderCell>
                <TableHeaderCell width="120px" align="right">Amount</TableHeaderCell>
                <TableHeaderCell width="100px">Status</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {rows.map(function (inv) { return (<TableRow key={inv.id}>
                <TableCell width="48px">
                  <Checkbox aria-label={"Select ".concat(inv.number)} checked={picked.includes(inv.id)} onChange={function (on) { return toggle(inv.id, on); }}/>
                </TableCell>
                <TableCell width="110px">{inv.number}</TableCell>
                <TableCell>{inv.customer}</TableCell>
                <TableCell width="130px">{inv.date}</TableCell>
                <TableCell width="120px" align="right">{formatMoney(inv.cents / 100)}</TableCell>
                <TableCell width="100px">
                  {inv.status === 'Past due' ? <Tag variant="dot" size="small" color="error" label={inv.status}/> : <Tag variant="textOnly" size="small" label={inv.status}/>}
                </TableCell>
              </TableRow>); })}
          </TableContainer>)}

        {/* Changing page keeps the picked invoices. A real app also passes `getHref`, so each page has an address. */}
        <Pagination aria-label="Invoice pages" page={page} pageCount={pageCount} onPageChange={setPage} scrollTargetId="bulk-actions-paged-table-top"/>
      </Stack>

      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label={"Actions for ".concat(plural(count))} width={200}>
          <MenuItem size="small" iconName="Mail" label="Send Receipts" onClick={function () { return choose(function () { return toastIds.current.push(toast({ type: 'success', message: "Receipts for ".concat(plural(count), " sent.") })); }); }}/>
          <MenuItem size="small" iconName="Check" label="Mark as Paid" onClick={function () { return choose(markPaid); }}/>
        </Menu>
      </Popover>

      {/* After a delete the bar is gone, so the Modal gives focus to the header Checkbox. Cancel gives it back to Delete. */}
      <Modal isOpen={confirming} size="small" title={"Delete ".concat(formatCount(toDelete.length), " ").concat(toDelete.length === 1 ? 'Invoice' : 'Invoices')} onClose={closeConfirm} returnFocus={headerCheckbox} actions={<>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={closeConfirm}/>
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={deletePicked}/>
          </>}>
        <Paragraph measure="none">{"This deletes ".concat(nameInvoices(toDelete), ".")}</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Payments made on them stay in Payments.</Paragraph>
      </Modal>
    </Center>);
}
