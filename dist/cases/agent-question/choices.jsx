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
import RadioGroup from '../../components/radioGroup';
import { Center, Cluster, Stack } from '../../components/layout';
var agentName = 'Acme Agent';
var request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'Can you plan the new pricing page?' };
var askedAt = new Date('2025-01-15T11:41:00Z');
var question = 'Which plans should the pricing page show?';
var options = [
    { value: 'three', label: 'Free, Pro and Team' },
    { value: 'two', label: 'Pro and Team only' },
    { value: 'four', label: 'Free, Pro, Team and Enterprise' },
];
// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at) {
    return (<>
      <Tag variant="contained" size="small" label="Agent"/>
      <TimeStamp createdAt={at} dateFormat="absolute" data="time"/>
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>);
}
export default function AgentQuestionChoices() {
    // No option is recommended, so nothing starts selected.
    var _a = useState(''), selected = _a[0], setSelected = _a[1];
    var _b = useState('open'), status = _b[0], setStatus = _b[1];
    var _c = useState(null), pending = _c[0], setPending = _c[1];
    var timer = useRef();
    // On unmount it stops the request.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    function send(action) {
        if (pending || status !== 'open' || (action === 'answer' && selected === ''))
            return;
        setPending(action);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            setStatus(action === 'answer' ? 'answered' : 'skipped');
        }, 1200);
    }
    var answer = options.find(function (o) { return o.value === selected; });
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message aria-label={request.from} avatar={<UserImage userHandle={request.from}/>} name={request.from} meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time"/>}>
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message aria-label={"".concat(agentName, ", agent")} avatar={<UserImage userHandle={agentName} icon={Bot}/>} name={agentName} meta={agentMeta(askedAt)}>
            <Surface padding="small">
              <Stack gap="medium">
                {/* The agent has more than one question, so the card says which one this is. */}
                <Paragraph size="caption" tone="secondary" measure="none">Question 1 of 3</Paragraph>
                <Cluster gap="small">
                  <Heading level={2} size="subtitle1">{question}</Heading>
                  {status === 'answered' && <Tag variant="contained" size="small" color="success" label="Answered"/>}
                  {status === 'skipped' && <Tag variant="contained" size="small" label="Skipped"/>}
                </Cluster>
                {status === 'open' && (<>
                    <RadioGroup variant="card" aria-label={question} options={options} selectedValue={selected} onChange={setSelected} disabled={pending !== null}/>
                    {/* The product sets the waiting time. When it is up, the card is marked Cancelled. */}
                    <Paragraph size="caption" tone="secondary" measure="none">Waits until 3:40 PM, then cancels.</Paragraph>
                    <Cluster gap="small">
                      <Button size="small" type="tertiary" state={pending === 'answer' ? 'disabled' : 'enabled'} label="Skip" loading={pending === 'skip'} onClickButton={function () { return send('skip'); }}/>
                      <Button size="small" type="primary" state={selected === '' || pending === 'skip' ? 'disabled' : 'enabled'} label="Answer" loading={pending === 'answer'} onClickButton={function () { return send('answer'); }}/>
                    </Cluster>
                  </>)}
                {status === 'answered' && answer && <Paragraph measure="none">{answer.label}</Paragraph>}
                {status === 'skipped' && <Paragraph measure="none">Acme Agent will list this as an open question in the plan.</Paragraph>}
              </Stack>
            </Surface>
          </Message>
        </Stack>
      </Stack>
    </Center>);
}
