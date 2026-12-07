'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import VisuallyHidden from '../../components/visuallyHidden';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server, in the order the person left them.
var firstReports = [
    { id: 'q3', name: 'Q3 report', updated: 'Updated Nov 14, 2026' },
    { id: 'hiring', name: 'Hiring plan', updated: 'Updated Oct 26, 2026' },
    { id: 'budget', name: 'Budget review', updated: 'Updated Nov 9, 2026' },
    { id: 'roadmap', name: 'Roadmap', updated: 'Updated Oct 16, 2026' },
    { id: 'pricing', name: 'Pricing notes', updated: 'Updated Oct 2, 2026' },
];
// Stands in for a save that does not go through: a move of 'Roadmap' never saves.
var failsFor = 'roadmap';
// The package exports this as `moveItem`. An example imports parts only, so it is written out here.
function moveItem(items, from, to) {
    var next = items.slice();
    var item = next.splice(from, 1)[0];
    next.splice(to, 0, item);
    return next;
}
export default function ListOrderMenu() {
    var _a = useState(firstReports), reports = _a[0], setReports = _a[1];
    // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
    var _b = useState(null), menuRow = _b[0], setMenuRow = _b[1];
    var _c = useState(null), menuAnchor = _c[0], setMenuAnchor = _c[1];
    var _d = useState(false), menuOpen = _d[0], setMenuOpen = _d[1];
    // What a screen reader hears after a move: the row and its new place.
    var _e = useState(''), said = _e[0], setSaid = _e[1];
    // The order the server has. A failed save goes back to it.
    var saved = useRef(firstReports);
    var timer = useRef();
    var toastIds = useRef([]);
    // Each row's More button by row id, so focus can stay on the row that moved.
    var moreButtons = useRef({});
    // Where focus goes after the next render, once the row is in its new place.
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
    function openMenu(r, anchor) {
        if (menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === r.id) {
            setMenuOpen(false);
            return;
        }
        setMenuRow(r);
        setMenuAnchor(anchor);
        setMenuOpen(true);
    }
    // The row moves at once and the order saves at once. No toast when it works: the row is already in its new place.
    function move(by) {
        if (!menuRow)
            return;
        var r = menuRow;
        var from = reports.findIndex(function (x) { return x.id === r.id; });
        var to = from + by;
        setMenuOpen(false);
        if (to < 0 || to >= reports.length)
            return;
        var next = moveItem(reports, from, to);
        setReports(next);
        setSaid("".concat(r.name, ", place ").concat(to + 1, " of ").concat(next.length));
        // The row has moved, so its More button keeps focus in its new place.
        focusNext.current = function () { var _a; return (_a = moreButtons.current[r.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
        // A newer save takes the place of one that is still on its way: it sends the whole order.
        clearTimeout(timer.current);
        if (r.id !== failsFor) {
            saved.current = next;
            return;
        }
        // Stands in for the request to the server. It fails, so the row goes back and an error toast says so.
        // The menu is closed, so the reason shows in a toast, which stays until the person closes it.
        timer.current = setTimeout(function () {
            setReports(saved.current);
            setSaid('');
            toastIds.current.push(toast({ type: 'error', message: "Could not move ".concat(r.name, ". It is back where it was.") }));
        }, 900);
    }
    var menuAt = menuRow ? reports.findIndex(function (x) { return x.id === menuRow.id; }) : -1;
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Pinned reports</Heading>
        <TableContainer stackOnPhone>
          {reports.map(function (r) { return (<TableRow key={r.id}>
              <TableCell>{r.name}</TableCell>
              <TableCell width="200px">{r.updated}</TableCell>
              <TableCell width="56px" align="right">
                <Cluster justify="end">
                  <Tooltip title="More">
                    <IconButton ref={function (el) { moreButtons.current[r.id] = el; }} color="iconOnly" state={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === r.id ? 'selected' : 'enabled'} size="small" iconName="Ellipsis" ariaLabel={"More actions for ".concat(r.name)} aria-haspopup="menu" aria-expanded={menuOpen && (menuRow === null || menuRow === void 0 ? void 0 : menuRow.id) === r.id} onClick={function (e) { return openMenu(r, e.currentTarget); }}/>
                  </Tooltip>
                </Cluster>
              </TableCell>
            </TableRow>); })}
        </TableContainer>
        {/* A polite status: a screen reader hears 'Budget review, place 2 of 5' after a move. */}
        <VisuallyHidden id="list-order-menu-status" role="status">{said}</VisuallyHidden>
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        {/* A real app's menu holds the row's other actions too, with a destructive one last, as the case 'More menu' says. */}
        <Menu navigable aria-label={menuRow ? "Actions for ".concat(menuRow.name) : 'Report actions'} width={200}>
          {/* The entry at an end is disabled, not hidden, so the menu keeps its shape. */}
          <MenuItem size="small" iconName="ArrowUp" label="Move Up" disabled={menuAt <= 0} onClick={function () { return move(-1); }}/>
          <MenuItem size="small" iconName="ArrowDown" label="Move Down" disabled={menuAt === reports.length - 1} onClick={function () { return move(1); }}/>
        </Menu>
      </Popover>
    </Center>);
}
