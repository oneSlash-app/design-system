'use client';
import { useEffect, useRef, useState } from 'react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';
export default function PlanChangeConfirmDowngrade() {
    // Opens on the confirm, as if the person just chose Downgrade to Free.
    var _a = useState(true), open = _a[0], setOpen = _a[1];
    var _b = useState(false), downgrading = _b[0], setDowngrading = _b[1];
    var _c = useState(false), scheduled = _c[0], setScheduled = _c[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // Escape, a click outside and Cancel all close it, except while the request runs.
    function handleClose() {
        if (downgrading)
            return;
        setOpen(false);
    }
    function handleDowngrade() {
        if (downgrading)
            return;
        setDowngrading(true);
        // Stands in for the request to the server. Nothing is charged or lost today.
        timer.current = setTimeout(function () {
            setDowngrading(false);
            setOpen(false);
            setScheduled(true);
        }, 1200);
    }
    return (<Center width="page">
      <Stack gap="medium">
        <Heading level={2} size="h5">Plan</Heading>
        {/* The change starts later, so the page says when. A toast would be gone before Dec 1. */}
        <Paragraph tone="secondary" size="body2" measure="none">{scheduled ? 'Acme is on Pro until Dec 1, 2026, then Free.' : 'Acme is on Pro.'}</Paragraph>
        {!scheduled && (<Cluster>
            <Button size="small" type="tertiary" state="enabled" label="Downgrade to Free" onClickButton={function () { return setOpen(true); }}/>
          </Cluster>)}
      </Stack>
      <Modal isOpen={open} size="small" title="Downgrade to Free" onClose={handleClose} actions={<>
            <Button size="small" type="tertiary" state={downgrading ? 'disabled' : 'enabled'} label="Cancel" onClickButton={handleClose}/>
            <Button size="small" type="primary" state="enabled" label="Downgrade to Free" loading={downgrading} onClickButton={handleDowngrade}/>
          </>}>
        <Paragraph measure="none">Pro stays on until Dec 1, 2026. Acme is not charged again.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">On Dec 1, 2026, Acme loses:</Paragraph>
        <List size="body2" marker="dot" items={['More than 3 members.', 'More than 50 AI agent responses a month. Pro gives 1,000.', 'More than 1 GB of storage. Pro gives 50 GB.', 'Export to PDF.']}/>
      </Modal>
    </Center>);
}
