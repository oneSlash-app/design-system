'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TextField from '../../components/textField';
import Button from '../../components/button';
import SettingsSection from '../../components/settingsSection';
import { Center, Cluster, Stack } from '../../components/layout';
// A workspace has a name, so the person types it.
var workspaceName = 'Acme';
export default function DangerZoneShown() {
    var _a = useState(false), leaving = _a[0], setLeaving = _a[1];
    var _b = useState(false), leaveOpen = _b[0], setLeaveOpen = _b[1];
    var _c = useState(false), left = _c[0], setLeft = _c[1];
    var _d = useState(false), confirming = _d[0], setConfirming = _d[1];
    var _e = useState(''), typed = _e[0], setTyped = _e[1];
    var _f = useState(false), deleting = _f[0], setDeleting = _f[1];
    var _g = useState(false), deleted = _g[0], setDeleted = _g[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // An exact match, with case. Pasting the name is fine.
    var matches = typed === workspaceName;
    // Escape, a click outside and Cancel all close it, except while the request runs.
    function handleLeaveClose() {
        if (leaving)
            return;
        setLeaveOpen(false);
    }
    function handleLeave() {
        if (leaving)
            return;
        setLeaving(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setLeaving(false);
            setLeaveOpen(false);
            setLeft(true);
        }, 1200);
    }
    function handleCancelDelete() {
        setConfirming(false);
        setTyped('');
    }
    function handleDelete() {
        if (deleting || !matches)
            return;
        setDeleting(true);
        timer.current = setTimeout(function () {
            setDeleting(false);
            setDeleted(true);
        }, 1200);
    }
    // The workspace is gone, or the person is out of it, so the page that showed it is gone too.
    if (left || deleted) {
        return (<Center fill>
        <Heading level={1} size="h5">{deleted ? "".concat(workspaceName, " is deleted") : "You left ".concat(workspaceName)}</Heading>
        <Paragraph tone="secondary" measure="none">{deleted ? 'Everyone in it was told.' : 'An owner can invite you again.'}</Paragraph>
      </Center>);
    }
    return (<Center width="page">
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Danger zone</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Leave or delete the Acme workspace.</Paragraph>
        </Stack>
        <SettingsSection tone="danger" title="Leave workspace" description="You lose access to Acme.">
          <Paragraph size="body2" measure="none">Your messages and tasks stay in Acme. An owner can invite you again.</Paragraph>
          <Cluster>
            <Button size="small" type="secondary" state="enabled" label="Leave Workspace" onClickButton={function () { return setLeaveOpen(true); }}/>
          </Cluster>
        </SettingsSection>
        <SettingsSection tone="danger" title="Delete workspace" description="This cannot be undone.">
          <Paragraph size="body2" measure="none">This deletes Acme, its 128 messages, 42 tasks and 9 documents. Every member keeps their own account, and files exported earlier stay where they are.</Paragraph>
          {confirming ? (<>
              <TextField id="danger-zone-shown-name" label={"Type ".concat(workspaceName, " to confirm")} value={typed} disabled={deleting} onChange={function (e) { return setTyped(e.target.value); }}/>
              <Cluster gap="small">
                <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleCancelDelete}/>
                <Button size="small" type="primary" color="danger" state={matches ? 'enabled' : 'disabled'} label="Delete Workspace" loading={deleting} onClickButton={handleDelete}/>
              </Cluster>
            </>) : (<Cluster>
              <Button size="small" type="secondary" color="danger" state="enabled" label="Delete Workspace" onClickButton={function () { return setConfirming(true); }}/>
            </Cluster>)}
        </SettingsSection>
      </Stack>
      <Modal isOpen={leaveOpen} size="small" title="Leave Workspace" onClose={handleLeaveClose} actions={<>
            <Button size="small" type="tertiary" state={leaving ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleLeaveClose}/>
            <Button size="small" type="primary" state="enabled" label="Leave" loading={leaving} onClickButton={handleLeave}/>
          </>}>
        <Paragraph measure="none">You will lose access to Acme.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Your messages and tasks stay in Acme. An owner can invite you again.</Paragraph>
      </Modal>
    </Center>);
}
