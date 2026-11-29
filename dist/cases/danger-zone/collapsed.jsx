'use client';
import { useEffect, useRef, useState } from 'react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TextField from '../../components/textField';
import Button from '../../components/button';
import SettingsSection from '../../components/settingsSection';
import { Center, Cluster, Stack } from '../../components/layout';
// An account has no name to type, so the person types a fixed word.
var word = 'DELETE';
export default function DangerZoneCollapsed() {
    var _a = useState(false), shown = _a[0], setShown = _a[1];
    var _b = useState(false), confirming = _b[0], setConfirming = _b[1];
    var _c = useState(''), typed = _c[0], setTyped = _c[1];
    var _d = useState(false), deleting = _d[0], setDeleting = _d[1];
    var _e = useState(false), deleted = _e[0], setDeleted = _e[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // An exact match, with case. Pasting the word is fine.
    var matches = typed === word;
    function handleToggle() {
        if (deleting)
            return;
        setShown(!shown);
        setConfirming(false);
        setTyped('');
    }
    function handleCancel() {
        setConfirming(false);
        setTyped('');
    }
    function handleDelete() {
        if (deleting || !matches)
            return;
        setDeleting(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setDeleting(false);
            setDeleted(true);
        }, 1200);
    }
    // The account is gone, so the page that showed it is gone too.
    if (deleted) {
        return (<Center fill>
        <Heading level={1} size="h5">Your account is deleted</Heading>
        <Paragraph tone="secondary" measure="none">We sent a note to dana@acme.example to say so.</Paragraph>
      </Center>);
    }
    return (<Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Account</Heading>
        <SettingsSection title="Profile" description="Dana Lee, dana@acme.example.">
          <Paragraph size="body2" measure="none">Your name and picture are in Profile Settings.</Paragraph>
        </SettingsSection>
        <SettingsSection tone="danger" title="Danger zone" description="These actions cannot be undone.">
          <Cluster>
            <Button size="small" type="textOnly" state={deleting ? 'disabled' : 'enabled'} label={shown ? 'Hide Danger Zone' : 'Show Danger Zone'} aria-expanded={shown} onClickButton={handleToggle}/>
          </Cluster>
          {shown && (<Stack gap="medium">
              <Paragraph size="body2" measure="none">This deletes your account and your private documents. Messages and tasks you shared stay with your team and show as &apos;Deleted user&apos;.</Paragraph>
              {confirming ? (<>
                  <TextField id="danger-zone-collapsed-word" label={"Type ".concat(word, " to confirm")} value={typed} disabled={deleting} onChange={function (e) { return setTyped(e.target.value); }}/>
                  <Cluster gap="small">
                    <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleCancel}/>
                    <Button size="small" type="primary" color="danger" state={matches ? 'enabled' : 'disabled'} label="Delete Account" loading={deleting} onClickButton={handleDelete}/>
                  </Cluster>
                </>) : (<Cluster>
                  <Button size="small" type="secondary" color="danger" state="enabled" label="Delete Account" onClickButton={function () { return setConfirming(true); }}/>
                </Cluster>)}
            </Stack>)}
        </SettingsSection>
      </Stack>
    </Center>);
}
