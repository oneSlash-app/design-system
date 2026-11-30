'use client';
import { useEffect, useRef, useState } from 'react';
import AppShell from '../../components/appShell';
import SidePane from '../../components/sidePane';
import Navigation from '../../components/navigation';
import TitleBar from '../../components/titleBar';
import Tag from '../../components/tag';
import AvatarStack from '../../components/avatarStack';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import List from '../../components/list';
import Modal from '../../components/modal';
import Timeline from '../../components/timeline';
import Paragraph from '../../components/paragraph';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import { Stack } from '../../components/layout';
var task = 'Launch checklist';
// The person who started the task comes first, here and in every list of these people.
var people = [
    { name: 'Ben Carter', role: 'Admin' },
    { name: 'Dana Lee', role: 'Member' },
    { name: 'Omar Reyes', role: 'Member' },
    { name: 'Mia Park', role: 'Member' },
    { name: 'Leo Grant', role: 'Guest' },
    { name: 'Ana Silva', role: 'Guest' },
];
var history = [
    { id: 'h3', title: 'Dana Lee approved the plan', when: 'Nov 16, 2026, 2:52 PM', dateTime: '2026-11-16T14:52', actor: { name: 'Dana Lee' } },
    { id: 'h2', title: 'Acme Agent wrote the plan', when: 'Nov 16, 2026, 2:40 PM', dateTime: '2026-11-16T14:40', actor: { name: 'Acme Agent', agent: true } },
    { id: 'h1', title: 'Ben Carter created the task', when: 'Nov 15, 2026, 4:02 PM', dateTime: '2026-11-15T16:02', actor: { name: 'Ben Carter' } },
];
// The places. A real app lets each link go to its page.
var sidebar = (<Navigation aria-label="Main">
    <MenuItem size="small" label="Tasks" iconName="ListChecks" href="/tasks" isSelected aria-current="page" onClick={function (event) { return event.preventDefault(); }}/>
  </Navigation>);
