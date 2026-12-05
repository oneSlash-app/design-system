'use client';
import { Fragment } from 'react';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Line from '../../components/line';
import CodeBlock from '../../components/codeBlock';
import { Center, Cluster, Stack } from '../../components/layout';
// A real app reads the calls from the server, with every secret already left out.
var calls = [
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
function stateTag(state) {
    if (state === 'failed')
        return <Tag variant="dot" size="small" color="error" label="Failed"/>;
    if (state === 'running')
        return <Tag variant="dot" size="small" label="Running"/>;
    return <Tag variant="textOnly" size="small" label="Done"/>;
}
export default function AgentToolCallRunLog() {
    return (<Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Run log</Heading>
          {/* The run is stopped on its row in the thread. The log has no Stop. */}
          <Paragraph size="body2" tone="secondary" measure="none">
            Acme Agent is checking the links on the pricing page for Dana Lee. Started Nov 16, 2026 at 2:31 PM. 3 tool calls so far.
          </Paragraph>
        </Stack>
        {/* Every call is open, in the order the agent ran them. A real app adds each new call at the end. */}
        {calls.map(function (call, i) { return (<Fragment key={call.id}>
            {i > 0 && <Line />}
            <Stack gap="medium">
              <Stack gap="small">
                <Cluster justify="between" gap="small">
                  <Heading level={2} size="subtitle1">{call.title}</Heading>
                  {stateTag(call.state)}
                </Cluster>
                <Cluster>
                  <TimeStamp createdAt={call.startedAt} dateFormat="absolute" data="time" hourCycle="12"/>
                  <Paragraph size="caption" tone="secondary" measure="none">{call.took}</Paragraph>
                </Cluster>
              </Stack>
              {call.reason && <Paragraph size="body2" measure="none">{call.reason}</Paragraph>}
              <CodeBlock id={"agent-tool-call-log-".concat(call.id, "-input")} label={"Input to ".concat(call.tool)} language="JSON" code={call.input}/>
              {call.result ? (<CodeBlock id={"agent-tool-call-log-".concat(call.id, "-result")} label={"Result from ".concat(call.tool)} code={call.result} maxRows={8}/>) : (<Paragraph size="body2" tone="secondary" measure="none">No result yet.</Paragraph>)}
            </Stack>
          </Fragment>); })}
      </Stack>
    </Center>);
}
