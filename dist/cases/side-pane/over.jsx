'use client';
import { useEffect, useRef, useState } from 'react';
import Drawer from '../../components/drawer';
import PageShell from '../../components/pageShell';
import TitleBar from '../../components/titleBar';
import RadioGroup from '../../components/radioGroup';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import { Cluster, Stack } from '../../components/layout';
var people = [
    { label: 'Dana Lee', value: 'dana' },
    { label: 'Ben Carter', value: 'ben' },
    { label: 'Omar Reyes', value: 'omar' },
];
export default function SidePaneOver() {
    var _a = useState(false), open = _a[0], setOpen = _a[1];
    // The person on the task, and the one picked in the sheet before Assign.
    var _b = useState(''), assigned = _b[0], setAssigned = _b[1];
    var _c = useState('dana'), picked = _c[0], setPicked = _c[1];
    var _d = useState(false), saving = _d[0], setSaving = _d[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // Escape, the scrim, Close and Cancel all close it, except while the request runs.
    function close() {
        if (saving)
            return;
        setOpen(false);
    }
    function assign() {
        if (saving)
            return;
        setSaving(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            var _a, _b;
            setSaving(false);
            setAssigned((_b = (_a = people.find(function (p) { return p.value === picked; })) === null || _a === void 0 ? void 0 : _a.label) !== null && _b !== void 0 ? _b : '');
            setOpen(false);
        }, 1200);
    }
    return (<PageShell>
      <Stack gap="large">
        <TitleBar title="Launch plan" actions={<Button size="medium" type="secondary" state="enabled" label="Assign" decoIcon="UserPlus" onClickButton={function () { return setOpen(true); }}/>}/>
        {/* The result shows here, where the person is looking, so there is no toast. */}
        <Paragraph tone="secondary" measure="none">{assigned ? "Assigned to ".concat(assigned, ".") : 'Nobody is assigned yet.'}</Paragraph>
      </Stack>
      <Drawer isOpen={open} onClose={close} side="end" size="small" title="Assign Task" initialFocus="body">
        <Stack gap="large">
          <RadioGroup aria-label="Person" options={people} selectedValue={picked} disabled={saving} onChange={setPicked}/>
          <Cluster justify="end">
            <Button size="small" type="tertiary" state={saving ? 'disabled' : 'enabled'} label="Cancel" onClickButton={close}/>
            <Button size="small" type="primary" state="enabled" label="Assign" loading={saving} onClickButton={assign}/>
          </Cluster>
        </Stack>
      </Drawer>
    </PageShell>);
}
