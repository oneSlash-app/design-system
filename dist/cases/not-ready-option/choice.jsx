'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import SettingsSection from '../../components/settingsSection';
import FormField from '../../components/formField';
import RadioGroup from '../../components/radioGroup';
import { Center, Stack } from '../../components/layout';
// Three choices work today and one does not. The one that is not ready is `disabled`, with the badge 'Coming Soon'
// and one line on what it will do. It has no date, because none is certain.
var choices = [
    { value: 'forever', label: 'Forever', secondLabel: 'Conversations stay until someone deletes them.' },
    { value: '1y', label: '1 year', secondLabel: 'A conversation is deleted 1 year after its task closes.' },
    { value: '90d', label: '90 days', secondLabel: 'A conversation is deleted 90 days after its task closes.' },
    { value: 'on-close', label: 'Until the task closes', secondLabel: 'Will delete a conversation when its task closes.', badge: 'Coming Soon', disabled: true },
];
export default function NotReadyOptionChoice() {
    var _a = useState('forever'), kept = _a[0], setKept = _a[1];
    var _b = useState(false), saving = _b[0], setSaving = _b[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // The choice stands alone, so it saves as soon as it is made. Nothing shows when it works.
    // A choice that is not ready is never sent. A real app's server refuses it too.
    function choose(next) {
        var _a;
        if (saving || next === kept || ((_a = choices.find(function (c) { return c.value === next; })) === null || _a === void 0 ? void 0 : _a.disabled))
            return;
        setKept(next);
        setSaving(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () { return setSaving(false); }, 900);
    }
    return (<Center width="page">
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Data</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">How long Acme keeps the conversations of this workspace.</Paragraph>
        </Stack>
        <SettingsSection title="Conversations" description="Your choice saves as soon as you make it.">
          <FormField id="not-ready-option-choice-keep" label="Keep conversations">
            {function (f) { return (<RadioGroup id={f.id} aria-describedby={f['aria-describedby']} aria-label="Keep conversations" variant="card" options={choices} selectedValue={kept} disabled={saving} onChange={choose}/>); }}
          </FormField>
        </SettingsSection>
      </Stack>
    </Center>);
}
