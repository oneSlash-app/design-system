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
import Heading from '../../components/heading';
import Alert from '../../components/alert';
import Paragraph from '../../components/paragraph';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Switch from '../../components/switch';
import SettingsSection from '../../components/settingsSection';
import EmptyBox from '../../components/emptyBox';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
var server = { name: 'Northwind CRM', short: 'Northwind', connected: 'Connected by Ben Carter on Oct 3, 2026.' };
var failedMessage = 'Could not save. Try again.';
// A real app reads the tools from the server, and keeps each setting itself.
// A tool counts as risky unless the server says it only reads. A risky tool that is on still asks before each use.
var tools = [
    { id: 'search', name: 'Search contacts', does: 'Finds contacts by name, company or email.', on: true },
    { id: 'read', name: 'Read a deal', does: 'Reads the stage, the value and the notes of a deal.', on: true },
    { id: 'note', name: 'Add a note', does: 'Risky: it adds a note that the whole sales team sees. Acme Agent asks before each use.', on: true },
    { id: 'update', name: 'Update a deal', does: 'Risky: it changes the stage or the value of a deal. Acme Agent asks before each use.', on: true, fails: true },
    { id: 'delete', name: 'Delete a contact', does: 'Risky: it deletes a contact for good. Acme Agent asks before each use.', on: false },
];
// The server added these since the last visit. Nobody has seen them, so they start off.
var newTools = [
    { id: 'export', name: 'Export contacts', does: 'Reads every contact into one file. New on Nov 14, 2026.', on: false },
    { id: 'merge', name: 'Merge contacts', does: 'Risky: it joins two contacts into one. Acme Agent asks before each use. New on Nov 14, 2026.', on: false },
];
var everyTool = __spreadArray(__spreadArray([], newTools, true), tools, true);
// The example shows an admin's view. A real app passes `canChange` from the person's role.
export default function ToolServerToolsOnOff(_a) {
    var _b = _a === void 0 ? {} : _a, _c = _b.canChange, canChange = _c === void 0 ? true : _c;
    var _d = useState(function () { return Object.fromEntries(everyTool.map(function (t) { return [t.id, t.on]; })); }), values = _d[0], setValues = _d[1];
    var _e = useState({}), busy = _e[0], setBusy = _e[1];
    var _f = useState({}), errors = _f[0], setErrors = _f[1];
    // Opens on a login that ran out, as if the person came to see why a run failed.
    var _g = useState('Needs reconnect'), status = _g[0], setStatus = _g[1];
    var _h = useState(false), gone = _h[0], setGone = _h[1];
    var _j = useState(false), reconnecting = _j[0], setReconnecting = _j[1];
    var _k = useState(false), confirming = _k[0], setConfirming = _k[1];
    var _l = useState(false), disconnecting = _l[0], setDisconnecting = _l[1];
    // The minutes below count back from when the page opened.
    var openedAt = useState(function () { return Date.now(); })[0];
    var _m = useState(2 * 24 * 60), checkedMinutesAgo = _m[0], setCheckedMinutesAgo = _m[1];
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
    // Saves as soon as it changes. Nothing shows when it works. When it fails, the switch goes back and says why.
    // 'Update a deal' stands in for a save that fails.
    function handleChange(tool, next) {
        setErrors(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[tool.id] = '', _a)));
        });
        setBusy(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[tool.id] = true, _a)));
        });
        setValues(function (current) {
            var _a;
            return (__assign(__assign({}, current), (_a = {}, _a[tool.id] = next, _a)));
        });
        later(function () {
            setBusy(function (current) {
                var _a;
                return (__assign(__assign({}, current), (_a = {}, _a[tool.id] = false, _a)));
            });
            if (tool.fails) {
                setValues(function (current) {
                    var _a;
                    return (__assign(__assign({}, current), (_a = {}, _a[tool.id] = !next, _a)));
                });
                setErrors(function (current) {
                    var _a;
                    return (__assign(__assign({}, current), (_a = {}, _a[tool.id] = failedMessage, _a)));
                });
            }
        }, 900);
    }
    // 'Reconnect' stands in for the server's own login page. A real app sends the browser there and back.
    function reconnect() {
        if (reconnecting)
            return;
        setReconnecting(true);
        later(function () {
            setReconnecting(false);
            setStatus('Connected');
            setCheckedMinutesAgo(0);
            // The new status says it works again, so no toast. 'Reconnect' is gone, so focus goes to 'Disconnect'.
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
    function renderSwitch(t) {
        return (<Switch key={t.id} id={"tool-server-tools-".concat(t.id)} label={t.name} description={t.does} checked={values[t.id]} disabled={!canChange} busy={Boolean(busy[t.id])} error={errors[t.id] || undefined} onChange={function (next) { return handleChange(t, next); }}/>);
    }
    var line = confirming
        ? "Disconnect ".concat(server.name, "? Acme Agent loses its ").concat(everyTool.length, " tools at once. You can connect it again.")
        : status === 'Needs reconnect'
            ? "Ben Carter's ".concat(server.short, " login ran out on Nov 14, 2026. Acme Agent cannot use these tools until someone reconnects with their own login.")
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
                  <Tag variant="dot" size="small" color={status === 'Needs reconnect' ? 'warning' : 'default'} label={status}/>
                  <Cluster gap="small">
                    <Paragraph size="caption" tone="secondary" measure="none">Answered</Paragraph>
                    <TimeStamp createdAt={openedAt - checkedMinutesAgo * 60 * 1000} dateFormat="relative" data={checkedMinutesAgo < 24 * 60 ? 'time' : 'date'}/>
                  </Cluster>
                </Cluster>
                <Paragraph size="body2" tone={confirming ? 'primary' : 'secondary'} measure="none">{line}</Paragraph>
              </Stack>
              {canChange && (confirming ? (<Cluster gap="small">
                    <Button ref={cancelDisconnect} size="small" type="tertiary" state={disconnecting ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel disconnecting ".concat(server.name)} onClickButton={keepServer}/>
                    <Button size="small" type="primary" color="danger" state="enabled" label="Disconnect" aria-label={"Disconnect ".concat(server.name)} loading={disconnecting} onClickButton={disconnect}/>
                  </Cluster>) : (<Cluster gap="small">
                    {status === 'Needs reconnect' && (<Button size="small" type="primary" state="enabled" label="Reconnect" aria-label={"Reconnect ".concat(server.name)} loading={reconnecting} onClickButton={reconnect}/>)}
                    <Button ref={disconnectButton} size="small" type="tertiary" state={reconnecting ? 'disabled' : 'enabled'} label="Disconnect" aria-label={"Disconnect ".concat(server.name)} onClickButton={askToDisconnect}/>
                  </Cluster>))}
            </Stack>

            <SettingsSection level={3} title="New tools" description={"".concat(server.name, " added these on Nov 14, 2026. They stay off until you turn them on.")}>
              {newTools.map(renderSwitch)}
            </SettingsSection>

            <SettingsSection level={3} title="Tools" description="Each switch saves as soon as you change it.">
              {tools.map(renderSwitch)}
            </SettingsSection>
          </Stack>)}
      </Stack>
    </Center>);
}
