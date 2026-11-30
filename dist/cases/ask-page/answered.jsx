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
import Markdown from '../../components/markdown';
import SourceCard from '../../components/sourceCard';
import Composer from '../../components/composer';
import StepList from '../../components/stepList';
import { Cluster, Grid, Stack } from '../../components/layout';
// A real app reads these from the session.
var me = 'Dana Lee';
var agentName = 'Acme Agent';
var workspaces = ['Acme Design', 'Acme Engineering', 'Acme Marketing'];
var all = "All ".concat(workspaces.length, " Workspaces");
var question = { from: me, at: new Date('2026-11-16T14:40:00Z'), text: 'Who owns the press kit for the launch?' };
var answeredAt = new Date('2026-11-16T14:41:00Z');
// The agent writes markdown. Markdown sets it in ODS parts, so no mark shows as raw text.
var answer = [
    '**Mia Park** owns the press kit. Here is how it came to her:',
    '',
    '1. Ben Carter handed it to her in #launch on Nov 12, 2026.',
    '2. The [launch plan](https://acme.example/docs/launch-plan) lists her as its owner.',
    '3. It is due Nov 19, 2026.',
].join('\n');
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
    var _e = useState([]), turns = _e[0], setTurns = _e[1];
    var _f = useState(''), text = _f[0], setText = _f[1];
    var _g = useState(false), saving = _g[0], setSaving = _g[1];
    var _h = useState(false), saved = _h[0], setSaved = _h[1];
    var openButton = useRef(null);
    var timer = useRef();
    var run = useRef();
    var tick = useRef();
    var field = useRef(null);
    var toastIds = useRef([]);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    var label = scope !== null && scope !== void 0 ? scope : all;
    // On unmount it stops the request and closes every toast it opened.
    useEffect(function () { return function () {
        clearTimeout(timer.current);
        clearTimeout(run.current);
        clearInterval(tick.current);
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
    var running = turns.some(function (t) { return t.phase === 'running' || t.phase === 'stopping'; });
    // Changes the last turn, the one the agent is working on.
    function setLast(change) {
        setTurns(function (list) { return list.map(function (t, i) { return (i === list.length - 1 ? __assign(__assign({}, t), change) : t); }); });
    }
    function endRun() {
        clearTimeout(run.current);
        clearInterval(tick.current);
    }
    // The question shows at once, and the agent's progress row takes the place of its answer while it works.
    // This run finds nothing in the scope, so its answer says so in one plain sentence and shows no sources.
    function send() {
        if (running)
            return;
        setTurns(function (list) { return __spreadArray(__spreadArray([], list, true), [{ id: "t".concat(list.length + 1), text: text.trim(), scope: scope, phase: 'running', seconds: 0 }], false); });
        setText('');
        tick.current = setInterval(function () { return setTurns(function (list) { return list.map(function (t, i) { return (i === list.length - 1 ? __assign(__assign({}, t), { seconds: t.seconds + 1 }) : t); }); }); }, 1000);
        // Stands in for the agent's run.
        run.current = setTimeout(function () {
            endRun();
            setLast({ phase: 'nothing' });
        }, 3000);
    }
    // Stop asks the server to end the run. The row says it stopped only once the run has ended,
    // then focus goes back to the question box, since Stop is gone.
    function stop() {
        clearTimeout(run.current);
        setLast({ phase: 'stopping' });
        run.current = setTimeout(function () {
            endRun();
            setLast({ phase: 'stopped' });
            focusNext.current = function () { var _a; return (_a = field.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
        }, 1200);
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
            <Markdown id="ask-page-answered-answer" text={answer} size="body2" headingLevel={3}/>
          </Message>
          {turns.map(function (t) {
            var _a;
            var place = (_a = t.scope) !== null && _a !== void 0 ? _a : "all ".concat(workspaces.length, " of your workspaces");
            var working = t.phase === 'running' || t.phase === 'stopping';
            return (<Stack key={t.id} gap="small">
                <Message aria-label={me} avatar={<UserImage userHandle={me} decorative/>} name={me} meta={<TimeStamp createdAt={new Date('2026-11-16T14:45:00Z')} dateFormat="absolute" data="time"/>}>
                  <Paragraph measure="none">{t.text}</Paragraph>
                </Message>
                <Message aria-label={"".concat(agentName, ", agent")} avatar={<UserImage userHandle={agentName} icon={Bot} decorative/>} name={agentName} meta={<>
                      <Tag variant="contained" size="small" label="Agent"/>
                      <TimeStamp createdAt={new Date('2026-11-16T14:45:00Z')} dateFormat="absolute" data="time"/>
                      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
                    </>} 
            // The only Stop, on the row for the whole run. It shows loading while the run is stopping.
            footer={working ? (<Cluster>
                      <Button size="small" type="secondary" state="enabled" label="Stop" loading={t.phase === 'stopping'} onClickButton={stop}/>
                    </Cluster>) : undefined}>
                  {working ? (
                // A real app wraps this part in a polite live region, since StepList has none.
                <Stack gap="medium">
                      <Paragraph size="caption" tone="secondary" measure="none">{"Working for ".concat(t.seconds, " ").concat(t.seconds === 1 ? 'second' : 'seconds')}</Paragraph>
                      <StepList aria-label={"".concat(agentName, "'s steps")} steps={[
                        { label: 'Read your question', status: 'done' },
                        { label: "Looking in the docs, chats and tasks of ".concat(place), status: 'running' },
                    ]}/>
                    </Stack>) : t.phase === 'stopped' ? (<Paragraph measure="none">Stopped. Nothing was changed.</Paragraph>) : (
                // It read nothing it could use, so the answer has no sources section.
                <Paragraph measure="none">{"I found nothing about this in the docs, chats and tasks of ".concat(place, ". Try other words, or change where I look.")}</Paragraph>)}
                </Message>
              </Stack>);
        })}
        </Stack>
        <Stack gap="small">
          {/* Where the agent looks, said above the box it is asked in. */}
          <Paragraph size="body2" tone="secondary" measure="none">
            {scope ? "".concat(agentName, " looks in the docs, chats and tasks of ").concat(scope, ".") : "".concat(agentName, " looks in the docs, chats and tasks of all ").concat(workspaces.length, " of your workspaces.")}
          </Paragraph>
          <Composer ref={field} id="ask-page-answered-question" aria-label={"Ask ".concat(agentName)} placeholder={"Ask ".concat(agentName)} value={text} onChange={setText} onSubmit={send}/>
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
