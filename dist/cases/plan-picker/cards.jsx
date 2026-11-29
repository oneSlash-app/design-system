'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Modal from '../../components/modal';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Tag from '../../components/tag';
import { formatMoney } from '../../components/formatNumber';
import Button from '../../components/button';
import SettingsSection from '../../components/settingsSection';
import { Center, Cluster, Grid, Stack } from '../../components/layout';
// Made-up plans. A real app reads them from the server, with the limits as numbers.
var plans = [
    { id: 'free', name: 'Free', price: "".concat(formatMoney(0), " per month"), includes: ['3 members', '50 AI agent responses a month', '1 GB of storage'] },
    { id: 'pro', name: 'Pro', price: "".concat(formatMoney(8), " per member per month"), includes: ['Unlimited members', '1,000 AI agent responses a month', '50 GB of storage', 'Export to PDF'] },
    { id: 'business', name: 'Business', price: "".concat(formatMoney(16), " per member per month"), includes: ['Unlimited members', '10,000 AI agent responses a month', '500 GB of storage', 'Export to PDF', 'Priority support'] },
];
var rank = { free: 0, pro: 1, business: 2 };
// What the change costs. An upgrade charges now; a downgrade waits for the end of the period. A real app reads the amounts from the server.
function describe(from, to) {
    var name = plans.find(function (p) { return p.id === to; }).name;
    if (rank[to] > rank[from]) {
        // Three members, 15 of 30 days left in November: half of the first month today.
        var today = to === 'pro' ? 12 : from === 'free' ? 24 : 12;
        var monthly = to === 'pro' ? 24 : 48;
        var body = "You pay ".concat(formatMoney(today), " today for the 15 days left in November, then ").concat(formatMoney(monthly), " each month.");
        return { title: "Upgrade to ".concat(name), body: body, detail: false };
    }
    // A downgrade changes nothing today. It says when it starts and what stops.
    return { title: "Downgrade to ".concat(name), body: "".concat(plans.find(function (p) { return p.id === from; }).name, " stays on until Dec 1. Acme is not charged again."), detail: true };
}
export default function PlanPickerCards() {
    var _a, _b;
    var _c = useState('free'), current = _c[0], setCurrent = _c[1];
    var _d = useState(null), scheduled = _d[0], setScheduled = _d[1];
    var _e = useState(null), target = _e[0], setTarget = _e[1];
    var _f = useState(false), busy = _f[0], setBusy = _f[1];
    var timer = useRef();
    var toastIds = useRef([]);
    // On unmount it stops the request and closes every toast it opened.
    useEffect(function () { return function () {
        clearTimeout(timer.current);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    // Escape, a click outside and Cancel all close it, except while the request runs.
    function handleClose() {
        if (busy)
            return;
        setTarget(null);
    }
    function handleConfirm() {
        if (busy || !target)
            return;
        var to = target;
        setBusy(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setBusy(false);
            setTarget(null);
            if (rank[to] > rank[current]) {
                setCurrent(to);
                setScheduled(null);
                toastIds.current.push(toast({ type: 'success', message: "Acme upgraded to ".concat(plans.find(function (p) { return p.id === to; }).name, ".") }));
            }
            else {
                // A downgrade changes nothing today, so the page says when it starts.
                setScheduled(to);
            }
        }, 1200);
    }
    var copy = target ? describe(current, target) : null;
    var currentName = plans.find(function (p) { return p.id === current; }).name;
    return (<Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <SettingsSection title="Plan" description={scheduled ? "Acme is on ".concat(currentName, " until Dec 1, then ").concat(plans.find(function (p) { return p.id === scheduled; }).name, ".") : "Acme is on ".concat(currentName, ".")}>
        {/* Two or three plans side by side from md up, stacked on a phone. A card is not itself clickable. */}
        <Grid columns={3}>
          {plans.map(function (p) { return (<Surface key={p.id} padding="small">
              <Stack gap="medium">
                <Stack gap="small">
                  <Heading level={3} size="h6">{p.name}</Heading>
                  <Paragraph tone="secondary" size="body2" measure="none">{p.price}</Paragraph>
                </Stack>
                <List items={p.includes} size="body2" marker="dot"/>
                {p.id === current ? (<Cluster><Tag variant="contained" size="small" label="Current Plan"/></Cluster>) : p.id === scheduled ? (<Cluster><Tag variant="contained" size="small" label="Starts Dec 1"/></Cluster>) : rank[p.id] > rank[current] ? (<Cluster><Button size="small" type="primary" state="enabled" label={"Upgrade to ".concat(p.name)} onClickButton={function () { return setTarget(p.id); }}/></Cluster>) : (<Cluster><Button size="small" type="tertiary" state="enabled" label={"Downgrade to ".concat(p.name)} onClickButton={function () { return setTarget(p.id); }}/></Cluster>)}
              </Stack>
            </Surface>); })}
        </Grid>
      </SettingsSection>
      <Modal isOpen={target !== null} size="small" title={(_a = copy === null || copy === void 0 ? void 0 : copy.title) !== null && _a !== void 0 ? _a : ''} onClose={handleClose} actions={<>
            <Button size="small" type="tertiary" state={busy ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose}/>
            <Button size="small" type="primary" state="enabled" label={(_b = copy === null || copy === void 0 ? void 0 : copy.title) !== null && _b !== void 0 ? _b : ''} loading={busy} onClickButton={handleConfirm}/>
          </>}>
        <Paragraph measure="none">{copy === null || copy === void 0 ? void 0 : copy.body}</Paragraph>
        {(copy === null || copy === void 0 ? void 0 : copy.detail) && (<>
            <Paragraph tone="secondary" size="body2" measure="none">On Dec 1 Acme loses:</Paragraph>
            <List size="body2" marker="dot" items={['More than 3 members.', 'More than 50 AI agent responses a month. Pro gives 1,000.', 'More than 1 GB of storage. Pro gives 50 GB.', 'Export to PDF.']}/>
          </>)}
      </Modal>
    </Center>);
}