export default function TaskHeaderAgentSetsStatus() {
    var _a = useState(false), navOpen = _a[0], setNavOpen = _a[1];
    var _b = useState(null), peopleAnchor = _b[0], setPeopleAnchor = _b[1];
    // Which More button opened the menu: on a phone the menu also holds History. It stays set while the menu fades out.
    var _c = useState('wide'), moreFrom = _c[0], setMoreFrom = _c[1];
    var _d = useState(null), moreAnchor = _d[0], setMoreAnchor = _d[1];
    var _e = useState(false), moreOpen = _e[0], setMoreOpen = _e[1];
    // One pane at a time. Opening another replaces it.
    var _f = useState(null), pane = _f[0], setPane = _f[1];
    var _g = useState(false), confirming = _g[0], setConfirming = _g[1];
    var _h = useState(false), deleting = _h[0], setDeleting = _h[1];
    var paneRef = useRef(null);
    var moreButtons = useRef({ wide: null, phone: null });
    var timer = useRef();
    var toastIds = useRef([]);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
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
    // Pressed again while its pane is open, the button brings the pane forward instead of opening a second one.
    function togglePane(id) {
        var _a;
        if (pane === id)
            (_a = paneRef.current) === null || _a === void 0 ? void 0 : _a.focus();
        else
            setPane(id);
    }
    function openMore(from, el) {
        if (moreOpen && moreFrom === from) {
            setMoreOpen(false);
            return;
        }
        setMoreFrom(from);
        setMoreAnchor(el);
        setMoreOpen(true);
    }
    // Every item closes the menu. The Popover gives focus back to More.
    function choose(action) {
        setMoreOpen(false);
        action();
    }
    // The Modal opens while the menu fades, so it cannot take focus back from the menu item: 'Cancel' sends it to More.
    function keepTask() {
        if (deleting)
            return;
        setConfirming(false);
        focusNext.current = function () { var _a; return (_a = moreButtons.current[moreFrom]) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); };
    }
    function confirmDelete() {
        if (deleting)
            return;
        setDeleting(true);
        // Stands in for the request to the server. A real app then goes back to the task list.
        timer.current = setTimeout(function () {
            setDeleting(false);
            setConfirming(false);
            toastIds.current.push(toast({ type: 'success', message: "".concat(task, " deleted.") }));
        }, 1200);
    }
    var paneButton = function (id) { return (<Tooltip title={id === 'plan' ? 'Plan' : 'History'}>
      <IconButton color="iconOnly" state={pane === id ? 'selected' : 'enabled'} size="medium" iconName={id === 'plan' ? 'FileText' : 'History'} ariaLabel={id === 'plan' ? "Show the plan for ".concat(task) : "Show the history of ".concat(task)} aria-expanded={pane === id} onClick={function () { return togglePane(id); }}/>
    </Tooltip>); };
    var more = function (from) { return (<Tooltip title="More">
      <IconButton ref={function (el) { moreButtons.current[from] = el; }} color="iconOnly" state={moreOpen && moreFrom === from ? 'selected' : 'enabled'} size="medium" iconName="Ellipsis" ariaLabel={"More actions for ".concat(task)} aria-haspopup="menu" aria-expanded={moreOpen && moreFrom === from} onClick={function (e) { return openMore(from, e.currentTarget); }}/>
    </Tooltip>); };
    return (<AppShell title="Tasks" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar} pane={pane && (<SidePane key={pane} ref={paneRef} title={pane === 'plan' ? 'Plan' : 'History'} onClose={function () { return setPane(null); }}>
            {pane === 'plan' ? (<Stack gap="medium">
                <Paragraph measure="none">Ship the new home page on Nov 20, 2026. Omar Reyes writes the copy and Mia Park checks the screens.</Paragraph>
                <Paragraph tone="secondary" size="body2" measure="none">Written by Acme Agent, Nov 16, 2026, 2:40 PM</Paragraph>
              </Stack>) : (<Timeline id="task-header-agent-history" aria-label="History" items={history}/>)}
          </SidePane>)}>
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <TitleBar title={task} meta={<>
              {/* Acme Agent and the checks set the state. People read it here and do not change it. */}
              <Tag variant="dot" size="small" label="In progress"/>
              <AvatarStack people={people} aria-label={"Show the ".concat(people.length, " people on ").concat(task)} aria-haspopup="dialog" aria-expanded={peopleAnchor !== null} onClick={function (event) { return setPeopleAnchor(peopleAnchor ? null : event.currentTarget); }}/>
              Due Nov 20, 2026
            </>} actions={<>
              {paneButton('plan')}
              {paneButton('history')}
              {more('wide')}
            </>} phoneActions={<>
              {paneButton('plan')}
              {more('phone')}
            </>}/>
        <Paragraph tone="secondary" measure="none">Acme Agent sets the status as the work moves. It is updating the home page, and Omar Reyes is writing the copy.</Paragraph>
      </Stack>
      <Popover id="task-header-agent-people" open={peopleAnchor !== null} anchorEl={peopleAnchor} onClose={function () { return setPeopleAnchor(null); }} returnFocus aria-label={"People on ".concat(task)}>
        <List items={people.map(function (p) { return "".concat(p.name, ", ").concat(p.role); })}/>
      </Popover>
      <Popover id="task-header-agent-more" open={moreOpen} anchorEl={moreAnchor} onClose={function () { return setMoreOpen(false); }} returnFocus>
        <Menu navigable aria-label={"Actions for ".concat(task)} width={200}>
          {moreFrom === 'phone' && (<>
              <MenuItem size="small" iconName="History" label="History" onClick={function () { return choose(function () { return togglePane('history'); }); }}/>
              <Line />
            </>)}
          {/* A real app opens the Rename Modal of the case 'Rename', and archives the task with a toast. */}
          <MenuItem size="small" iconName="Pencil" label="Rename" onClick={function () { return choose(function () { }); }}/>
          <MenuItem size="small" iconName="Archive" label="Archive" onClick={function () { return choose(function () { }); }}/>
          <Line />
          {/* Delete is last, and danger. */}
          <MenuItem size="small" color="danger" iconName="Trash2" label="Delete Task" onClick={function () { return choose(function () { return setConfirming(true); }); }}/>
        </Menu>
      </Popover>
      {/* The task is a page, not a row in a list, so the confirm is a small Modal, as the case 'Delete confirm' says. */}
      <Modal isOpen={confirming} size="small" title="Delete Task" onClose={keepTask} actions={<>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={keepTask}/>
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={confirmDelete}/>
          </>}>
        <Paragraph measure="none">This deletes &apos;{task}&apos;, its plan and its history.</Paragraph>
      </Modal>
    </AppShell>);
}
