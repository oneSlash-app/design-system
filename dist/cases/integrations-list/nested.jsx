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
import { Fragment, useEffect, useRef, useState } from 'react';
import { Slack } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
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
var firstProviders = [
    {
        id: 'github',
        name: 'GitHub',
        does: 'Link pull requests to tasks and close tasks when they merge.',
        stops: 'Pull requests from it stop linking to tasks.',
        brand: 'github',
        accounts: [
            { id: 'acme', name: 'acme', detail: 'Connected Oct 3 · 14 repositories' },
            { id: 'acme-labs', name: 'acme-labs', detail: 'Access ran out. Reconnect to keep it working.', attention: true },
        ],
    },
    {
        id: 'slack',
        name: 'Slack',
        does: 'Post the weekly digest and link previews in your channels.',
        stops: 'The digest and link previews stop in its channels.',
        accounts: [],
    },
];
export default function IntegrationsListNested() {
    var _a = useState(firstProviders), providers = _a[0], setProviders = _a[1];
    // Which Button is working: it shows `loading`, and every other Button waits.
    var _b = useState(null), working = _b[0], setWorking = _b[1];
    // The account whose row asks to confirm 'Disconnect'.
    var _c = useState(null), confirming = _c[0], setConfirming = _c[1];
    var timers = useRef([]);
    var toastIds = useRef([]);
    // Each Button that focus can move to, by name, such as 'disconnect-acme'.
    var buttons = useRef({});
    // Where focus goes after the next render, once the Button it goes to is on screen.
    var focusNext = useRef(null);
    // On unmount it stops every request and closes every toast it opened.
    useEffect(function () { return function () {
        timers.current.forEach(clearTimeout);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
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
    function update(providerId, change) {
        setProviders(function (list) { return list.map(function (p) { return (p.id === providerId ? __assign(__assign({}, p), { accounts: change(p.accounts) }) : p); }); });
    }
    // 'Connect' and 'Add Account' both start a sign-in, and the account that comes back joins its provider.
    function handleAdd(p) {
        if (working)
            return;
        setWorking("add-".concat(p.id));
        later(function () {
            setWorking(null);
            var next = p.id === 'github'
                ? { id: 'acme-design', name: 'acme-design', detail: 'Connected today · 3 repositories' }
                : { id: 'acme-slack', name: 'Acme', detail: 'Connected today · 6 channels' };
            update(p.id, function (accounts) { return __spreadArray(__spreadArray([], accounts, true), [next], false); });
        }, 1200);
    }
    function handleReconnect(p, a) {
        if (working)
            return;
        setWorking("reconnect-".concat(a.id));
        later(function () {
            setWorking(null);
            update(p.id, function (accounts) { return accounts.map(function (x) { return (x.id === a.id ? __assign(__assign({}, x), { detail: 'Connected today · 5 repositories', attention: false }) : x); }); });
        }, 1200);
    }
    // The confirm opens in the account's row, with focus on 'Cancel'.
    function askToDisconnect(a) {
        if (working)
            return;
        setConfirming(a.id);
        focusNext.current = "cancel-".concat(a.id);
    }
    // 'Cancel' goes away with the confirm, so focus goes back to the row's 'Disconnect'.
    function handleCancel(a) {
        if (working)
            return;
        setConfirming(null);
        focusNext.current = "disconnect-".concat(a.id);
    }
    // The account's row goes away, so focus goes to its provider's Button and a toast names the account.
    function handleDisconnect(p, a) {
        if (working)
            return;
        setWorking("remove-".concat(a.id));
        later(function () {
            setWorking(null);
            setConfirming(null);
            update(p.id, function (accounts) { return accounts.filter(function (x) { return x.id !== a.id; }); });
            focusNext.current = "add-".concat(p.id);
            toastIds.current.push(toast({ type: 'success', message: "".concat(a.name, " disconnected.") }));
        }, 1200);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Integrations</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">A tool can hold several accounts. Each one connects and disconnects on its own.</Paragraph>
        </Stack>
        <TableContainer stackOnPhone>
          {providers.map(function (p) { return (<Fragment key={p.id}>
              <TableRow>
                <TableCell width="56px" lead>
                  {p.brand ? <BrandIcon name={p.brand} size={24}/> : <Icon icon={Slack} size="medium" color="secondary"/>}
                </TableCell>
                <TableCell>
                  <Stack gap="small">
                    <Heading level={2} size="subtitle1">{p.name}</Heading>
                    <Paragraph tone="secondary" size="body2" measure="none">{p.does}</Paragraph>
                  </Stack>
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="240px">
                  <Cluster justify="end">
                    <Button ref={keep("add-".concat(p.id))} size="small" type="secondary" state={working && working !== "add-".concat(p.id) ? 'disabled' : 'enabled'} label={p.accounts.length === 0 ? 'Connect' : 'Add Account'} aria-label={p.accounts.length === 0 ? "Connect ".concat(p.name) : "Add Account to ".concat(p.name)} loading={working === "add-".concat(p.id)} onClickButton={function () { return handleAdd(p); }}/>
                  </Cluster>
                </TableCell>
              </TableRow>
              {/* The accounts sit under their provider, indented by an empty first cell. */}
              {p.accounts.map(function (a) {
                var asking = confirming === a.id;
                var removing = working === "remove-".concat(a.id);
                return (<TableRow key={a.id}>
                  <TableCell width="56px" lead>{''}</TableCell>
                  <TableCell>
                    <Stack gap="small">
                      <Cluster gap="small">
                        <Heading level={3} size="subtitle1">{a.name}</Heading>
                        {a.attention && <Tag variant="dot" size="small" color="warning" label="Needs reconnect"/>}
                      </Cluster>
                      <Paragraph tone={asking ? 'primary' : 'secondary'} size="body2" measure="none">
                        {asking ? "Disconnect ".concat(a.name, "? ").concat(p.stops, " You can connect it again any time.") : a.detail}
                      </Paragraph>
                    </Stack>
                  </TableCell>
                  <TableCell width="240px">
                    {asking ? (<Cluster gap="small" justify="end">
                      <Button ref={keep("cancel-".concat(a.id))} size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel disconnecting ".concat(a.name)} onClickButton={function () { return handleCancel(a); }}/>
                      <Button size="small" type="primary" color="danger" state="enabled" label="Disconnect" aria-label={"Disconnect ".concat(a.name)} loading={removing} onClickButton={function () { return handleDisconnect(p, a); }}/>
                    </Cluster>) : (<Cluster gap="small" justify="end">
                      {a.attention && (<Button size="small" type="primary" state={working && working !== "reconnect-".concat(a.id) ? 'disabled' : 'enabled'} label="Reconnect" aria-label={"Reconnect ".concat(a.name)} loading={working === "reconnect-".concat(a.id)} onClickButton={function () { return handleReconnect(p, a); }}/>)}
                      <Button ref={keep("disconnect-".concat(a.id))} size="small" type="tertiary" state={working ? 'disabled' : 'enabled'} label="Disconnect" aria-label={"Disconnect ".concat(a.name)} onClickButton={function () { return askToDisconnect(a); }}/>
                    </Cluster>)}
                  </TableCell>
                </TableRow>);
            })}
            </Fragment>); })}
        </TableContainer>
      </Stack>
    </Center>);
}
