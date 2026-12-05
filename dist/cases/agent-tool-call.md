# Tool call

The agent used a tool during a run, and a person wants to see what it ran, with what input, and what came back.

For: an agent

## Do

- Keep the steps of the case 'Agent at work' as they are. A step says in plain words what the agent is doing. A tool call shows what it ran.
- Give a call its own row when it left the workspace, such as a call to a connected app or the web, when it changed something, or when it failed.
- Let a step line stand for a call that only reads inside the workspace. It needs no row.
- Put the rows in the agent's row in the thread: under its steps while it works, and under its reply once the run is done.
- Build the rows with `Accordion`, one item per call, in the order the agent ran them. Every row starts closed.
- Name each call for what the tool did, in plain words: 'Search issues in the code host'.
- Say the state in words in `secondTitle`, with what came back in short: 'Done. 2 open issues found.', 'Failed. The analytics app did not answer in time.', 'Running'.
- Show the input in a `CodeBlock` and the result in a second one. Each `label` carries the tool's code name: 'Input to issues.search'.
- Leave every secret out. Show '(hidden)' in place of a key, a token or a password, in the input and in the result.
- Give a long result `maxRows`, so it scrolls inside its block and the row stays short.
- Say why a failed call failed in plain words first, then show what the tool sent back.
- Say in the reply what a failed call left out: 'I could not read how many people visit the page.'
- Follow the case 'Run that stopped short' when a failed call stops the run. 'Try Step Again' is on the run's row.
- Show a running call's input at once, and 'No result yet.' where the result will be.
- Mark a call cancelled when the run is stopped while it runs: 'Cancelled. The run was stopped.'
- Ask before a risky call, as the rule 'An agent asks before a risky action' says. The row shows the call after the yes.
- Show each call open in a run log: its name as a heading, a `Tag` with the state, when it started and how long it took, then the input and the result.
- Use the Tags of the case 'Status label' there: a dot with `color="error"` for 'Failed', a plain dot for 'Running', and text only for 'Done'.
- Keep the only 'Stop' on the run's row in the thread, and move focus as the case 'Agent at work' says when it goes away.

## Don't

- Do not show a secret, or any part of one, such as the last four characters of a key.
- Do not show a tool call in place of a step. The steps stay, in plain words.
- Do not title a call with only the tool's code name, such as 'issues.search'.
- Do not mark a failed call with color alone.
- Do not put 'Stop' or 'Try Again' on a single call.
- Do not open the rows in a thread before a person asks.
- Do not remove a failed call once the reply is written.

## Option: Rows that open

Use when: The default: the calls sit in the thread, and each one opens to show its input and its result.

Uses: `Accordion`, `Button`, `Center`, `Cluster`, `CodeBlock`, `Heading`, `Message`, `Paragraph`, `Stack`, `StepList`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import Accordion from 'oneslash-design-system/components/accordion';
import CodeBlock from 'oneslash-design-system/components/codeBlock';
import StepList, { type StepListStep } from 'oneslash-design-system/components/stepList';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;
type Phase = 'running' | 'stopping' | 'stopped' | 'done';
type CallState = 'done' | 'failed' | 'running' | 'cancelled';
type Call = {
  id: string;
  // What the tool did, in plain words, and the tool's code name.
  title: string;
  tool: string;
  state: CallState;
  // The state in words, with what came back in short.
  summary: string;
  // Why it failed, in plain words.
  reason?: string;
  input: string;
  result?: string;
};

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'Can you check that every link on the pricing page works?' };
const runStartedAt = new Date('2026-11-16T14:31:00Z');

// The steps stay in plain words. The first one only read inside the workspace, so it has no tool call row.
const plan = [
  { doing: 'Reading the pricing page', done: 'Read the pricing page' },
  { doing: 'Looking for known problems', done: 'Looked for known problems' },
  { doing: 'Checking every link on the page', done: 'Checked every link on the page' },
];

// A real app reads the calls from the server, with every secret already left out.
const issuesCall: Call = {
  id: 'issues',
  title: 'Search issues in the code host',
  tool: 'issues.search',
  state: 'done',
  summary: 'Done. 2 open issues found.',
  input: '{\n  "repository": "acme/site",\n  "query": "pricing page",\n  "state": "open"\n}',
  result: '[\n  { "number": 212, "title": "Business price is out of date" },\n  { "number": 198, "title": "Plan table wraps on a phone" }\n]',
};

const visitsCall: Call = {
  id: 'visits',
  title: 'Read page visits from the analytics app',
  tool: 'analytics.page_visits',
  state: 'failed',
  summary: 'Failed. The analytics app did not answer in time.',
  reason: 'The analytics app did not answer in 30 seconds. The run went on without the visits.',
  // The key is never shown, not even in part.
  input: '{\n  "page": "/pricing",\n  "days": 30,\n  "api_key": "(hidden)"\n}',
  result: 'Error 504: the request timed out after 30 seconds.',
};

const linksInput = '{\n  "page": "/pricing",\n  "follow_redirects": true\n}';
const linksResult = '{\n  "checked": 14,\n  "working": 14,\n  "broken": []\n}';

