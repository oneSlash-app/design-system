'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Alert from '../../components/alert';
import Paragraph from '../../components/paragraph';
import FormField from '../../components/formField';
import RadioGroup from '../../components/radioGroup';
import SettingsSection from '../../components/settingsSection';
import { Center, Stack } from '../../components/layout';
// Three levels, each named for what the agent does at it, with an example. No level lets it do a risky action alone.
var levels = [
    { value: 'suggest', label: 'Only suggest changes', secondLabel: 'It drafts a fix and proposes it in the thread. It changes nothing itself.' },
    { value: 'ask-every', label: 'Ask before every change', secondLabel: 'It asks before every change, even to its own drafts.' },
    { value: 'ask-risky', label: 'Ask before risky changes', secondLabel: 'It drafts and checks alone. Every change to shared work, such as a page edit, a pull request or a deploy, waits for a yes.' },
];
// A real app reads `canChange` from the person's role. Only an admin can change how the agent works.
// The example shows an admin's view. A real app passes `canChange` from the person's role.
export default function AgentPermissionsLevels(_a) {
    var _b = _a === void 0 ? {} : _a, _c = _b.canChange, canChange = _c === void 0 ? true : _c;
    var _d = useState('ask-every'), level = _d[0], setLevel = _d[1];
    var _e = useState(false), saving = _e[0], setSaving = _e[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // The choice stands alone, so it saves as soon as it is made. Nothing shows when it works.
    // While the request runs the group is disabled. A real app puts the old level back if the save fails,
    // and says why in the FormField's error line: 'Could not save. Try again.'
    function choose(next) {
        if (saving || next === level)
            return;
        setLevel(next);
        setSaving(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () { return setSaving(false); }, 900);
    }
    return (<Center width="page">
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Agent</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">How Acme Agent works for everyone in this workspace.</Paragraph>
        </Stack>
        {/* One line at the top says why nothing can be changed, and who can. */}
        {!canChange && <Alert type="info" variant="inline" message="Only admins can change these settings. Your admin is Dana Lee." autoDismiss={false}/>}
        <SettingsSection title="What Acme Agent does alone" description="Your choice saves as soon as you make it.">
          <FormField id="agent-permissions-levels-level" label="Level" help="Risky changes are any change to shared work, such as a page edit or a pull request, and messages to people outside Acme, deploys and deletes. They wait for a yes at every level.">
            {function (f) { return (<RadioGroup id={f.id} aria-describedby={f['aria-describedby']} aria-label="Level" options={levels} selectedValue={level} disabled={!canChange || saving} onChange={choose}/>); }}
          </FormField>
        </SettingsSection>
      </Stack>
    </Center>);
}
