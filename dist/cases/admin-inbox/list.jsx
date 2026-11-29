'use client';
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
import { useEffect, useRef, useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Surface from '../../components/surface';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Tag from '../../components/tag';
import IconButton from '../../components/iconButton';
import Button from '../../components/button';
import Tooltip from '../../components/tooltip';
import Skeleton from '../../components/skeleton';
import EmptyBox from '../../components/emptyBox';
import { Cluster, Stack } from '../../components/layout';
var first = [
    { id: 'm1', from: 'Ben Carter', date: 'Nov 16, 2026', text: 'I saw your page about error messages. Do you give talks? We are planning a day for our design team in January.', read: false },
    { id: 'm2', from: 'Omar Reyes', date: 'Nov 15, 2026', text: 'Is the plan changes case study open to everyone? I would like to share it with my team.', read: false },
    { id: 'm3', from: 'Maya Brooks', date: 'Nov 14, 2026', text: 'Thank you for the reading list. I read the piece on poor connections twice.', read: false },
    { id: 'm4', from: 'Leo Park', date: 'Nov 12, 2026', text: 'Could you share the password for the case studies? I would like to show it to my team.', read: true },
    { id: 'm5', from: 'Sara Idris', date: 'Nov 10, 2026', text: 'We are hiring a designer in the spring. Would you like to talk?', read: true },
    { id: 'm6', from: 'Noah Quinn', date: 'Nov 9, 2026', text: 'Your design system notes helped our team. Is there a newsletter?', read: true },
    { id: 'm7', from: 'Ana Silva', date: 'Nov 7, 2026', text: 'A small thing: the link to the second case study on the About page does not open.', read: true },
    { id: 'm8', from: 'Tom Hale', date: 'Nov 6, 2026', text: 'Can I use one of your diagrams in a talk? I will credit you.', read: true },
    { id: 'm9', from: 'Iris Chen', date: 'Nov 4, 2026', text: 'I would like to ask about the tools you use for prototyping.', read: true },
    { id: 'm10', from: 'Sam Ortiz', date: 'Nov 2, 2026', text: 'Congratulations on the new page. The facts row is very clear.', read: true },
    { id: 'm11', from: 'Eve Lund', date: 'Oct 29, 2026', text: 'We met at the meetup in October. I would like to stay in touch.', read: true },
    { id: 'm12', from: 'Raj Patel', date: 'Oct 22, 2026', text: 'Is the About page available as a printable resume?', read: true },
];
export default function AdminInboxList() {
    var _a = useState(first), messages = _a[0], setMessages = _a[1];
    var _b = useState(false), failed = _b[0], setFailed = _b[1];
    var _c = useState(false), busy = _c[0], setBusy = _c[1];
    var _d = useState(0), refreshes = _d[0], setRefreshes = _d[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    var unread = messages.filter(function (m) { return !m.read; }).length;
    function toggle(id) {
        setMessages(function (list) { return list.map(function (m) { return (m.id === id ? __assign(__assign({}, m), { read: !m.read }) : m); }); });
    }
    function load() {
        if (busy)
            return;
        var attempt = refreshes + 1;
        setRefreshes(attempt);
        setBusy(true);
        // Stands in for the request to the server. The second refresh fails, so you can see Try Again.
        timer.current = setTimeout(function () {
            setBusy(false);
            setFailed(attempt === 2);
        }, 1000);
    }
    return (<PageShell>
      <Stack gap="xlarge">
        {/* The header stays while the list loads or fails. */}
        <PageHeader level={1} title="Messages" lede={"".concat(unread, " of ").concat(messages.length, " unread")}/>
        <Cluster>
          <Button size="small" type="secondary" state="enabled" label="Refresh" decoIcon="RefreshCw" loading={busy && !failed} onClickButton={load}/>
        </Cluster>
        {busy && !failed && (<Stack gap="small">
            <Skeleton variant="block" height="large" label="Loading messages"/>
            <Skeleton variant="block" height="large"/>
            <Skeleton variant="block" height="large"/>
          </Stack>)}
        {failed && (
        // The list fails as a region, as the case 'Load failure' shows: it stays until the list loads.
        <Surface minHeight="tall" align="center">
            <EmptyBox size="large" icon="CloudOff" text="Could not load messages" secondText="Check your connection and try again." action={<Button size="medium" type="primary" state="enabled" label="Try Again" loading={busy} onClickButton={load}/>}/>
          </Surface>)}
        {!busy && !failed && messages.length === 0 && <EmptyBox size="large" text="No messages yet" secondText="Messages from the contact form appear here."/>}
        {!busy && !failed && (<Stack gap="small">
            {messages.map(function (m) { return (<Surface key={m.id} padding="small" align="start">
                <Stack gap="small">
                  <Cluster justify="between">
                    <Cluster gap="small">
                      <Heading level={2} size="subtitle1">{m.from}</Heading>
                      {!m.read && <Tag variant="dot" size="small" color="info" label="Unread"/>}
                    </Cluster>
                    <Cluster gap="small">
                      <Paragraph tone="secondary" size="caption">{m.date}</Paragraph>
                      {/* The icon shows what the Button does: an open envelope marks the message read, a closed one marks it unread. */}
                      <Tooltip title={"Mark message from ".concat(m.from, " as ").concat(m.read ? 'unread' : 'read')}>
                        <IconButton iconName={m.read ? 'Mail' : 'MailOpen'} ariaLabel={"Mark message from ".concat(m.from, " as ").concat(m.read ? 'unread' : 'read')} color={m.read ? 'iconOnly' : 'primary'} state="enabled" size="medium" onClick={function () { return toggle(m.id); }}/>
                      </Tooltip>
                    </Cluster>
                  </Cluster>
                  <Paragraph size="body2" measure="none">{m.text}</Paragraph>
                </Stack>
              </Surface>); })}
          </Stack>)}
      </Stack>
    </PageShell>);
}
