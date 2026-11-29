'use client';
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { useEffect, useRef, useState } from 'react';
import AppShell from '../../components/appShell';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import TitleBar from '../../components/titleBar';
import Button from '../../components/button';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import Line from '../../components/line';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import EmptyBox from '../../components/emptyBox';
import Tag from '../../components/tag';
import { Cluster, Stack } from '../../components/layout';
// A real app reads these from the session.
var me = 'Dana Lee';
var agentName = 'Acme Agent';
var workspaces = ['Acme Design', 'Acme Engineering', 'Acme Marketing'];
var all = "All ".concat(workspaces.length, " Workspaces");
// Four things to ask at most, in plain words. Each one fills the Composer, where the person can change it.
var starters = [
    'What changed in my workspaces this week?',
    'What is still open on the launch?',
    'Who is working on the pricing page?',
    'What did we decide about the press kit?',
];
// The places. A real app lets each link go to its page.
var sidebar = (<Navigation aria-label="Main">
    {[
        ['Home', 'House', '/'],
        ['Ask', 'MessageCircle', '/ask'],
        ['Docs', 'BookOpen', '/docs'],
    ].map(function (_a) {
        var label = _a[0], icon = _a[1], href = _a[2];
        return (<MenuItem key={href} size="small" label={label} iconName={icon} href={href} isSelected={href === '/ask'} aria-current={href === '/ask' ? 'page' : undefined} onClick={function (event) { return event.preventDefault(); }}/>);
    })}
  </Navigation>);
export default function AskPageFirstVisit() {
    var _a = useState(false), navOpen = _a[0], setNavOpen = _a[1];
    // null means every workspace.
    var _b = useState(null), scope = _b[0], setScope = _b[1];
    var _c = useState(null), anchor = _c[0], setAnchor = _c[1];
    var _d = useState(false), open = _d[0], setOpen = _d[1];
    var _e = useState([]), thread = _e[0], setThread = _e[1];
    var _f = useState(''), text = _f[0], setText = _f[1];
    // Set when a starter fills the field; the effect below focuses it with the caret at the end.
    var _g = useState(0), filled = _g[0], setFilled = _g[1];
    var field = useRef(null);
    var label = scope !== null && scope !== void 0 ? scope : all;
    useEffect(function () {
        if (!filled || !field.current)
            return;
        var end = field.current.value.length;
        field.current.focus();
        field.current.setSelectionRange(end, end);
    }, [filled]);
    function choose(next) {
        setScope(next);
        setOpen(false);
    }
    // Fills the field and does not send: the person can change it first.
    function fillWith(starter) {
        setText(starter);
        setFilled(function (n) { return n + 1; });
    }
    function send() {
        // A real app sends the question to the agent here and shows it at once. The agent's progress row follows,
        // with Stop, then the answer with its sources. The 'answered' example shows both.
        setThread(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: "m".concat(rows.length + 1), from: me, at: new Date('2026-11-16T14:40:00Z'), text: text.trim() }], false); });
        setText('');
    }
    return (<AppShell title="Ask" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Stack gap="large">
        <TitleBar title="Ask" actions={
        // The label is the scope. The chevron says it opens a menu.
        <Button size="small" type="tertiary" state={open ? 'selected' : 'enabled'} label={label} actionIcon="ChevronDown" aria-label={"".concat(label, ", change where ").concat(agentName, " looks")} aria-haspopup="menu" aria-expanded={open} onClickButton={function (e) {
                setAnchor(e.currentTarget);
                setOpen(function (o) { return !o; });
            }}/>}/>
        {thread.length === 0 ? (<EmptyBox size="large" icon="MessageCircle" text="Ask anything about your work" secondText={"".concat(agentName, " answers from your docs, chats and tasks, and shows where each answer came from.")} action={<Cluster gap="small">
                {starters.map(function (s) { return (<Tag key={s} variant="contained" size="small" label={s} toggle={false} onClick={function () { return fillWith(s); }}/>); })}
              </Cluster>}/>) : (
        // A real app gives the list that holds the rows role="log".
        <Stack gap="small">
            {thread.map(function (m) { return (<Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>}>
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>); })}
          </Stack>)}
        <Stack gap="small">
          {/* Where the agent looks, said above the box it is asked in. */}
          <Paragraph size="body2" tone="secondary" measure="none">
            {scope ? "".concat(agentName, " looks in the docs, chats and tasks of ").concat(scope, ".") : "".concat(agentName, " looks in the docs, chats and tasks of all ").concat(workspaces.length, " of your workspaces.")}
          </Paragraph>
          <Composer ref={field} id="ask-page-first-visit-question" aria-label={"Ask ".concat(agentName)} placeholder={"Ask ".concat(agentName)} value={text} onChange={setText} onSubmit={send}/>
        </Stack>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label={"Where ".concat(agentName, " looks")} width={220}>
          <MenuItem size="small" label={all} isSelected={scope === null} role="menuitemradio" onClick={function () { return choose(null); }}/>
          <Line />
          {workspaces.map(function (w) { return (<MenuItem key={w} size="small" label={w} isSelected={scope === w} role="menuitemradio" onClick={function () { return choose(w); }}/>); })}
        </Menu>
      </Popover>
    </AppShell>);
}
