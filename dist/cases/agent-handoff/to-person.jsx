'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot, Rocket } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import SourceCard from '../../components/sourceCard';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads these from the session and the person's role. Dana Lee can approve deploys too.
var me = 'Dana Lee';
var canTakeOver = true;
var agentName = 'Acme Agent';
var approver = 'Ben Carter';
var request = { from: me, at: new Date('2026-11-16T14:30:00Z'), text: 'Can you ship the new pricing page today?' };
var handedOffAt = new Date('2026-11-16T14:40:00Z');
// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at) {
    return (<>
      <Tag variant="contained" size="small" label="Agent"/>
      <TimeStamp createdAt={at} dateFormat="absolute" data="time"/>
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>);
}
export default function AgentHandoffToPerson() {
    var _a = useState(false), takenOver = _a[0], setTakenOver = _a[1];
    var _b = useState(false), pending = _b[0], setPending = _b[1];
    var timer = useRef();
    var deployCard = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // The work moves to the reader. 'Take Over' goes away, so focus goes to the deploy they now approve.
    function takeOver() {
        if (pending || takenOver)
            return;
        setPending(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(false);
            setTakenOver(true);
            focusNext.current = function () { var _a; return (_a = deployCard.current) === null || _a === void 0 ? void 0 : _a.focus(); };
        }, 1200);
    }
    var waitingFor = takenOver ? me : approver;
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message aria-label={request.from} avatar={<UserImage userHandle={request.from} decorative/>} name={request.from} meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time"/>}>
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message aria-label={"".concat(agentName, ", agent")} avatar={<UserImage userHandle={agentName} icon={Bot} decorative/>} name={agentName} meta={agentMeta(handedOffAt)} footer={canTakeOver && !takenOver ? (
        // Only for a reader who can do the work themselves.
        <Cluster>
                  <Button size="small" type="secondary" state="enabled" label="Take Over" loading={pending} onClickButton={takeOver}/>
                </Cluster>) : undefined}>
            <Stack gap="medium">
              <Paragraph measure="none">I merged the pricing changes, and every check passed. Production deploys need a release manager, and I am not one.</Paragraph>
              {/* A real app shows the name as a mention, which notifies Ben Carter. */}
              <Paragraph measure="none">I need {approver} to approve the production deploy.</Paragraph>
              <SourceCard ref={deployCard} icon={Rocket} title="Pricing page deploy" meta="Production · Ready to approve" href="/deploys/482"/>
              {/* A real app announces the changed Tag in a polite live region. */}
              <Cluster gap="small">
                <Tag variant="contained" size="small" color="warning" label={"Waiting for ".concat(waitingFor)}/>
                {takenOver && <Paragraph size="caption" tone="secondary" measure="none">{me} took over from {approver}.</Paragraph>}
              </Cluster>
              <Paragraph size="caption" tone="secondary" measure="none">If nobody approves by 5:00 PM, I cancel the deploy and say so here. Nothing goes live without an approval.</Paragraph>
            </Stack>
          </Message>
        </Stack>
      </Stack>
    </Center>);
}
