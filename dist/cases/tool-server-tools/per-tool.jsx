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
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Alert from '../../components/alert';
import Paragraph from '../../components/paragraph';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import SegmentedControl from '../../components/segmentedControl';
import SettingsSection from '../../components/settingsSection';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import EmptyBox from '../../components/emptyBox';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
var server = { name: 'Northwind CRM', connected: 'Connected by Ben Carter on Oct 3, 2026.' };
// A real app reads the tools from the server, and keeps each setting itself.
// A tool counts as risky unless the server says it only reads.
var tools = [
    { id: 'search', name: 'Search contacts', does: 'Finds contacts by name, company or email.' },
    { id: 'read', name: 'Read a deal', does: 'Reads the stage, the value and the notes of a deal.' },
    { id: 'note', name: 'Add a note', does: 'Risky: it adds a note that the whole sales team sees, so it cannot be set to Allow.', risky: true },
    { id: 'update', name: 'Update a deal', does: 'Risky: it changes the stage or the value of a deal, so it cannot be set to Allow.', risky: true },
    { id: 'delete', name: 'Delete a contact', does: 'Risky: it deletes a contact for good, so it cannot be set to Allow.', risky: true },
];
// The server added these since the last visit. Nobody has seen them, so they start on Never.
var newTools = [
    { id: 'export', name: 'Export contacts', does: 'Reads every contact into one file. New on Nov 14, 2026.' },
    { id: 'merge', name: 'Merge contacts', does: 'Risky: it joins two contacts into one, so it cannot be set to Allow. New on Nov 14, 2026.', risky: true },
];
var allOptions = [
    { value: 'allow', label: 'Allow' },
    { value: 'ask', label: 'Ask' },
    { value: 'never', label: 'Never' },
];
// A risky tool offers no 'Allow'.
var riskyOptions = allOptions.filter(function (o) { return o.value !== 'allow'; });
// The example shows an admin's view. A real app passes `canChange` from the person's role.
export default function ToolServerToolsPerTool(_a) {
    var _b = _a === void 0 ? {} : _a, _c = _b.canChange, canChange = _c === void 0 ? true : _c;
    var _d = useState({ search: 'allow', read: 'allow', note: 'ask', update: 'ask', delete: 'never', export: 'never', merge: 'never' }), settings = _d[0], setSettings = _d[1];
    var _e = useState(null), savingTool = _e[0], setSavingTool = _e[1];
    // Opens on a server that stopped answering, as if the person came to see why a run failed.
    var _f = useState('Not responding'), status = _f[0], setStatus = _f[1];
    var _g = useState(false), gone = _g[0], setGone = _g[1];
    var _h = useState(false), retrying = _h[0], setRetrying = _h[1];
    var _j = useState(false), confirming = _j[0], setConfirming = _j[1];
    var _k = useState(false), disconnecting = _k[0], setDisconnecting = _k[1];
    // The minutes below count back from when the page opened.
    var openedAt = useState(function () { return Date.now(); })[0];
    var _l = useState(35), checkedMinutesAgo = _l[0], setCheckedMinutesAgo = _l[1];
    var timers = useRef([]);
    var toastIds = useRef([]);
    var connectButton = useRef(null);
    var disconnectButton = useRef(null);
    var cancelDisconnect = useRef(null);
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
    // Stands in for the request to the server.
    function later(callback, ms) {
        timers.current.push(setTimeout(callback, ms));
    }
    // Each row's choice stands alone, so it saves as soon as it is made, and shows nothing when it works.
    // A press on a row that is still saving does nothing. The row stays enabled, so focus stays on it.
    function choose(tool, next) {
        if (!canChange || savingTool === tool.id || next === settings[tool.id])
            return;
        setSettings(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[tool.id] = next, _a)));
        });
        setSavingTool(tool.id);
        later(function () { return setSavingTool(function (id) { return (id === tool.id ? null : id); }); }, 900);
    }
    // 'Try Again' asks the server at once. It answers here.
    function tryAgain() {
        if (retrying)
            return;
        setRetrying(true);
        later(function () {
            setRetrying(false);
            setStatus('Connected');
            setCheckedMinutesAgo(0);
            // The new status says it works again, so no toast. 'Try Again' is gone, so focus goes to 'Disconnect'.
            focusNext.current = function () { var _a; return (_a = disconnectButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    // The confirm opens in the server's row, with focus on 'Cancel'.
    function askToDisconnect() {
        setConfirming(true);
        focusNext.current = function () { var _a; return (_a = cancelDisconnect.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Cancel' goes away with the confirm, so focus goes back to 'Disconnect'.
    function keepServer() {
        if (disconnecting)
            return;
        setConfirming(false);
        focusNext.current = function () { var _a; return (_a = disconnectButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function disconnect() {
        if (disconnecting)
            return;
        setDisconnecting(true);
        later(function () {
            setDisconnecting(false);
            setConfirming(false);
            setGone(true);
            // The server and its tools are gone, so a toast names it. Focus goes to 'Connect Tool Server'.
            focusNext.current = function () { var _a; return (_a = connectButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
            toastIds.current.push(toast({ type: 'success', message: "".concat(server.name, " disconnected.") }));
        }, 1200);
    }
    function renderRows(list) {
        return list.map(function (t) { return (<TableRow key={t.id}>
        <TableCell>
          <Stack gap="small">
            {t.name}
            <Paragraph size="body2" tone="secondary" measure="none">{t.does}</Paragraph>
          </Stack>
        </TableCell>
        <TableCell width="184px">
          <SegmentedControl size="small" aria-label={t.name} options={t.risky ? riskyOptions : allOptions} value={settings[t.id]} disabled={!canChange} onChange={function (next) { return choose(t, next); }}/>
        </TableCell>
      </TableRow>); });
    }
    var toolCount = tools.length + newTools.length;
    var line = confirming
        ? "Disconnect ".concat(server.name, "? Acme Agent loses its ").concat(toolCount, " tools at once. You can connect it again.")
        : status === 'Not responding'
            ? "".concat(server.name, " has not answered since 2:05 PM. Acme Agent cannot use its tools until it does. Acme tries again every 10 minutes.")
            : server.connected;
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        <Stack gap="small">
          <Cluster justify="between">
            <Heading level={1} size="h5">Tool servers</Heading>
            {/* It opens the case 'Connect a tool server'. */}
            {canChange && <Button ref={connectButton} size="small" type="primary" state="enabled" label="Connect Tool Server" decoIcon="Plus" onClickButton={function () { return console.info('Open Connect Tool Server'); }}/>}
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">Tools that Acme Agent gets from other servers, for everyone in Acme.</Paragraph>
        </Stack>
        {/* One line at the top says why nothing can be changed, and who can. */}
        {!canChange && <Alert type="info" variant="inline" message="Only admins can change these settings. Your admin is Dana Lee." autoDismiss={false}/>}

        {gone ? (<EmptyBox size="small" icon="Server" text="No tool servers" secondText="Servers you connect appear here with their tools."/>) : (<Stack gap="xlarge">
            {/* The server's row: its name, its status as the case 'Status of a connected source' says, and its Buttons. */}
            <Stack gap="medium">
              <Stack gap="small">
                <Heading level={2} size="h6">{server.name}</Heading>
                <Cluster gap="small">
                  <Tag variant="dot" size="small" color={status === 'Not responding' ? 'error' : 'default'} label={status}/>
                  <Cluster gap="small">
                    <Paragraph size="caption" tone="secondary" measure="none">Answered</Paragraph>
                    <TimeStamp createdAt={openedAt - checkedMinutesAgo * 60 * 1000} dateFormat="relative" data="time"/>
                  </Cluster>
                </Cluster>
                <Paragraph size="body2" tone={confirming ? 'primary' : 'secondary'} measure="none">{line}</Paragraph>
              </Stack>
              {canChange && (confirming ? (<Cluster gap="small">
                    <Button ref={cancelDisconnect} size="small" type="tertiary" state={disconnecting ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel disconnecting ".concat(server.name)} onClickButton={keepServer}/>
                    <Button size="small" type="primary" color="danger" state="enabled" label="Disconnect" aria-label={"Disconnect ".concat(server.name)} loading={disconnecting} onClickButton={disconnect}/>
                  </Cluster>) : (<Cluster gap="small">
                    {status === 'Not responding' && (<Button size="small" type="secondary" state="enabled" label="Try Again" aria-label={"Try again to reach ".concat(server.name)} loading={retrying} onClickButton={tryAgain}/>)}
                    <Button ref={disconnectButton} size="small" type="tertiary" state={retrying ? 'disabled' : 'enabled'} label="Disconnect" aria-label={"Disconnect ".concat(server.name)} onClickButton={askToDisconnect}/>
                  </Cluster>))}
            </Stack>

            <SettingsSection level={3} title="New tools" description={"".concat(server.name, " added these on Nov 14, 2026. They stay on Never until you set them.")}>
              <TableContainer stackOnPhone>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Tool</TableHeaderCell>
                    <TableHeaderCell width="184px">Setting</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                {renderRows(newTools)}
              </TableContainer>
            </SettingsSection>

            <SettingsSection level={3} title="Tools" description="Each choice saves as soon as you make it. Ask means Acme Agent asks before each use.">
              <TableContainer stackOnPhone>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Tool</TableHeaderCell>
                    <TableHeaderCell width="184px">Setting</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                {renderRows(tools)}
              </TableContainer>
            </SettingsSection>
          </Stack>)}
      </Stack>
    </Center>);
}
