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
import { useEffect, useRef, useState } from 'react';
import { Figma, FileText, Slack } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import BrandIcon from '../../components/brandIcon';
import Icon from '../../components/icon';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Progress from '../../components/progress';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the server.
var firstSources = [
    { id: 'slack', name: 'Slack', status: 'Connected', syncedMinutesAgo: 2 },
    { id: 'github', name: 'GitHub', status: 'Syncing', syncedMinutesAgo: 12, line: 'GitHub asked Acme to slow down. Syncing again at 2:45 PM.', brand: 'github' },
    { id: 'drive', name: 'Google Drive', status: 'Syncing', line: 'First import. Files show up as they arrive.', imported: { done: 12, total: 40 }, brand: 'google' },
    { id: 'figma', name: 'Figma', status: 'Needs reconnect', syncedMinutesAgo: 2 * 24 * 60, line: 'Access ran out on Nov 14, 2026. Reconnect to keep files in sync.' },
    { id: 'notion', name: 'Notion', status: 'Not responding', syncedMinutesAgo: 35, line: 'Notion has not answered since 2:10 PM. Acme tries again every 10 minutes.' },
];
// The case 'Status in a row': a grey dot for a usual state, a color only when a person must act.
var dotColor = {
    Connected: 'default',
    Syncing: 'default',
    'Needs reconnect': 'warning',
    'Not responding': 'error',
};
function renderLogo(s) {
    if (s.brand)
        return <BrandIcon name={s.brand} size={24}/>;
    return <Icon icon={s.id === 'slack' ? Slack : s.id === 'figma' ? Figma : FileText} size="medium" color="secondary"/>;
}
export default function ConnectionStatusRow() {
    var _a = useState(firstSources), sources = _a[0], setSources = _a[1];
    var _b = useState(null), working = _b[0], setWorking = _b[1];
    // The minutes above count back from when the page opened.
    var openedAt = useState(function () { return Date.now(); })[0];
    var timers = useRef([]);
    var toastIds = useRef([]);
    // Each row's Disconnect by source id, so focus can move there when Reconnect or Try Again goes away.
    var disconnectButtons = useRef({});
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // On unmount it stops every request and closes every toast it opened.
    useEffect(function () { return function () {
        timers.current.forEach(clearTimeout);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // 'Reconnect' stands in for the provider's sign-in; 'Try Again' asks the source at once. Both work here.
    function fix(s) {
        if (working)
            return;
        setWorking(s.id);
        timers.current.push(setTimeout(function () {
            setWorking(null);
            setSources(function (list) { return list.map(function (x) { return (x.id === s.id ? __assign(__assign({}, x), { status: 'Connected', syncedMinutesAgo: 0, line: undefined }) : x); }); });
            toastIds.current.push(toast({ type: 'success', message: "".concat(s.name, " is connected and syncing again.") }));
            // The Button that had focus is gone, so focus goes to the row's Disconnect.
            focusNext.current = function () { var _a; return (_a = disconnectButtons.current[s.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200));
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Integrations</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Connect the tools your team already uses.</Paragraph>
        </Stack>
        {/* A named table scrolls inside its own region on a phone, never the page. */}
        <TableContainer aria-label="Connected sources" minWidth="640px">
          {sources.map(function (s) {
            var busy = working === s.id;
            var minutes = s.syncedMinutesAgo;
            return (<TableRow key={s.id}>
                <TableCell width="56px">{renderLogo(s)}</TableCell>
                <TableCell>
                  <Stack gap="small">
                    <Heading level={2} size="subtitle1">{s.name}</Heading>
                    <Cluster gap="small">
                      <Tag variant="dot" size="small" color={dotColor[s.status]} label={s.status}/>
                      {minutes !== undefined && (<Cluster gap="small">
                          <Paragraph size="caption" tone="secondary" measure="none">Synced</Paragraph>
                          <TimeStamp createdAt={openedAt - minutes * 60 * 1000} dateFormat="relative" data={minutes < 24 * 60 ? 'time' : 'date'}/>
                        </Cluster>)}
                    </Cluster>
                    {s.line && <Paragraph tone="secondary" size="body2" measure="none">{s.line}</Paragraph>}
                    {s.imported && (<Progress label="Importing files" kind="share" size="small" value={s.imported.done} max={s.imported.total} valueText={"".concat(s.imported.done, " of ").concat(s.imported.total, " files")}/>)}
                  </Stack>
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place. */}
                <TableCell width="220px">
                  <Cluster gap="small" justify="end">
                    {s.status === 'Needs reconnect' && (<Button size="small" type="primary" state={working && !busy ? 'disabled' : 'enabled'} label="Reconnect" aria-label={"Reconnect ".concat(s.name)} loading={busy} onClickButton={function () { return fix(s); }}/>)}
                    {s.status === 'Not responding' && (<Button size="small" type="secondary" state={working && !busy ? 'disabled' : 'enabled'} label="Try Again" aria-label={"Try again to reach ".concat(s.name)} loading={busy} onClickButton={function () { return fix(s); }}/>)}
                    {/* The case 'Integrations' confirms Disconnect in a small Modal. */}
                    <Button ref={function (el) { disconnectButtons.current[s.id] = el; }} size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Disconnect" aria-label={"Disconnect ".concat(s.name)} onClickButton={function () { return console.info("Ask to disconnect ".concat(s.name)); }}/>
                  </Cluster>
                </TableCell>
              </TableRow>);
        })}
        </TableContainer>
      </Stack>
    </Center>);
}
