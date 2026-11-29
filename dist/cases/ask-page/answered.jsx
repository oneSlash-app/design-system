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
import { BookOpen, Bot, ListChecks, MessageSquare, Plug } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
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
import Tag from '../../components/tag';
import Paragraph from '../../components/paragraph';
import SourceCard from '../../components/sourceCard';
import Composer from '../../components/composer';
import { Cluster, Grid, Stack } from '../../components/layout';
// A real app reads these from the session.
var me = 'Dana Lee';
var agentName = 'Acme Agent';
var workspaces = ['Acme Design', 'Acme Engineering', 'Acme Marketing'];
var all = "All ".concat(workspaces.length, " Workspaces");
var question = { from: me, at: new Date('2026-11-16T14:40:00Z'), text: 'Who owns the press kit for the launch?' };
var answeredAt = new Date('2026-11-16T14:41:00Z');
var answer = 'Mia Park owns the press kit. Ben Carter handed it to her in #launch on Nov 12, 2026, and the launch plan lists her as its owner. It is due Nov 19, 2026.';
var kinds = {
    chat: { label: 'Chat', icon: MessageSquare },
    docs: { label: 'Docs', icon: BookOpen },
    tasks: { label: 'Tasks', icon: ListChecks },
};
// Each card links to the thing it read.
var sources = [
    { kind: 'chat', title: 'Press kit hand-off', where: 'Acme Marketing · #launch · Nov 12', href: '/chat/launch/m-2210' },
    { kind: 'docs', title: 'Launch plan', where: 'Acme Marketing', href: '/docs/launch-plan' },
    { kind: 'tasks', title: 'Write the press kit', where: 'Acme Design · Due Nov 19', href: '/tasks/press-kit' },
];
// 'From Chat · Docs · Tasks': each kind once, in the order it first appears.
var kindsTag = "From ".concat(sources.map(function (s) { return kinds[s.kind].label; }).filter(function (l, i, list) { return list.indexOf(l) === i; }).join(' · '));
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
export default function AskPageAnswered() {
    var _a = useState(false), navOpen = _a[0], setNavOpen = _a[1];
    // null means every workspace.
    var _b = useState(null), scope = _b[0], setScope = _b[1];
    var _c = useState(null), anchor = _c[0], setAnchor = _c[1];
    var _d = useState(false), open = _d[0], setOpen = _d[1];
    var _e = useState([]), later = _e[0], setLater = _e[1];
    var _f = useState(''), text = _f[0], setText = _f[1];
    var _g = useState(false), saving = _g[0], setSaving = _g[1];
    var _h = useState(false), saved = _h[0], setSaved = _h[1];
    var openButton = useRef(null);
    var timer = useRef();
    var toastIds = useRef([]);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    var label = scope !== null && scope !== void 0 ? scope : all;
    // On unmount it stops the request and closes every toast it opened.
    useEffect(function () { return function () {
        clearTimeout(timer.current);
        toastIds.current.forEach(function (id) { return dismissToast(id); });
        toastIds.current = [];
    }; }, []);
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    function choose(next) {
        setScope(next);
        setOpen(false);
    }
    // The answer goes to Docs, away from this page, so a toast says where it went.
    // 'Save to Docs' gives way to a link to the new doc, and focus goes to it.
    function saveToDocs() {
        if (saving || saved)
            return;
        setSaving(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () {
            setSaving(false);
            setSaved(true);
            toastIds.current.push(toast({ type: 'success', message: 'Answer saved to Docs.' }));
            focusNext.current = function () { var _a; return (_a = openButton.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
        }, 1200);
    }
    function send() {
        // A real app sends the next question to the agent here and shows it at once. The answer follows, with its sources.
        setLater(function (rows) { return __spreadArray(__spreadArray([], rows, true), [{ id: "m".concat(rows.length + 1), from: me, at: new Date('2026-11-16T14:45:00Z'), text: text.trim() }], false); });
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
        {/* A real app keeps the conversation when the person leaves, and gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message aria-label={question.from} avatar={<UserImage userHandle={question.from} decorative/>} name={question.from} meta={<TimeStamp createdAt={question.at} dateFormat="absolute" data="time"/>}>
            <Paragraph measure="none">{question.text}</Paragraph>
          </Message>
          <Message aria-label={"".concat(agentName, ", agent")} avatar={<UserImage userHandle={agentName} icon={Bot} decorative/>} name={agentName} meta={<>
                <Tag variant="contained" size="small" label="Agent"/>
                <TimeStamp createdAt={answeredAt} dateFormat="absolute" data="time"/>
                <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
              </>} 
    // The sources sit directly under the answer they support.
    footer={<Stack gap="medium">
                <Cluster>
                  <Tag variant="contained" size="small" color="success" icon={Plug} label={kindsTag}/>
                </Cluster>
                <Grid columns={2} gap="medium">
                  {sources.map(function (s) { return (<SourceCard key={s.href} icon={kinds[s.kind].icon} title={s.title} meta={"".concat(kinds[s.kind].label, " \u00B7 ").concat(s.where)} href={s.href}/>); })}
                </Grid>
                <Cluster>
                  {saved ? (<Button ref={openButton} size="small" type="tertiary" state="enabled" label="Open in Docs" decoIcon="FileText" href="/docs/press-kit-owner"/>) : (<Button size="small" type="secondary" state="enabled" label="Save to Docs" decoIcon="BookmarkPlus" loading={saving} onClickButton={saveToDocs}/>)}
                </Cluster>
              </Stack>}>
            <Paragraph measure="none">{answer}</Paragraph>
          </Message>
          {later.map(function (m) { return (<Message key={m.id} aria-label={m.from} avatar={<UserImage userHandle={m.from} decorative/>} name={m.from} meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time"/>}>
              <Paragraph measure="none">{m.text}</Paragraph>
            </Message>); })}
        </Stack>
        <Stack gap="small">
          {/* Where the agent looks, said above the box it is asked in. */}
          <Paragraph size="body2" tone="secondary" measure="none">
            {scope ? "".concat(agentName, " looks in the docs, chats and tasks of ").concat(scope, ".") : "".concat(agentName, " looks in the docs, chats and tasks of all ").concat(workspaces.length, " of your workspaces.")}
          </Paragraph>
          <Composer id="ask-page-answered-question" aria-label={"Ask ".concat(agentName)} placeholder={"Ask ".concat(agentName)} value={text} onChange={setText} onSubmit={send}/>
        </Stack>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label={"Where ".concat(agentName, " looks")} width={220}>
          <MenuItem size="small" label={all} isSelected={scope === null} role="menuitemradio" onClick={function () { return choose(null); }}/>
          <Line />
          {workspaces.map(function (w) { return (<MenuItem key={w} size="small" label={w} isSelected={scope === w} role="menuitemradio" onClick={function () { return choose(w); }}/>); })}
        </Menu>
      </Popover>
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
    </AppShell>);
}
