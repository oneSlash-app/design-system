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
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import ItemList from '../../components/itemList';
import { SettingsLayout } from '../../components/settingsSection';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import { Cluster, Stack } from '../../components/layout';
var first = [
    { id: 'talk', from: 'Ben Carter', subject: 'A talk in January?', date: 'Nov 16, 2026', body: ['I saw your page about error messages. Do you give talks?', 'We are planning a day for our design team in January.'], read: false },
    { id: 'share', from: 'Omar Reyes', subject: 'Sharing the case study', date: 'Nov 15, 2026', body: ['Is the plan changes case study open to everyone?', 'I would like to share it with my team.'], read: false },
    { id: 'thanks', from: 'Maya Brooks', subject: 'Thank you for the reading list', date: 'Nov 14, 2026', body: ['I read the piece on poor connections twice.'], read: false },
    { id: 'password', from: 'Leo Park', subject: 'The case study password', date: 'Nov 12, 2026', body: ['Could you share the password for the case studies?', 'I would like to show it to my team.'], read: true },
    { id: 'hiring', from: 'Sara Idris', subject: 'We are hiring in the spring', date: 'Nov 10, 2026', body: ['We are hiring a designer in the spring. Would you like to talk?'], read: true },
    { id: 'newsletter', from: 'Noah Quinn', subject: 'Is there a newsletter?', date: 'Nov 9, 2026', body: ['Your design system notes helped our team.'], read: true },
];
export default function AdminInboxSplit() {
    var _a;
    var _b = useState(first), messages = _b[0], setMessages = _b[1];
    // One message is always open, the first at the start.
    var _c = useState(first[0].id), openId = _c[0], setOpenId = _c[1];
    // On a phone the list is the screen until a message is chosen, and Back returns to it.
    var _d = useState(false), showDetail = _d[0], setShowDetail = _d[1];
    // A real app passes the router from its framework, such as Next's useRouter(), and reads the open message from its
    // address, so it can be shared and reloaded. Here both set the open message.
    var router = {
        push: function (url) { var _a; return setOpenId((_a = url.split('/').pop()) !== null && _a !== void 0 ? _a : first[0].id); },
        replace: function (url) { var _a; return setOpenId((_a = url.split('/').pop()) !== null && _a !== void 0 ? _a : first[0].id); },
    };
    var message = (_a = messages.find(function (m) { return m.id === openId; })) !== null && _a !== void 0 ? _a : messages[0];
    var unread = messages.filter(function (m) { return !m.read; }).length;
    function toggle(id) {
        setMessages(function (list) { return list.map(function (m) { return (m.id === id ? __assign(__assign({}, m), { read: !m.read }) : m); }); });
    }
    // From md, Up and Down open the next message and focus follows. On a phone they move focus, and Enter opens.
    var list = (<ItemList id="admin-inbox-split" aria-label="Messages" items={messages.map(function (m) { return ({
            id: m.id,
            label: m.from,
            secondLabel: m.subject,
            tag: m.read ? undefined : { label: 'Unread', color: 'info' },
        }); })} selectedId={message.id} onSelect={function (id, how) {
            // A move with the arrows replaces the address, so Back leaves the list instead of stepping through every message.
            // With `href` rows, the link itself pushes on a click, so call only `replace`, on a keyboard move.
            if (how === 'keyboard')
                router.replace("/admin/messages/".concat(id));
            else
                router.push("/admin/messages/".concat(id));
            setShowDetail(true);
        }}/>);
    return (<PageShell>
      <Stack gap="xlarge">
        <PageHeader level={1} title="Messages" lede={"".concat(unread, " of ").concat(messages.length, " unread")}/>
        <SettingsLayout navWidth="wide" nav={list} showContent={showDetail} back={<Button size="small" type="tertiary" state="enabled" decoIcon="ChevronLeft" label="Back to Messages" onClickButton={function () { return setShowDetail(false); }}/>}>
          <Stack gap="small">
            <Heading level={2} size="h6">{message.subject}</Heading>
            <Paragraph tone="secondary" size="body2" measure="none">{message.from}, {message.date}</Paragraph>
          </Stack>
          <Stack gap="medium">
            {message.body.map(function (paragraph) { return (<Paragraph key={paragraph} measure="none">{paragraph}</Paragraph>); })}
          </Stack>
          <Cluster>
            <Button size="medium" type="secondary" state="enabled" decoIcon="CircleCheck" label={message.read ? 'Mark as Unread' : 'Mark as Read'} onClickButton={function () { return toggle(message.id); }}/>
          </Cluster>
        </SettingsLayout>
      </Stack>
    </PageShell>);
}
