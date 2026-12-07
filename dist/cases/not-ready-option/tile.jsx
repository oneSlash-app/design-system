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
// Three providers work today and one does not, so fewer are not ready than are.
var providers = [
    { id: 'slack', name: 'Slack', does: 'Post the weekly digest and link previews in your channels.', stops: 'The weekly digest and link previews stop.', account: 'Acme workspace' },
    { id: 'github', name: 'GitHub', does: 'Link pull requests to tasks and close tasks when they merge.', stops: 'Pull requests stop linking to tasks.', account: 'acme', brand: 'github' },
    { id: 'google', name: 'Google Calendar', does: 'Show your calendar events beside your tasks.', stops: 'Calendar events stop showing beside tasks.', account: 'dana@acme.example', brand: 'google' },
    { id: 'figma', name: 'Figma', does: 'Will show a preview when someone pastes a Figma link.', stops: '', account: '', notReady: true },
];
function renderLogo(p) {
    if (p.brand)
        return <BrandIcon name={p.brand} size={24}/>;
    return <Icon icon={p.id === 'slack' ? Slack : Figma} size="medium" color="secondary"/>;
}
export default function NotReadyOptionTile() {
    var _a = useState({ github: true }), connected = _a[0], setConnected = _a[1];
    var _b = useState(null), working = _b[0], setWorking = _b[1];
    // The provider whose row asks to confirm 'Disconnect'.
    var _c = useState(null), confirming = _c[0], setConfirming = _c[1];
    var timers = useRef([]);
    // Each row's Buttons by name, such as 'disconnect-slack', so focus can move when a Button goes away.
    var buttons = useRef({});
    // Where focus goes after the next render, once the Button it goes to is on screen.
    var focusNext = useRef(null);
    // Stops every request if the example goes away before they end.
    useEffect(function () { return function () { return timers.current.forEach(clearTimeout); }; }, []);
    useEffect(function () {
        var _a;
        var key = focusNext.current;
        focusNext.current = null;
        if (key)
            (_a = buttons.current[key]) === null || _a === void 0 ? void 0 : _a.focus();
    });
    function keep(key) {
        return function (el) {
            buttons.current[key] = el;
        };
    }
    // Stands in for the sign-in a provider asks for, and the request that follows.
    function later(callback, ms) {
        timers.current.push(setTimeout(callback, ms));
    }
    // The rows that work follow the case 'Integrations'. 'Connect' goes away, so focus goes to the row's 'Disconnect'.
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
            focusNext.current = "disconnect-".concat(p.id);
        }, 1200);
    }
    // The confirm opens in the provider's row, with focus on 'Cancel'.
    function askToDisconnect(p) {
        if (working)
            return;
        setConfirming(p.id);
        focusNext.current = "cancel-".concat(p.id);
    }
    // 'Cancel' goes away with the confirm, so focus goes back to the row's 'Disconnect'.
    function handleCancel(p) {
        if (working)
            return;
        setConfirming(null);
        focusNext.current = "disconnect-".concat(p.id);
    }
    // The row stays and now shows 'Connect', so focus goes there.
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
            focusNext.current = "connect-".concat(p.id);
        }, 1200);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Integrations</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Connect the tools your team already uses.</Paragraph>
        </Stack>
        <TableContainer stackOnPhone>
          {providers.map(function (p) {
            var isConnected = Boolean(connected[p.id]);
            var busy = working === p.id;
            var asking = confirming === p.id;
            var line = asking ? "Disconnect ".concat(p.name, "? ").concat(p.stops, " You can connect it again any time.") : p.does;
            return (<TableRow key={p.id}>
                <TableCell width="56px" lead>{renderLogo(p)}</TableCell>
                <TableCell>
                  <Stack gap="small">
                    <Cluster gap="small">
                      <Heading level={2} size="subtitle1">{p.name}</Heading>
                      {/* The same words everywhere, beside the name. The row has no Button, not even a disabled one. */}
                      {p.notReady && <Tag variant="contained" size="small" color="info" label="Coming Soon"/>}
                    </Cluster>
                    <Paragraph tone={asking ? 'primary' : 'secondary'} size="body2" measure="none">{line}</Paragraph>
                  </Stack>
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="280px">
                  {p.notReady ? null : isConnected && asking ? (<Cluster gap="small" justify="end">
                      <Button ref={keep("cancel-".concat(p.id))} size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel disconnecting ".concat(p.name)} onClickButton={function () { return handleCancel(p); }}/>
                      <Button size="small" type="primary" color="danger" state="enabled" label="Disconnect" aria-label={"Disconnect ".concat(p.name)} loading={busy} onClickButton={function () { return handleDisconnect(p); }}/>
                    </Cluster>) : isConnected ? (<Cluster gap="small" justify="end">
                      <Paragraph size="body2" measure="none">{p.account}</Paragraph>
                      <Button ref={keep("disconnect-".concat(p.id))} size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Disconnect" aria-label={"Disconnect ".concat(p.name)} onClickButton={function () { return askToDisconnect(p); }}/>
                    </Cluster>) : (<Cluster gap="small" justify="end">
                      <Button ref={keep("connect-".concat(p.id))} size="small" type="secondary" state={working && !busy ? 'disabled' : 'enabled'} label="Connect" aria-label={"Connect ".concat(p.name)} loading={busy} onClickButton={function () { return handleConnect(p); }}/>
                    </Cluster>)}
                </TableCell>
              </TableRow>);
        })}
        </TableContainer>
      </Stack>
    </Center>);
}
