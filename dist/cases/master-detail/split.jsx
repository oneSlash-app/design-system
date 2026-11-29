'use client';
import { useState } from 'react';
import ItemList from '../../components/itemList';
import { SettingsLayout } from '../../components/settingsSection';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import PageShell from '../../components/pageShell';
import { Cluster, Stack } from '../../components/layout';
var messages = [
    { id: 'launch-plan', from: 'Ben Carter', subject: 'Launch plan is ready', time: '9:12 AM', body: ['The plan is in the shared folder. It covers the announcement, the pricing page and the support hand-off.', 'Can you read the pricing part before noon? Omar Reyes is waiting on it.'] },
    { id: 'new-screens', from: 'Omar Reyes', subject: 'New screens for Friday', time: '8:40 AM', body: ['I added the new home page screens. The sign-up form now sits above the pricing table.', 'Tell me what to change by Thursday.'] },
    { id: 'invoice', from: 'Ben Carter', subject: 'Invoice for October', time: 'Yesterday', body: ['The invoice for October is attached. It includes the three new seats.'] },
    { id: 'offsite', from: 'Omar Reyes', subject: 'Team offsite in March', time: 'Monday', body: ['I found two dates for the offsite. Please say which one works for you.'] },
];
export default function MasterDetailSplit() {
    var _a;
    // One message is always open, the first at the start.
    var _b = useState(messages[0].id), openId = _b[0], setOpenId = _b[1];
    // On a phone the list is the screen until a message is chosen, and Back returns to it.
    var _c = useState(false), showDetail = _c[0], setShowDetail = _c[1];
    // A real app passes the router from its framework, such as Next's useRouter(), and reads the open message from its
    // address, so it can be shared and reloaded. Here both set the open message.
    var router = {
        push: function (url) { var _a; return setOpenId((_a = url.split('/').pop()) !== null && _a !== void 0 ? _a : messages[0].id); },
        replace: function (url) { var _a; return setOpenId((_a = url.split('/').pop()) !== null && _a !== void 0 ? _a : messages[0].id); },
    };
    var message = (_a = messages.find(function (m) { return m.id === openId; })) !== null && _a !== void 0 ? _a : messages[0];
    // From md, Up and Down open the next message and focus follows. On a phone they move focus, and Enter opens.
    var list = (<ItemList id="master-detail-split" aria-label="Messages" items={messages.map(function (m) { return ({ id: m.id, label: m.from, secondLabel: m.subject }); })} selectedId={message.id} onSelect={function (id, how) {
            // A move with the arrows replaces the address, so Back leaves the list instead of stepping through every message.
            // With `href` rows, the link itself pushes on a click, so call only `replace`, on a keyboard move.
            if (how === 'keyboard')
                router.replace("/inbox/".concat(id));
            else
                router.push("/inbox/".concat(id));
            setShowDetail(true);
        }}/>);
    return (<PageShell>
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Inbox</Heading>
        <SettingsLayout navWidth="wide" nav={list} showContent={showDetail} back={<Button size="small" type="tertiary" state="enabled" decoIcon="ChevronLeft" label="Back to Inbox" onClickButton={function () { return setShowDetail(false); }}/>}>
          <Stack gap="small">
            <Heading level={2} size="h6">{message.subject}</Heading>
            <Paragraph tone="secondary" size="body2" measure="none">{message.from}, {message.time}</Paragraph>
          </Stack>
          <Stack gap="medium">
            {message.body.map(function (paragraph) { return (<Paragraph key={paragraph} measure="none">{paragraph}</Paragraph>); })}
          </Stack>
          <Cluster>
            <Button size="medium" type="primary" state="enabled" label="Reply" decoIcon="Reply"/>
          </Cluster>
        </SettingsLayout>
      </Stack>
    </PageShell>);
}