function linksCall(phase: Phase): Call {
  const call = { id: 'links', title: 'Check the links on the web', tool: 'links.check', input: linksInput };
  if (phase === 'done') return { ...call, state: 'done', summary: 'Done. All 14 links work.', result: linksResult };
  if (phase === 'stopped') return { ...call, state: 'cancelled', summary: 'Cancelled. The run was stopped.' };
  return { ...call, state: 'running', summary: 'Running' };
}

const reply =
  'All 14 links on the pricing page work. Two open issues name the page, and one says the Business price is out of date. I could not read how many people visit the page, since the analytics app did not answer.';

function secondsLine(seconds: number) {
  return `Working for ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
}

function stepsFor(phase: Phase): StepListStep[] {
  return plan.map((s, i) => {
    if (i < plan.length - 1) return { label: s.done, status: 'done' };
    if (phase === 'stopped') return { label: s.doing, status: 'cancelled' };
    return { label: s.doing, status: 'running' };
  });
}

// What a call's row opens to: the input, then the result. A failed call says why first.
function callDetail(call: Call) {
  return (
    <Stack gap="medium">
      {call.reason && <Paragraph size="body2" measure="none">{call.reason}</Paragraph>}
      <CodeBlock id={`agent-tool-call-${call.id}-input`} label={`Input to ${call.tool}`} language="JSON" code={call.input} />
      {call.result ? (
        <CodeBlock id={`agent-tool-call-${call.id}-result`} label={`Result from ${call.tool}`} code={call.result} maxRows={8} />
      ) : (
        <Paragraph size="body2" tone="secondary" measure="none">
          {call.state === 'cancelled' ? 'No result. The run was stopped before the tool answered.' : 'No result yet.'}
        </Paragraph>
      )}
    </Stack>
  );
}

export default function AgentToolCallRows() {
  // Opens on a still of a run in progress, 12 seconds in, so the picture in the docs does not move.
  // 'Run Again' runs it live: the seconds tick and the last call finishes.
  const [phase, setPhase] = useState<Phase>('running');
  const [seconds, setSeconds] = useState(12);
  const [startedAt, setStartedAt] = useState(runStartedAt);
  const tick = useRef<ReturnType<typeof setInterval>>();
  const finish = useRef<ReturnType<typeof setTimeout>>();
  const cancel = useRef<ReturnType<typeof setTimeout>>();
  const stopButton = useRef<Focusable>(null);
  const runAgainButton = useRef<Focusable>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops the run, its clock and the stop request.
  useEffect(() => () => {
    clearInterval(tick.current);
    clearTimeout(finish.current);
    clearTimeout(cancel.current);
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // 'Stop' goes away when the run ends. Focus follows only when it was on 'Stop', so a person reading a call keeps their place.
  // Here 'Run Again' takes it; in a real app, the message box.
  function endRun(next: Phase) {
    clearInterval(tick.current);
    if (stopButton.current?.matches(':focus')) focusNext.current = () => runAgainButton.current?.focus();
    setPhase(next);
  }

  // Stands in for the agent's run: the last call answers after 3 seconds.
  function runLive() {
    clearInterval(tick.current);
    clearTimeout(finish.current);
    setPhase('running');
    setSeconds(0);
    setStartedAt(new Date());
    tick.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    finish.current = setTimeout(() => endRun('done'), 3000);
    // 'Run Again' had focus and is gone: 'Stop' takes its place.
    focusNext.current = () => stopButton.current?.focus();
  }

  // Stop asks the server to end the run. The row says it stopped only once the run has ended.
  function stop() {
    if (phase !== 'running') return;
    clearTimeout(finish.current);
    setPhase('stopping');
    // Stands in for the request to the server.
    cancel.current = setTimeout(() => endRun('stopped'), 1200);
  }

  const working = phase === 'running' || phase === 'stopping';
  const calls = [issuesCall, visitsCall, linksCall(phase)];

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={request.from}
            avatar={<UserImage userHandle={request.from} decorative />}
            name={request.from}
            meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time" hourCycle="12" />}
          >
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={
              <>
                <Tag variant="contained" size="small" label="Agent" />
                <TimeStamp createdAt={startedAt} dateFormat="absolute" data="time" hourCycle="12" />
                <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
              </>
            }
            footer={
              working ? (
                // The only Stop, on the row for the whole run. No call has its own.
                <Cluster>
                  <Button ref={stopButton} size="small" type="secondary" state="enabled" label="Stop" loading={phase === 'stopping'} onClickButton={stop} />
                </Cluster>
              ) : (
                // Only in this example, so the run can be seen live.
                <Cluster>
                  <Button ref={runAgainButton} size="small" type="secondary" state="enabled" label="Run Again" onClickButton={runLive} />
                </Cluster>
              )
            }
          >
            <Stack gap="large">
              {phase === 'done' ? (
                // The run is over: the row is the reply. It says what the failed call left out.
                <Paragraph measure="none">{reply}</Paragraph>
              ) : (
                // The steps of the case 'Agent at work', unchanged. A real app wraps the running step in a polite live region.
                <Stack gap="medium">
                  {working && <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>}
                  <StepList aria-label="Acme Agent's steps" steps={stepsFor(phase)} />
                  <Paragraph role="status" measure="none">
                    {phase === 'stopped' ? 'Stopped after 2 of 3 steps. Nothing was changed.' : ''}
                  </Paragraph>
                </Stack>
              )}
              {/* The calls that left the workspace or failed, in the order they ran. They stay under the reply. */}
              <Stack gap="small">
                <Heading level={2} size="subtitle2">Tool calls</Heading>
                <Accordion
                  id="agent-tool-call-calls"
                  headingLevel={3}
                  items={calls.map((call) => ({
                    id: call.id,
                    title: call.title,
                    secondTitle: call.summary,
                    content: callDetail(call),
                  }))}
                />
              </Stack>
            </Stack>
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: Open in a run log

Use when: A person checks every call of a run, such as in a run log beside the thread.

Uses: `Center`, `Cluster`, `CodeBlock`, `Heading`, `Line`, `Paragraph`, `Stack`, `Tag`, `TimeStamp`

```tsx
'use client';
import { Fragment } from 'react';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Line from 'oneslash-design-system/components/line';
import CodeBlock from 'oneslash-design-system/components/codeBlock';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type CallState = 'done' | 'failed' | 'running';
type Call = {
  id: string;
  // What the tool did, in plain words, and the tool's code name.
  title: string;
  tool: string;
  state: CallState;
  startedAt: Date;
  // How long it took, or how it stands now.
  took: string;
  // Why it failed, in plain words.
  reason?: string;
  input: string;
  result?: string;
};

// A real app reads the calls from the server, with every secret already left out.
const calls: Call[] = [
  {
    id: 'issues',
    title: 'Search issues in the code host',
    tool: 'issues.search',
    state: 'done',
    startedAt: new Date('2026-11-16T14:31:04Z'),
    took: 'Took 1.2 seconds',
    input: '{\n  "repository": "acme/site",\n  "query": "pricing page",\n  "state": "open"\n}',
    result: '[\n  { "number": 212, "title": "Business price is out of date" },\n  { "number": 198, "title": "Plan table wraps on a phone" }\n]',
  },
  {
    id: 'visits',
    title: 'Read page visits from the analytics app',
    tool: 'analytics.page_visits',
    state: 'failed',
    startedAt: new Date('2026-11-16T14:31:06Z'),
    took: 'Failed after 30 seconds',
    reason: 'The analytics app did not answer in 30 seconds. The run went on without the visits.',
    // The key is never shown, not even in part.
    input: '{\n  "page": "/pricing",\n  "days": 30,\n  "api_key": "(hidden)"\n}',
    result: 'Error 504: the request timed out after 30 seconds.',
  },
  {
    id: 'links',
    title: 'Check the links on the web',
    tool: 'links.check',
    state: 'running',
    startedAt: new Date('2026-11-16T14:31:36Z'),
    took: 'Not done yet',
    input: '{\n  "page": "/pricing",\n  "follow_redirects": true\n}',
  },
];

// The state as the case 'Status label' says: a word every time, and a colored dot only when something went wrong.
function stateTag(state: CallState) {
  if (state === 'failed') return <Tag variant="dot" size="small" color="error" label="Failed" />;
  if (state === 'running') return <Tag variant="dot" size="small" label="Running" />;
  return <Tag variant="textOnly" size="small" label="Done" />;
}

export default function AgentToolCallRunLog() {
  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Run log</Heading>
          {/* The run is stopped on its row in the thread. The log has no Stop. */}
          <Paragraph size="body2" tone="secondary" measure="none">
            Acme Agent is checking the links on the pricing page for Dana Lee. Started Nov 16, 2026 at 2:31 PM. 3 tool calls so far.
          </Paragraph>
        </Stack>
        {/* Every call is open, in the order the agent ran them. A real app adds each new call at the end. */}
        {calls.map((call, i) => (
          <Fragment key={call.id}>
            {i > 0 && <Line />}
            <Stack gap="medium">
              <Stack gap="small">
                <Cluster justify="between" gap="small">
                  <Heading level={2} size="subtitle1">{call.title}</Heading>
                  {stateTag(call.state)}
                </Cluster>
                <Cluster>
                  <TimeStamp createdAt={call.startedAt} dateFormat="absolute" data="time" hourCycle="12" />
                  <Paragraph size="caption" tone="secondary" measure="none">{call.took}</Paragraph>
                </Cluster>
              </Stack>
              {call.reason && <Paragraph size="body2" measure="none">{call.reason}</Paragraph>}
              <CodeBlock id={`agent-tool-call-log-${call.id}-input`} label={`Input to ${call.tool}`} language="JSON" code={call.input} />
              {call.result ? (
                <CodeBlock id={`agent-tool-call-log-${call.id}-result`} label={`Result from ${call.tool}`} code={call.result} maxRows={8} />
              ) : (
                <Paragraph size="body2" tone="secondary" measure="none">No result yet.</Paragraph>
              )}
            </Stack>
          </Fragment>
        ))}
      </Stack>
    </Center>
  );
}
```
