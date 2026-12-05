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
import Accordion from '../../components/accordion';
import Diff, { diffLines } from '../../components/diff';
import Textarea from '../../components/textarea';
import { Center, Cluster, Stack } from '../../components/layout';
var agentName = 'Acme Agent';
var request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'Can you add the Business plan to the pricing page?' };
var proposedAt = new Date('2026-11-16T14:34:00Z');
// One change across three files: each file before and after. A real app gets the lines from the server.
var files = [
    {
        id: 'plans',
        path: 'data/plans.json',
        before: [
            '[',
            '  { "id": "free", "price": "$0.00" },',
            '  { "id": "pro", "price": "$8.00" }',
            ']',
        ],
        after: [
            '[',
            '  { "id": "free", "price": "$0.00" },',
            '  { "id": "pro", "price": "$8.00" },',
            '  { "id": "business", "price": "$16.00" }',
            ']',
        ],
    },
    {
        id: 'plan-table',
        path: 'ui/planTable.tsx',
        before: [
            'const columns = [',
            "  { id: 'free', title: 'Free' },",
            "  { id: 'pro', title: 'Pro' },",
            '];',
            '',
            'const rows = [',
            "  { feature: 'Members', free: '3', pro: '20' },",
            "  { feature: 'Agent replies', free: '50', pro: '500' },",
            "  { feature: 'Support', free: 'Email', pro: 'Email' },",
            '];',
        ],
        after: [
            'const columns = [',
            "  { id: 'free', title: 'Free' },",
            "  { id: 'pro', title: 'Pro' },",
            "  { id: 'business', title: 'Business' },",
            '];',
            '',
            'const rows = [',
            '  {',
            "    feature: 'Members',",
            "    free: '3', pro: '20', business: 'Any',",
            '  },',
            '  {',
            "    feature: 'Agent replies',",
            "    free: '50', pro: '500', business: '2,000',",
            '  },',
            '  {',
            "    feature: 'Support',",
            "    free: 'Email', pro: 'Email', business: 'Chat',",
            '  },',
            '];',
        ],
    },
    {
        id: 'pricing',
        path: 'pages/pricing.tsx',
        before: [
            "import PlanTable from '../ui/planTable';",
            '',
            'export default function Pricing() {',
            '  return (',
            '    <Page title="Pricing">',
            '      <PlanTable />',
            '    </Page>',
            '  );',
            '}',
        ],
        after: [
            "import PlanTable from '../ui/planTable';",
            "import ContactSales from '../ui/contactSales';",
            "import Faq from '../ui/faq';",
            '',
            'export default function Pricing() {',
            '  return (',
            '    <Page title="Plans and pricing">',
            '      <PlanTable highlight="business" />',
            '      <ContactSales',
            '        plan="business"',
            '        title="Business for larger teams"',
            '      />',
            '      <Faq />',
            '    </Page>',
            '  );',
            '}',
        ],
    },
].map(function (f) {
    var lines = diffLines(f.before.join('\n'), f.after.join('\n'));
    return {
        id: f.id,
        path: f.path,
        lines: lines,
        added: lines.filter(function (l) { return l.kind === 'added'; }).length,
        removed: lines.filter(function (l) { return l.kind === 'removed'; }).length,
    };
});
// Counted from the lines, so the summary always matches the files.
var added = files.reduce(function (n, f) { return n + f.added; }, 0);
var removed = files.reduce(function (n, f) { return n + f.removed; }, 0);
var summary = "".concat(files.length, " files, ").concat(added, " lines added, ").concat(removed, " removed");
// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at) {
    return (<>
      <Tag variant="contained" size="small" label="Agent"/>
      <TimeStamp createdAt={at} dateFormat="absolute" data="time"/>
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>);
}
export default function AgentChangesReviewAllAtOnce() {
    var _a = useState('open'), status = _a[0], setStatus = _a[1];
    var _b = useState(null), pending = _b[0], setPending = _b[1];
    var _c = useState(''), draft = _c[0], setDraft = _c[1];
    var timer = useRef();
    var requestButton = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    // Decided once: the Buttons go away, so a second press cannot apply or cancel it again.
    // Nothing takes their place: a real app moves focus to the message box.
    function decide(action) {
        if (pending || status !== 'open')
            return;
        setPending(action);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            setStatus(action === 'apply' ? 'applied' : 'cancelled');
        }, 1200);
    }
    function startRequest() {
        if (pending)
            return;
        setDraft('');
        setStatus('requesting');
    }
    // 'Discard' leaves the field and keeps the changes open for review.
    function discard() {
        setStatus('open');
        focusNext.current = function () { var _a; return (_a = requestButton.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    var empty = draft.trim() === '';
    // 'Send' tells the agent what should change. The Buttons go, and the agent redoes the changes.
    // Nothing takes their place: a real app moves focus to the message box.
    function send() {
        if (pending || empty)
            return;
        setPending('send');
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setPending(null);
            setStatus('redoing');
        }, 1200);
    }
    return (<Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message aria-label={request.from} avatar={<UserImage userHandle={request.from} decorative/>} name={request.from} meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time"/>}>
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message aria-label={"".concat(agentName, ", agent")} avatar={<UserImage userHandle={agentName} icon={Bot} decorative/>} name={agentName} meta={agentMeta(proposedAt)}>
            <Surface padding="small">
              <Stack gap="medium">
                {/* A real app announces the decided Tag in a polite live region. */}
                <Cluster gap="small">
                  <Heading level={2} size="subtitle1">Changes ready</Heading>
                  {status === 'applied' && <Tag variant="contained" size="small" color="success" label="Applied"/>}
                  {status === 'cancelled' && <Tag variant="contained" size="small" label="Cancelled"/>}
                </Cluster>
                <Paragraph measure="none">These changes add the Business plan at $16.00 per member per month to the pricing page. They belong together, so they apply together.</Paragraph>
                <Paragraph size="body2" tone="secondary" measure="none">{summary}</Paragraph>
                {/* The changes themselves, one file per item, the first one open. */}
                <Accordion id="agent-changes-review-all-at-once-files" headingLevel={3} defaultOpen={[files[0].id]} items={files.map(function (f) { return ({
            id: f.id,
            title: f.path,
            secondTitle: "".concat(f.added, " added, ").concat(f.removed, " removed"),
            content: <Diff id={"agent-changes-review-all-at-once-".concat(f.id)} label={"Changes to ".concat(f.path)} lines={f.lines} maxRows={16} wrap/>,
        }); })}/>
                {status === 'requesting' && (<Textarea id="agent-changes-review-all-at-once-request" label="What should change?" value={draft} onChange={function (e) { return setDraft(e.target.value); }} onSubmit={send} autoFocus disabled={pending === 'send'}/>)}
                {status === 'redoing' && (<Paragraph measure="none">Acme Agent is redoing the changes. It posts a new card when they are ready.</Paragraph>)}
                {/* The product sets the waiting time and counts it down. When it is up, nothing is applied. */}
                {(status === 'open' || status === 'requesting') && (<Paragraph size="caption" tone="secondary" measure="none">Waits 10 more minutes, then cancels.</Paragraph>)}
                {status === 'open' && (<Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'apply' ? 'disabled' : 'enabled'} label="Cancel" loading={pending === 'cancel'} onClickButton={function () { return decide('cancel'); }}/>
                    <Button ref={requestButton} size="small" type="secondary" state={pending ? 'disabled' : 'enabled'} label="Request Changes" onClickButton={startRequest}/>
                    {/* The product writes this label, never the agent. */}
                    <Button size="small" type="primary" state={pending === 'cancel' ? 'disabled' : 'enabled'} label="Apply Changes" loading={pending === 'apply'} onClickButton={function () { return decide('apply'); }}/>
                  </Cluster>)}
                {status === 'requesting' && (<Cluster gap="small">
                    <Button size="small" type="tertiary" state={pending === 'send' ? 'disabled' : 'enabled'} label="Discard" onClickButton={discard}/>
                    <Button size="small" type="primary" state={empty ? 'disabled' : 'enabled'} label="Send" loading={pending === 'send'} onClickButton={send}/>
                  </Cluster>)}
              </Stack>
            </Surface>
          </Message>
          {status === 'applied' && (
        // One line in the thread on what was applied, under the card.
        <Message compact aria-label={"".concat(agentName, ", agent")}>
              <Paragraph measure="none">Applied the changes to {files.length} files.</Paragraph>
            </Message>)}
          {status === 'cancelled' && (
        // One line in the thread on what was not done, under the card.
        <Message compact aria-label={"".concat(agentName, ", agent")}>
              <Paragraph measure="none">Cancelled. Nothing was changed.</Paragraph>
            </Message>)}
        </Stack>
      </Stack>
    </Center>);
}
