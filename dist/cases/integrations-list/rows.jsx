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
import { Figma, Slack } from 'lucide-react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import BrandIcon from '../../components/brandIcon';
import Icon from '../../components/icon';
import Tag from '../../components/tag';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
var providers = [
    { id: 'slack', name: 'Slack', does: 'Post the weekly digest and link previews in your channels.', stops: 'The weekly digest and link previews stop.', account: 'Acme workspace' },
    { id: 'github', name: 'GitHub', does: 'Link pull requests to tasks and close tasks when they merge.', stops: 'Pull requests stop linking to tasks.', account: 'acme', brand: 'github' },
    { id: 'google', name: 'Google Calendar', does: 'Show your calendar events beside your tasks.', stops: 'Calendar events stop showing beside tasks.', account: 'dana@acme.example', brand: 'google' },
    { id: 'figma', name: 'Figma', does: 'Show a preview when someone pastes a Figma link.', stops: 'Figma links stop showing a preview.', account: 'Acme team' },
];
function renderLogo(p) {
    if (p.brand)
        return <BrandIcon name={p.brand} size={24}/>;
    return <Icon icon={p.id === 'slack' ? Slack : Figma} size="medium" color="secondary"/>;
}
export default function IntegrationsListRows() {
    // Opens with GitHub needing attention, as if its access ran out.
    var _a = useState({ github: true, google: true }), connected = _a[0], setConnected = _a[1];
    var _b = useState({ github: true }), needsAttention = _b[0], setNeedsAttention = _b[1];
    var _c = useState(null), working = _c[0], setWorking = _c[1];
    var _d = useState(null), confirming = _d[0], setConfirming = _d[1];
    var timers = useRef([]);
    // Stops every request if the example goes away before they end.
    useEffect(function () { return function () { return timers.current.forEach(clearTimeout); }; }, []);
    // Stands in for the sign-in a provider asks for, and the request that follows.
    function later(callback, ms) {
        timers.current.push(setTimeout(callback, ms));
    }
    function handleConnect(p) {
        if (working)
            return;
        setWorking(p.id);
        later(function () {
            setWorking(null);
            setConnected(function (current) {
                var _a;
                return (__assign(__assign({}, current), (_a = {}, _a[p.id] = true, _a)));
            });
            setNeedsAttention(function (current) {
                var _a;
                return (__assign(__assign({}, current), (_a = {}, _a[p.id] = false, _a)));
            });
        }, 1200);
    }
    // Escape, a click outside and Cancel all close it, except while the request runs.
    function handleClose() {
        if (working)
            return;
        setConfirming(null);
    }
    function handleDisconnect(p) {
        if (working)
            return;
        setWorking(p.id);
        later(function () {
            setWorking(null);
            setConfirming(null);
            setConnected(function (current) {
                var _a;
                return (__assign(__assign({}, current), (_a = {}, _a[p.id] = false, _a)));
            });
            setNeedsAttention(function (current) {
                var _a;
                return (__assign(__assign({}, current), (_a = {}, _a[p.id] = false, _a)));
            });
        }, 1200);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Integrations</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Connect the tools your team already uses.</Paragraph>
        </Stack>
        <TableContainer>
          {providers.map(function (p) {
            var isConnected = Boolean(connected[p.id]);
            var attention = isConnected && Boolean(needsAttention[p.id]);
            var busy = working === p.id;
            return (<TableRow key={p.id}>
                <TableCell width="56px">{renderLogo(p)}</TableCell>
                <TableCell>
                  <Stack gap="small">
                    <Cluster gap="small">
                      <Heading level={2} size="subtitle1">{p.name}</Heading>
                      {attention && <Tag variant="contained" size="small" color="warning" label="Needs attention"/>}
                    </Cluster>
                    <Paragraph tone="secondary" size="body2" measure="none">
                      {attention ? 'Access ran out. Reconnect to keep it working.' : p.does}
                    </Paragraph>
                  </Stack>
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="340px">
                  {isConnected ? (<Cluster gap="small" justify="end">
                      <Paragraph size="body2" measure="none">{p.account}</Paragraph>
                      {attention && <Button size="small" type="primary" state={working && !busy ? 'disabled' : 'enabled'} label="Reconnect" aria-label={"Reconnect ".concat(p.name)} loading={busy} onClickButton={function () { return handleConnect(p); }}/>}
                      <Button size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Disconnect" aria-label={"Disconnect ".concat(p.name)} onClickButton={function () { return setConfirming(p); }}/>
                    </Cluster>) : (<Cluster gap="small" justify="end">
                      <Button size="small" type="secondary" state={working && !busy ? 'disabled' : 'enabled'} label="Connect" aria-label={"Connect ".concat(p.name)} loading={busy} onClickButton={function () { return handleConnect(p); }}/>
                    </Cluster>)}
                </TableCell>
              </TableRow>);
        })}
        </TableContainer>
      </Stack>
      <Modal isOpen={confirming !== null} size="small" title={confirming ? "Disconnect ".concat(confirming.name) : 'Disconnect'} onClose={handleClose} actions={<>
            <Button size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose}/>
            <Button size="small" type="primary" color="danger" state="enabled" label="Disconnect" loading={Boolean(working)} onClickButton={function () { return confirming && handleDisconnect(confirming); }}/>
          </>}>
        {confirming && (<Paragraph measure="none">{confirming.stops} You can connect {confirming.name} again any time.</Paragraph>)}
      </Modal>
    </Center>);
}
