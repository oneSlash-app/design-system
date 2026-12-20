'use client';
import { useEffect, useRef, useState } from 'react';
import { UserPlus } from 'lucide-react';
import Drawer from '../../components/drawer';
import PageShell from '../../components/pageShell';
import TitleBar from '../../components/titleBar';
import RadioGroup from '../../components/radioGroup';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import { Cluster, Stack } from '../../components/layout';
const people = [
    { label: 'Dana Lee', value: 'dana' },
    { label: 'Ben Carter', value: 'ben' },
    { label: 'Omar Reyes', value: 'omar' },
];
export default function SidePaneOver() {
    const [open, setOpen] = useState(false);
    // The person on the task, and the one picked in the sheet before Assign.
    const [assigned, setAssigned] = useState('');
    const [picked, setPicked] = useState('dana');
    const [saving, setSaving] = useState(false);
    const timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(() => () => clearTimeout(timer.current), []);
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
        timer.current = setTimeout(() => {
            setSaving(false);
            setAssigned(people.find((p) => p.value === picked)?.label ?? '');
            setOpen(false);
        }, 1200);
    }
    return (<PageShell>
      <Stack gap="large">
        <TitleBar title="Launch plan" actions={<Button size="medium" type="secondary" state="enabled" label="Assign" decoIcon={UserPlus} onClickButton={() => setOpen(true)}/>}/>
        {/* The result shows here, where the person is looking, so there is no toast. */}
        <Paragraph tone="secondary" measure="none">{assigned ? `Assigned to ${assigned}.` : 'Nobody is assigned yet.'}</Paragraph>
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
