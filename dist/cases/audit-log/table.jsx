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
import { Bot } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import TitleBar from '../../components/titleBar';
import Paragraph from '../../components/paragraph';
import Surface from '../../components/surface';
import EmptyBox from '../../components/emptyBox';
import Button from '../../components/button';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import UserImage from '../../components/userImage';
import Pagination from '../../components/pagination';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { formatCount } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';
var agentName = 'Acme Agent';
// Everyone who can show in the log. The agent is listed under its own name, after the people.
var people = ['Dana Lee', 'Ben Carter', 'Omar Reyes', 'Mia Park'];
// `label` is the menu item, in Title Case. `current` names the choice in the line under the title.
var kinds = [
    { value: 'members', label: 'Members', current: 'members' },
    { value: 'billing', label: 'Billing', current: 'billing' },
    { value: 'keys', label: 'API Keys', current: 'API keys' },
    { value: 'settings', label: 'Settings', current: 'settings' },
    { value: 'logins', label: 'Log Ins', current: 'log ins' },
    { value: 'agent', label: 'Agent Actions', current: 'agent actions' },
];
// A range is a preset, as the case 'Filter menu' says. `hours` is how far back it reaches.
var ranges = [
    { value: 'day', label: 'Last 24 Hours', current: 'last 24 hours', hours: 24 },
    { value: 'week', label: 'Last 7 Days', current: 'last 7 days', hours: 24 * 7 },
    { value: 'month', label: 'Last 30 Days', current: 'last 30 days', hours: 24 * 30 },
    { value: 'quarter', label: 'Last 90 Days', current: 'last 90 days', hours: 24 * 90 },
    { value: 'all', label: 'All Time', current: 'all time', hours: Infinity },
];
// What each person did, written as the rest of a sentence that starts with their name.
// An agent's action says who asked for it or approved it.
var actions = [
    { who: 'Dana Lee', kind: 'members', what: 'Invited Leo Grant as a member' },
    { who: agentName, kind: 'agent', what: 'Merged pull request 42, approved by Dana Lee' },
    { who: 'Ben Carter', kind: 'keys', what: "Created the API key 'Deploy'" },
    { who: 'Omar Reyes', kind: 'logins', what: 'Logged in from a new device' },
    { who: 'Dana Lee', kind: 'billing', what: 'Changed the plan from Pro to Business' },
    { who: 'Mia Park', kind: 'settings', what: 'Changed the workspace name to Acme Design' },
    { who: 'Ben Carter', kind: 'members', what: 'Changed the role of Mia Park from member to admin' },
    { who: agentName, kind: 'agent', what: 'Sent the weekly report, asked by Ben Carter' },
    { who: 'Dana Lee', kind: 'keys', what: "Revoked the API key 'Old laptop'" },
    { who: 'Omar Reyes', kind: 'settings', what: 'Turned on two-step login for everyone' },
    { who: 'Ben Carter', kind: 'billing', what: 'Updated the payment method' },
    { who: 'Mia Park', kind: 'logins', what: 'Logged in from a new device' },
    { who: 'Dana Lee', kind: 'members', what: 'Removed Ana Silva from the workspace' },
];
var monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// The exact time, with the year: 'Nov 16, 2026, 2:40 PM'. A real app writes it in the person's time zone.
function fullTime(at) {
    var d = new Date(at);
    var hours = d.getUTCHours();
    var minutes = String(d.getUTCMinutes()).padStart(2, '0');
    return "".concat(monthNames[d.getUTCMonth()], " ").concat(d.getUTCDate(), ", ").concat(d.getUTCFullYear(), ", ").concat(hours % 12 || 12, ":").concat(minutes, " ").concat(hours < 12 ? 'AM' : 'PM');
}
// 'Now' in the example is Nov 16, 2026, 2:40 PM.
var NOW = Date.UTC(2026, 10, 16, 14, 40);
var HOUR = 60 * 60 * 1000;
// A real app asks the server for one page. This makes the 312 events the server would hold, newest first.
var firstEvents = Array.from({ length: 312 }, function (_, i) {
    var at = NOW - (i * 7 + 2) * HOUR - ((i * 13) % 60) * 60 * 1000;
    var action = actions[(i * 5 + 1) % actions.length];
    // Each merge is of its own pull request.
    return __assign(__assign({ id: "e-".concat(i), at: at, time: fullTime(at) }, action), { what: action.what.replace('request 42', "request ".concat(420 - i)) });
});
var PAGE_SIZE = 25;
export default function AuditLogTable() {
    var _a, _b;
    var _c = useState(firstEvents), events = _c[0], setEvents = _c[1];
    // null means the filter is off. The range always has a choice, and opens on the last 30 days.
    var _d = useState(null), who = _d[0], setWho = _d[1];
    var _e = useState(null), kind = _e[0], setKind = _e[1];
    var _f = useState('month'), range = _f[0], setRange = _f[1];
    var _g = useState(1), page = _g[0], setPage = _g[1];
    var _h = useState(false), exporting = _h[0], setExporting = _h[1];
    var _j = useState('who'), menu = _j[0], setMenu = _j[1];
    var _k = useState(null), menuAnchor = _k[0], setMenuAnchor = _k[1];
    var _l = useState(false), menuOpen = _l[0], setMenuOpen = _l[1];
    var timer = useRef();
    var toastIds = useRef([]);
    var whoButton = useRef(null);
    // On unmount it stops the export and closes every toast it opened.
    useEffect(function () { return function () {
        clearTimeout(timer.current);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    var currentKind = kinds.find(function (k) { return k.value === kind; });
    var currentRange = (_a = ranges.find(function (r) { return r.value === range; })) !== null && _a !== void 0 ? _a : ranges[2];
    var found = events.filter(function (e) { return (who === null || e.who === who) && (kind === null || e.kind === kind) && NOW - e.at <= currentRange.hours * HOUR; });
    var pageCount = Math.ceil(found.length / PAGE_SIZE);
    var rows = found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    // The line under the title says the total, and what the filters leave.
    var parts = [who, currentKind === null || currentKind === void 0 ? void 0 : currentKind.current, range !== 'all' ? currentRange.current : null].filter(Boolean);
    var eventsWord = function (n) { return (n === 1 ? 'event' : 'events'); };
    var countLine = parts.length > 0
        ? "".concat(formatCount(found.length), " of ").concat(formatCount(events.length), " events, ").concat(parts.join(', '), ".")
        : "".concat(formatCount(events.length), " ").concat(eventsWord(events.length));
    function toggleMenu(which, anchor) {
        if (menuOpen && menu === which) {
            setMenuOpen(false);
            return;
        }
        setMenu(which);
        setMenuAnchor(anchor);
        setMenuOpen(true);
    }
    // A new filter goes back to page 1: page 4 of the old list means nothing in the new one.
    function choose(next) {
        if (next.who !== undefined)
            setWho(next.who);
        if (next.kind !== undefined)
            setKind(next.kind);
        if (next.range !== undefined)
            setRange(next.range);
        setPage(1);
        setMenuOpen(false);
    }
    // The Button goes away with the empty text, so focus goes to the first filter.
    function clearFilters() {
        var _a;
        choose({ who: null, kind: null, range: 'all' });
        (_a = whoButton.current) === null || _a === void 0 ? void 0 : _a.focus();
    }
    // The file holds what the filters leave, every page of it. An export is an event too, so it is written to the log.
    function exportEvents() {
        if (exporting)
            return;
        setExporting(true);
        var count = found.length;
        // Stands in for the server making the file. A real app starts the download here.
        timer.current = setTimeout(function () {
            setExporting(false);
            setEvents(function (list) { return __spreadArray([
                { id: "e-export-".concat(list.length), at: NOW, time: fullTime(NOW), who: 'Dana Lee', kind: 'settings', what: "Exported ".concat(formatCount(count), " ").concat(eventsWord(count), " from the audit log") }
            ], list, true); });
            toastIds.current.push(toast({ type: 'success', message: "Exported ".concat(formatCount(count), " ").concat(eventsWord(count), " to acme-audit-log.csv.") }));
        }, 900);
    }
    // The label is the current choice, and the chevron says it opens a menu, as the case 'Scope picker' says.
    function filterButton(which, label, on, does) {
        return (<Button ref={which === 'who' ? whoButton : undefined} size="small" type={on ? 'secondary' : 'tertiary'} state={menuOpen && menu === which ? 'selected' : 'enabled'} label={label} actionIcon="ChevronDown" aria-label={"".concat(label, ", ").concat(does)} aria-haspopup="menu" aria-expanded={menuOpen && menu === which} onClickButton={function (e) { return toggleMenu(which, e.currentTarget); }}/>);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <TitleBar title="Audit log" id="audit-log-table-top" actions={<Button size="small" type="secondary" state={found.length === 0 ? 'disabled' : 'enabled'} label="Export CSV" decoIcon="Download" loading={exporting} onClickButton={exportEvents}/>}/>
          <Paragraph role="status" tone="secondary" size="body2" measure="none">{countLine}</Paragraph>
          {/* Said once, on the page: how long the log is kept, that nobody can change it, and whose clock the times use. */}
          <Paragraph tone="secondary" size="body2" measure="none">
            Events are kept for 1 year and cannot be changed or deleted. Times are in Pacific Time.
          </Paragraph>
        </Stack>

        {/* Three filters, so each is a Button that names its own choice. An icon could not say which is which. */}
        <Cluster gap="small">
          {filterButton('who', who !== null && who !== void 0 ? who : 'Anyone', who !== null, 'filter by who did it')}
          {filterButton('kind', (_b = currentKind === null || currentKind === void 0 ? void 0 : currentKind.label) !== null && _b !== void 0 ? _b : 'Any Action', kind !== null, 'filter by action')}
          {filterButton('range', currentRange.label, range !== 'all', 'filter by date')}
        </Cluster>

        {/* A real app shows 10 Skeleton rows while a page loads and the case 'Load failure' when it fails, as the case 'Data table page' says. */}
        {events.length === 0 ? (
        // A new workspace has none. The rule 'An empty list says what will fill it' says what to write.
        <Surface minHeight="tall" align="center">
            <EmptyBox size="large" text="No events yet" secondText="Changes to members, billing, API keys and settings appear here."/>
          </Surface>) : found.length === 0 ? (
        // The case 'Empty search': what was looked for, and a way to clear it.
        <Surface minHeight="tall" align="center">
            <EmptyBox size="large" icon="Search" text={"No events match ".concat(parts.join(', '))} secondText="Choose another filter, or clear the filters." action={<Button size="medium" type="secondary" state="enabled" label="Clear Filters" onClickButton={clearFilters}/>}/>
          </Surface>) : (
        // Newest first, always. The log has no sort, no More menu and no row action: a row is only read.
        <TableContainer aria-label="Audit log" minWidth="640px">
            <TableHeader>
              <TableRow>
                <TableHeaderCell width="200px">Time</TableHeaderCell>
                <TableHeaderCell width="170px">Done By</TableHeaderCell>
                <TableHeaderCell>Event</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {rows.map(function (e) { return (<TableRow key={e.id}>
                <TableCell width="200px">{e.time}</TableCell>
                <TableCell width="170px">
                  {/* The agent shows its icon face and its own name, never a person's. */}
                  <Cluster gap="small">
                    {e.who === agentName ? <UserImage userHandle={e.who} icon={Bot} size={20} decorative/> : <UserImage userHandle={e.who} size={20} decorative/>}
                    {e.who}
                  </Cluster>
                </TableCell>
                <TableCell>{e.what}</TableCell>
              </TableRow>); })}
          </TableContainer>)}

        {/* It shows nothing with one page. A real app also passes `getHref`, so each page has an address. */}
        <Pagination aria-label="Audit log pages" page={page} pageCount={pageCount} onPageChange={setPage} scrollTargetId="audit-log-table-top"/>
      </Stack>

      {/* One menu is open at a time. Each gives focus back to its own Button. */}
      <Popover open={menuOpen && menu === 'who'} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label="Filter by who did it" width={220}>
          <MenuItem size="small" label="Anyone" isSelected={who === null} role="menuitemradio" onClick={function () { return choose({ who: null }); }}/>
          <Line />
          {people.map(function (p) { return (<MenuItem key={p} size="small" label={p} isSelected={who === p} role="menuitemradio" onClick={function () { return choose({ who: p }); }}/>); })}
          <MenuItem size="small" label={agentName} isSelected={who === agentName} role="menuitemradio" onClick={function () { return choose({ who: agentName }); }}/>
        </Menu>
      </Popover>
      <Popover open={menuOpen && menu === 'kind'} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label="Filter by action" width={220}>
          <MenuItem size="small" label="Any Action" isSelected={kind === null} role="menuitemradio" onClick={function () { return choose({ kind: null }); }}/>
          <Line />
          {kinds.map(function (k) { return (<MenuItem key={k.value} size="small" label={k.label} isSelected={kind === k.value} role="menuitemradio" onClick={function () { return choose({ kind: k.value }); }}/>); })}
        </Menu>
      </Popover>
      <Popover open={menuOpen && menu === 'range'} anchorEl={menuAnchor} onClose={function () { return setMenuOpen(false); }} returnFocus>
        <Menu navigable aria-label="Filter by date" width={220}>
          {ranges.map(function (r) { return (<MenuItem key={r.value} size="small" label={r.label} isSelected={range === r.value} role="menuitemradio" onClick={function () { return choose({ range: r.value }); }}/>); })}
        </Menu>
      </Popover>
    </Center>);
}
