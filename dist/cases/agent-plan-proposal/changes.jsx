'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Surface from '../../components/surface';
import Modal from '../../components/modal';
import List from '../../components/list';
import { Center, Cluster, Stack } from '../../components/layout';
var agentName = 'Acme Agent';
var request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you update the pricing page for the new plans?' };
var proposedAt = new Date('2025-01-15T11:44:00Z');
// ODS has no diff part yet, so the changes are a list of the files they touch.
var changedFiles = ['pages/pricing.tsx', 'data/plans.json', 'components/planTable.tsx'];
// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at) {
    return (<>
      <Tag variant="contained" size="small" label="Agent"/>
      <TimeStamp createdAt={at} dateFormat="absolute" data="time"/>
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>);
}
export default function AgentPlanProposalChanges() {
    var _a = useState('open'), status = _a[0], setStatus = _a[1];
    var _b = useState(null), pending = _b[0], setPending = _b[1];
    var _c = useState(false), viewing = _c[0], setViewing = _c[1];
    var timer = useRef();
    // On unmount it stops the request.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    // Decided once: the buttons go away, so a second click cannot approve or cancel it again.
    function decide(action) {
        if (pending || status !== 'open')
            return;
        setPending(action);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            setStatus(action === 'approve' ? 'approved' : 'cancelled');
        }, 1200);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message aria-label={request.from} avatar={<UserImage userHandle={request.from}/>} name={request.from} meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time"/>}>
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message aria-label={"".concat(agentName, ", agent")} avatar={<UserImage userHandle={agentName} icon={Bot}/>} name={agentName} meta={agentMeta(proposedAt)}>
            <Surface padding="small">
              <Stack gap="medium">
                <Cluster gap="small">
                  <Heading level={2} size="subtitle1">Changes ready</Heading>
                  {status === 'approved' && <Tag variant="contained" size="small" color="success" label="Approved"/>}
                  {status === 'cancelled' && <Tag variant="contained" size="small" label="Cancelled"/>}
                </Cluster>
                <Paragraph measure="none">These changes set the Pro price to $15 and add the Team plan to the pricing page. Three files change.</Paragraph>
                {status === 'cancelled' && <Paragraph measure="none">Acme Agent did not change any files.</Paragraph>}
                {status === 'open' && (<>
                    <Cluster>
                      <Button size="small" type="secondary" state="enabled" label="View Changes" onClickButton={function () { return setViewing(true); }}/>
                    </Cluster>
                    {/* The product sets the waiting time. When it is up, the card is marked Cancelled. */}
                    <Paragraph size="caption" tone="secondary" measure="none">Waits until 3:40 PM, then cancels.</Paragraph>
                    <Cluster gap="small">
                      <Button size="small" type="tertiary" state={pending === 'approve' ? 'disabled' : 'enabled'} label="Cancel" loading={pending === 'cancel'} onClickButton={function () { return decide('cancel'); }}/>
                      {/* The product writes this label, never the agent. */}
                      <Button size="small" type="primary" state={pending === 'cancel' ? 'disabled' : 'enabled'} label="Approve" loading={pending === 'approve'} onClickButton={function () { return decide('approve'); }}/>
                    </Cluster>
                  </>)}
              </Stack>
            </Surface>
          </Message>
        </Stack>
      </Stack>
      <Modal isOpen={viewing} title="Changed Files" onClose={function () { return setViewing(false); }} actions={<Button size="small" type="tertiary" state="enabled" label="Close" onClickButton={function () { return setViewing(false); }}/>}>
        <Paragraph measure="none">Approve changes these files.</Paragraph>
        <List marker="dot" size="body1" items={changedFiles.map(function (f) { return <Paragraph key={f} mono measure="none">{f}</Paragraph>; })}/>
      </Modal>
    </Center>);
}
