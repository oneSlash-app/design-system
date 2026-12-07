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
var tools = [
    { id: 'read', name: 'Read pages and files', does: 'Reads the workspace to answer and to plan.' },
    { id: 'post', name: 'Post in threads', does: 'Posts replies and updates in Acme threads.' },
    { id: 'edit', name: 'Edit pages', does: 'Changes the text of a page.', risky: 'Risky: it changes shared work, so it cannot be set to Allow.' },
    { id: 'pull', name: 'Open pull requests', does: 'Proposes code changes for review.', risky: 'Risky: it changes shared work, so it cannot be set to Allow.' },
    { id: 'deploy', name: 'Deploy to production', does: 'Puts a change live.', risky: 'Risky: it changes what customers see, so it cannot be set to Allow.' },
    { id: 'delete', name: 'Delete files', does: 'Removes files from the workspace.', risky: 'Risky: a deleted file cannot be brought back, so it cannot be set to Allow.' },
];
var allOptions = [
    { value: 'allow', label: 'Allow' },
    { value: 'ask', label: 'Ask' },
    { value: 'never', label: 'Never' },
];
// A risky tool offers no 'Allow'.
var riskyOptions = allOptions.filter(function (o) { return o.value !== 'allow'; });
var firstClients = [
    { id: 'cli', name: 'Acme CLI', connected: 'Connected by Ben Carter on Oct 3, 2026' },
    { id: 'slack', name: 'Acme for Slack', connected: 'Connected by Dana Lee on Aug 19, 2026' },
    { id: 'reports', name: 'Reporting script', connected: 'Connected by Omar Reyes on Nov 2, 2026' },
];
// A real app reads `canChange` from the person's role. Only an admin can change the tools.
// The example shows an admin's view. A real app passes `canChange` from the person's role.
export default function AgentPermissionsPerTool(_a) {
    var _b = _a === void 0 ? {} : _a, _c = _b.canChange, canChange = _c === void 0 ? true : _c;
    var _d = useState({ read: 'allow', post: 'allow', edit: 'ask', pull: 'ask', deploy: 'ask', delete: 'never' }), settings = _d[0], setSettings = _d[1];
    var _e = useState(null), savingTool = _e[0], setSavingTool = _e[1];
    var _f = useState(firstClients), clients = _f[0], setClients = _f[1];
    var _g = useState(null), confirming = _g[0], setConfirming = _g[1];
    var _h = useState(null), revoking = _h[0], setRevoking = _h[1];
    var timers = useRef([]);
    var toastIds = useRef([]);
    var cancelRevoke = useRef(null);
    var guideButton = useRef(null);
    // Each row's Revoke button by client id, so focus can move to one when the button that had it is gone.
    var revokeButtons = useRef({});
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
    // The confirm opens in the row, with focus on 'Cancel'.
    function askToRevoke(c) {
        setConfirming(c.id);
        focusNext.current = function () { var _a; return (_a = cancelRevoke.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Cancel' goes away with the confirm, so focus goes back to the row's Revoke button.
    function keepClient(c) {
        if (revoking)
            return;
        setConfirming(null);
        focusNext.current = function () { var _a; return (_a = revokeButtons.current[c.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function revoke(c) {
        var _a;
        if (revoking)
            return;
        var at = clients.findIndex(function (x) { return x.id === c.id; });
        var neighbor = (_a = clients[at + 1]) !== null && _a !== void 0 ? _a : clients[at - 1];
        setRevoking(c.id);
        later(function () {
            setRevoking(null);
            setConfirming(null);
            setClients(function (list) { return list.filter(function (x) { return x.id !== c.id; }); });
            // The row is gone: focus goes to the next row's Revoke, or the one before it when it was the last.
            // With no client left, it goes to the guide Button in the empty list.
            focusNext.current = function () { var _a; return (_a = (neighbor ? revokeButtons.current[neighbor.id] : guideButton.current)) === null || _a === void 0 ? void 0 : _a.focus(); };
            toastIds.current.push(toast({ type: 'success', message: "".concat(c.name, " revoked.") }));
        }, 1200);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Agent tools</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">What Acme Agent may do in this workspace, for everyone.</Paragraph>
        </Stack>
        {/* One line at the top says why nothing can be changed, and who can. */}
        {!canChange && <Alert type="info" variant="inline" message="Only admins can change these settings. Your admin is Dana Lee." autoDismiss={false}/>}

        <SettingsSection title="Tools" description="Each choice saves as soon as you make it. Ask means Acme Agent asks before each use.">
          <TableContainer stackOnPhone>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Tool</TableHeaderCell>
                <TableHeaderCell width="184px">Setting</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {tools.map(function (t) {
            var _a;
            return (<TableRow key={t.id}>
                <TableCell>
                  <Stack gap="small">
                    {t.name}
                    <Paragraph size="body2" tone="secondary" measure="none">{(_a = t.risky) !== null && _a !== void 0 ? _a : t.does}</Paragraph>
                  </Stack>
                </TableCell>
                <TableCell width="184px">
                  <SegmentedControl size="small" aria-label={t.name} options={t.risky ? riskyOptions : allOptions} value={settings[t.id]} disabled={!canChange} onChange={function (next) { return choose(t, next); }}/>
                </TableCell>
              </TableRow>);
        })}
          </TableContainer>
        </SettingsSection>

        <SettingsSection title="Connected apps" description="Apps that use Acme Agent from outside Acme. They can use the tools above.">
          {clients.length > 0 ? (<TableContainer stackOnPhone>
              {clients.map(function (c) { return (<TableRow key={c.id}>
                  <TableCell>
                    <Stack gap="small">
                      {c.name}
                      <Paragraph size="body2" tone="secondary" measure="none">{confirming === c.id ? "Revoke ".concat(c.name, "? It stops working until someone connects it again.") : c.connected}</Paragraph>
                    </Stack>
                  </TableCell>
                  {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                  <TableCell width="168px" align="right">
                    {confirming === c.id ? (<Cluster gap="small" justify="end">
                        <Button ref={cancelRevoke} size="small" type="tertiary" state={revoking ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel revoking ".concat(c.name)} onClickButton={function () { return keepClient(c); }}/>
                        <Button size="small" type="primary" color="danger" state="enabled" label="Revoke" aria-label={"Revoke ".concat(c.name)} loading={revoking === c.id} onClickButton={function () { return revoke(c); }}/>
                      </Cluster>) : (canChange && (<Cluster justify="end">
                          <Button ref={function (el) { revokeButtons.current[c.id] = el; }} size="small" type="tertiary" state={revoking ? 'disabled' : 'enabled'} label="Revoke" aria-label={"Revoke ".concat(c.name)} onClickButton={function () { return askToRevoke(c); }}/>
                        </Cluster>))}
                  </TableCell>
                </TableRow>); })}
            </TableContainer>) : (<EmptyBox size="small" icon="Plug" text="No connected apps" secondText="Apps you connect to Acme Agent appear here." action={<Button ref={guideButton} size="small" type="secondary" state="enabled" label="Read the Setup Guide" href="/docs/agent/clients"/>}/>)}
        </SettingsSection>
      </Stack>
    </Center>);
}
