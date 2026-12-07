'use client';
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
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import Form from '../../components/form';
import TextField from '../../components/textField';
import CopyField from '../../components/copyField';
import EmptyBox from '../../components/emptyBox';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
var firstKeys = [
    { id: 'k1', name: 'CI pipeline', prefix: 'acme_live_7Hd2', created: 'Oct 3, 2026', lastUsed: 'Today' },
    { id: 'k2', name: 'Reporting script', prefix: 'acme_live_Qm4x', created: 'Aug 19, 2026', lastUsed: 'Nov 20, 2026' },
];
// The key the server made. A real app gets it once, in the reply to the create request, and never again.
var madeKey = 'acme_live_4f9kQ27xLmT4vB8cRw1ZdN6yHs3P';
var prefixLength = 14;
export default function ApiKeysList() {
    // Opens on the new key, as if the person just chose Create. The list already holds it, without the key.
    var _a = useState(function () { return __spreadArray([
        { id: 'k3', name: 'Deploy bot', prefix: madeKey.slice(0, prefixLength), created: 'Today', lastUsed: 'Never used' }
    ], firstKeys, true); }), keys = _a[0], setKeys = _a[1];
    var _b = useState(true), open = _b[0], setOpen = _b[1];
    var _c = useState(madeKey), shownKey = _c[0], setShownKey = _c[1];
    var _d = useState(''), name = _d[0], setName = _d[1];
    var _e = useState(''), nameError = _e[0], setNameError = _e[1];
    var _f = useState(false), creating = _f[0], setCreating = _f[1];
    var _g = useState(null), confirming = _g[0], setConfirming = _g[1];
    var _h = useState(null), revoking = _h[0], setRevoking = _h[1];
    var timers = useRef([]);
    // Gives each new key its own id, so no two rows share a key.
    var keyCount = useRef(0);
    var toastIds = useRef([]);
    var createButton = useRef(null);
    var cancelRevoke = useRef(null);
    // Each row's Revoke button by key id, so focus can move to one when the button that had it is gone.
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
    function handleOpen() {
        setName('');
        setNameError('');
        setShownKey(null);
        setOpen(true);
    }
    // Escape, a click outside and Cancel close the first step, except while the request runs.
    // Once the key shows, only 'Done' closes it, so a stray click cannot throw the key away.
    function handleClose() {
        if (creating || shownKey)
            return;
        setOpen(false);
    }
    // 'Done' drops the key from the page. It is not kept anywhere else.
    function handleDone() {
        setOpen(false);
        setShownKey(null);
    }
    function handleCreate() {
        if (creating)
            return;
        if (!name.trim()) {
            setNameError('Enter a name for the key.');
            return;
        }
        setNameError('');
        setCreating(true);
        later(function () {
            setCreating(false);
            keyCount.current += 1;
            var id = "new-".concat(keyCount.current);
            setKeys(function (list) { return __spreadArray([{ id: id, name: name.trim(), prefix: madeKey.slice(0, prefixLength), created: 'Today', lastUsed: 'Never used' }], list, true); });
            setShownKey(madeKey);
        }, 1200);
    }
    // The confirm opens in the row, with focus on 'Cancel'.
    function askToRevoke(key) {
        setConfirming(key.id);
        focusNext.current = function () { var _a; return (_a = cancelRevoke.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    // 'Cancel' goes away with the confirm, so focus goes back to the row's Revoke button.
    function keepKey(key) {
        setConfirming(null);
        focusNext.current = function () { var _a; return (_a = revokeButtons.current[key.id]) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    function handleRevoke(key) {
        var _a;
        if (revoking)
            return;
        var at = keys.findIndex(function (k) { return k.id === key.id; });
        var neighbor = (_a = keys[at + 1]) !== null && _a !== void 0 ? _a : keys[at - 1];
        setRevoking(key.id);
        later(function () {
            setRevoking(null);
            setConfirming(null);
            setKeys(function (list) { return list.filter(function (k) { return k.id !== key.id; }); });
            // The row is gone: focus goes to the next row's Revoke, or the one before it when it was the last.
            // With no key left, it goes to 'Create Key'.
            focusNext.current = function () { var _a; return (_a = (neighbor ? revokeButtons.current[neighbor.id] : createButton.current)) === null || _a === void 0 ? void 0 : _a.focus(); };
            toastIds.current.push(toast({ type: 'success', message: "".concat(key.name, " key revoked.") }));
        }, 1200);
    }
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <Cluster justify="between">
            <Heading level={1} size="h5">API keys</Heading>
            <Button ref={createButton} size="small" type="primary" state="enabled" label="Create Key" decoIcon="Plus" onClickButton={handleOpen}/>
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">Keys let a script or a service use Acme as you. The list shows the start of each key, never the whole key.</Paragraph>
        </Stack>

        {keys.length > 0 ? (<TableContainer stackOnPhone>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell width="150px">Key</TableHeaderCell>
                <TableHeaderCell width="100px">Created</TableHeaderCell>
                <TableHeaderCell width="100px">Last used</TableHeaderCell>
                <TableHeaderCell width="200px">Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {keys.map(function (k) { return (<TableRow key={k.id}>
                <TableCell>{k.name}</TableCell>
                <TableCell width="150px" label="Key">
                  <Paragraph mono size="body2" measure="none">{k.prefix}…</Paragraph>
                </TableCell>
                <TableCell width="100px" label="Created">{k.created}</TableCell>
                <TableCell width="100px" label="Last used">{k.lastUsed}</TableCell>
                {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                <TableCell width="200px">
                  {confirming === k.id ? (<Stack gap="small">
                      <Paragraph size="body2" measure="none">Revoke {k.name}?</Paragraph>
                      <Cluster gap="small">
                        <Button ref={cancelRevoke} size="small" type="tertiary" state={revoking === k.id ? 'disabled' : 'enabled'} label="Cancel" aria-label={"Cancel revoking ".concat(k.name)} onClickButton={function () { return keepKey(k); }}/>
                        <Button size="small" type="primary" color="danger" state="enabled" label="Revoke" aria-label={"Revoke ".concat(k.name)} loading={revoking === k.id} onClickButton={function () { return handleRevoke(k); }}/>
                      </Cluster>
                    </Stack>) : (<Button ref={function (el) { revokeButtons.current[k.id] = el; }} size="small" type="tertiary" state={revoking ? 'disabled' : 'enabled'} label="Revoke" aria-label={"Revoke ".concat(k.name)} onClickButton={function () { return askToRevoke(k); }}/>)}
                </TableCell>
              </TableRow>); })}
          </TableContainer>) : (<EmptyBox size="small" icon="KeyRound" text="No API keys" secondText="Keys you create appear here."/>)}
      </Stack>

      <Modal isOpen={open} size="medium" initialFocus="body" title={shownKey ? 'Key Created' : 'Create Key'} onClose={handleClose} actions={shownKey ? (<Button size="small" type="primary" state="enabled" label="Done" onClickButton={handleDone}/>) : (<>
              <Button size="small" type="tertiary" state={creating ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose}/>
              <Button size="small" type="primary" state="enabled" label="Create" loading={creating} onClickButton={handleCreate}/>
            </>)}>
        {shownKey ? (<Stack gap="medium">
            <Paragraph measure="none">Use this key where the service asks for one. Anyone who has it can use Acme as you.</Paragraph>
            {/* `reveal="once"` adds the line that says the key will not show again. */}
            <CopyField id="api-keys-key" label="API key" value={shownKey} mono reveal="once"/>
          </Stack>) : (<Form aria-label="Create key" onSubmit={handleCreate}>
            <TextField id="api-keys-name" label="Name" value={name} disabled={creating} error={Boolean(nameError)} errorText={nameError} helperText="Say what will use it, such as CI pipeline." onChange={function (e) { setName(e.target.value); setNameError(''); }}/>
          </Form>)}
      </Modal>
    </Center>);
}
