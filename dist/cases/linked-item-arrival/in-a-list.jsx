'use client';
import { useEffect, useRef, useState } from 'react';
import ItemList from '../../components/itemList';
import { SettingsLayout } from '../../components/settingsSection';
import Heading from '../../components/heading';
import VisuallyHidden from '../../components/visuallyHidden';
import Paragraph from '../../components/paragraph';
import Alert from '../../components/alert';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import TextField from '../../components/textField';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import EmptyBox from '../../components/emptyBox';
import Surface from '../../components/surface';
import PageShell from '../../components/pageShell';
import { Cluster, Stack } from '../../components/layout';
// A real app reads these from the server.
var threads = [
    { id: 'design-review', title: 'Design review', from: 'Omar Reyes', status: 'Open', body: ['The new home page screens are ready to look at.', 'Tell me what to change by Thursday.'] },
    { id: 'budget-review', title: 'Budget review', from: 'Ben Carter', status: 'Resolved', body: ['Every team stayed inside its plan this year.', 'I closed this thread on Nov 12, 2026.'] },
    { id: 'launch-plan', title: 'Launch plan', from: 'Mia Park', status: 'Open', body: ['The plan covers the announcement, the pricing page and the support hand-off.'] },
    { id: 'pricing-review', title: 'Pricing review', from: 'Ana Silva', status: 'Open', body: ['Two of the three plans change price in January.'] },
    { id: 'hiring-plan', title: 'Hiring plan', from: 'Leo Grant', status: 'Resolved', body: ['All four roles for the first half of next year are filled.'] },
];
var statuses = ['Open', 'Resolved'];
var has = function (t, words) { return "".concat(t.title, " ").concat(t.from).toLowerCase().includes(words.toLowerCase()); };
export default function LinkedItemArrivalInAList() {
    // Opens with two filters on, as a person may have left the list: open threads that match "review".
    var _a = useState('Open'), status = _a[0], setStatus = _a[1];
    var _b = useState('review'), query = _b[0], setQuery = _b[1];
    var _c = useState('design-review'), openId = _c[0], setOpenId = _c[1];
    // On a phone the list is the screen until a thread is open.
    var _d = useState(false), showDetail = _d[0], setShowDetail = _d[1];
    // The filters the last arrival cleared. While it is set, the line with 'Undo' shows.
    var _e = useState(null), cleared = _e[0], setCleared = _e[1];
    // The link pointed at a thread that is gone.
    var _f = useState(false), gone = _f[0], setGone = _f[1];
    var _g = useState(null), searchAnchor = _g[0], setSearchAnchor = _g[1];
    var _h = useState(false), searchOpen = _h[0], setSearchOpen = _h[1];
    var _j = useState(null), filterAnchor = _j[0], setFilterAnchor = _j[1];
    var _k = useState(false), filterOpen = _k[0], setFilterOpen = _k[1];
    var openHeading = useRef(null);
    var searchButton = useRef(null);
    var filterButton = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var words = query.trim();
    var shown = threads.filter(function (t) { return (status === null || t.status === status) && (words === '' || has(t, words)); });
    var filtering = words !== '' || status !== null;
    var matching = [words !== '' ? "\"".concat(words, "\"") : null, status !== null ? status.toLowerCase() : null].filter(Boolean).join(', ');
    var countLine = filtering ? "".concat(shown.length, " of ").concat(threads.length, " threads match ").concat(matching, ".") : "".concat(threads.length, " threads");
    var open = threads.find(function (t) { return t.id === openId; });
    // The next action on the list ends both lines: 'Undo' is for the arrival that just happened.
    function endLines() {
        setCleared(null);
        setGone(false);
    }
    // A real app runs this once when the page loads, with the id from the address, such as /threads/budget-review.
    function arrive(id) {
        var thread = threads.find(function (t) { return t.id === id; });
        if (!thread) {
            // The thread is gone: one line says so. The list, its filters and the open thread stay as they are.
            setCleared(null);
            setGone(true);
            return;
        }
        // Only a filter that hides the thread is cleared. One that the thread passes stays on.
        var took = {};
        if (status !== null && thread.status !== status)
            took.status = status;
        if (words !== '' && !has(thread, words))
            took.query = query;
        if (took.status)
            setStatus(null);
        if (took.query !== undefined)
            setQuery('');
        setGone(false);
        setOpenId(thread.id);
        setShowDetail(true);
        // Focus goes to the thing the link pointed at: the heading of the open thread.
        focusNext.current = function () { var _a; return (_a = openHeading.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        // The page says what it cleared. With no filter in the way, nothing is cleared and no line shows.
        setCleared(took.status || took.query !== undefined ? took : null);
    }
    // The filters come back. The thread may leave the list, and it stays open beside it.
    // The line is gone, so focus goes to the Button of a filter that came back. Its name says the filter.
    function undo(took) {
        if (took.status)
            setStatus(took.status);
        if (took.query !== undefined)
            setQuery(took.query);
        setCleared(null);
        focusNext.current = function () { var _a; return (_a = (took.query !== undefined ? searchButton : filterButton).current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // The Button clears the words and the filter. Focus goes to the search button, because the field is in the closed Popover.
    function clearFilter() {
        var _a;
        endLines();
        setQuery('');
        setStatus(null);
        (_a = searchButton.current) === null || _a === void 0 ? void 0 : _a.focus();
    }
    function chooseStatus(next) {
        endLines();
        setFilterOpen(false);
        setStatus(next);
    }
    // A real app passes the router from its framework and reads the open thread from its address. Here both set it.
    var router = {
        push: function (url) { var _a; return setOpenId((_a = url.split('/').pop()) !== null && _a !== void 0 ? _a : threads[0].id); },
        replace: function (url) { var _a; return setOpenId((_a = url.split('/').pop()) !== null && _a !== void 0 ? _a : threads[0].id); },
    };
    // The list is the `nav` itself, so on a phone it is the whole screen.
    var list = shown.length > 0 ? (<ItemList id="linked-item-arrival-in-a-list" aria-label="Threads" items={shown.map(function (t) { return ({ id: t.id, label: t.title, secondLabel: "".concat(t.from, ", ").concat(t.status.toLowerCase()) }); })} selectedId={openId} onSelect={function (id, how) {
            endLines();
            if (how === 'keyboard')
                router.replace("/threads/".concat(id));
            else
                router.push("/threads/".concat(id));
            setShowDetail(true);
        }}/>) : (<EmptyBox size="small" icon="Search" text={words !== '' ? "No ".concat(status ? "".concat(status.toLowerCase(), " ") : '', "threads match \"").concat(words, "\"") : "No ".concat(status === null || status === void 0 ? void 0 : status.toLowerCase(), " threads")} secondText={words !== '' ? 'Check the spelling, or search for fewer words.' : 'Choose another status, or clear the filter.'} action={<Button size="small" type="secondary" state="enabled" label={status !== null ? 'Clear Filter' : 'Clear Search'} onClickButton={clearFilter}/>}/>);
    return (<PageShell>
      <Stack gap="xlarge">
        {/* These two Buttons stand in for a link that someone sent. A real app has no such Buttons: it reads the address. */}
        <Cluster gap="small">
          <Button size="small" type="secondary" state="enabled" label="Open the Link to Budget Review" onClickButton={function () { return arrive('budget-review'); }}/>
          <Button size="small" type="secondary" state="enabled" label="Open the Link to a Deleted Thread" onClickButton={function () { return arrive('offsite'); }}/>
        </Cluster>
        <Stack gap="large">
          <Stack gap="small">
            <Cluster justify="between">
              <Heading level={1} size="h5">Threads</Heading>
              {/* Search and the filter, as the cases 'Collapsible search' and 'Filter menu' say. */}
              <Cluster gap="small">
                <Tooltip title={words !== '' ? "Search: ".concat(words) : 'Search'}>
                  <IconButton ref={searchButton} color={words !== '' ? 'secondary' : 'iconOnly'} state={searchOpen ? 'selected' : 'enabled'} size="small" iconName="Search" ariaLabel={words !== '' ? "Search: ".concat(words) : 'Search'} aria-haspopup="dialog" aria-expanded={searchOpen} onClick={function (e) {
            setSearchAnchor(e.currentTarget);
            setSearchOpen(function (o) { return !o; });
        }}/>
                </Tooltip>
                <Tooltip title={status !== null && status !== void 0 ? status : 'Filter by status'}>
                  <IconButton ref={filterButton} color={status ? 'secondary' : 'iconOnly'} state={filterOpen ? 'selected' : 'enabled'} size="small" iconName="ListFilter" ariaLabel={status ? "Filter by status: ".concat(status) : 'Filter by status'} aria-haspopup="menu" aria-expanded={filterOpen} onClick={function (e) {
            setFilterAnchor(e.currentTarget);
            setFilterOpen(function (o) { return !o; });
        }}/>
                </Tooltip>
              </Cluster>
            </Cluster>
            {/* What the list holds, and what the search and the filter leave. */}
            <Paragraph role="status" tone="secondary" size="body2" measure="none">{countLine}</Paragraph>
          </Stack>
          {/* Focus is on the thread, so a live region says the line. It is on the page before its text is set. */}
          <VisuallyHidden role="status">{cleared ? 'Filters cleared to show this thread.' : ''}</VisuallyHidden>
          {/* The line stays until the next action on the list or until the person leaves. It has no timer. */}
          {cleared && (<Surface tone="panel" padding="small" align="start">
              <Cluster justify="between">
                <Paragraph size="body2" measure="none">Filters cleared to show this thread.</Paragraph>
                <Button size="small" type="secondary" state="enabled" label="Undo" aria-label="Undo clearing the filters" onClickButton={function () { return undo(cleared); }}/>
              </Cluster>
            </Surface>)}
          {/* A thread that is gone: one line, and the list as it is. */}
          {gone && <Alert type="info" variant="inline" message="This thread was deleted." autoDismiss={false}/>}
          <SettingsLayout navWidth="wide" nav={list} showContent={showDetail} back={<Button size="small" type="tertiary" state="enabled" decoIcon="ChevronLeft" label="Back to Threads" onClickButton={function () { return setShowDetail(false); }}/>}>
            {open && (<>
                <Stack gap="small">
                  <Heading ref={openHeading} tabIndex={-1} level={2} size="h6">{open.title}</Heading>
                  <Paragraph tone="secondary" size="body2" measure="none">{open.from}, {open.status.toLowerCase()}</Paragraph>
                </Stack>
                <Stack gap="medium">
                  {open.body.map(function (paragraph) { return (<Paragraph key={paragraph} measure="none">{paragraph}</Paragraph>); })}
                </Stack>
              </>)}
          </SettingsLayout>
        </Stack>
      </Stack>

      <Popover open={searchOpen} anchorEl={searchAnchor} onClose={function () { return setSearchOpen(false); }} returnFocus aria-label="Search">
        <Menu width={288}>
          <TextField id="linked-item-arrival-in-a-list-search" type="search" size="small" autoFocus aria-label="Search threads" placeholder="Search threads" value={query} onChange={function (e) {
            endLines();
            setQuery(e.target.value);
        }} onKeyDown={function (e) {
            // Escape clears the search and closes. Enter closes and keeps it.
            if (e.key === 'Escape') {
                e.preventDefault();
                endLines();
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
          {statuses.map(function (s) { return (<MenuItem key={s} size="small" label={s} isSelected={s === status} role="menuitemradio" onClick={function () { return chooseStatus(s); }}/>); })}
          {status && <Line />}
          {status && <MenuItem size="small" iconName="X" label="Clear Filter" onClick={function () { return chooseStatus(null); }}/>}
        </Menu>
      </Popover>
    </PageShell>);
}
