# Task header

A task page shows its name, its state, who is on it and when it is due, with the panes and actions for it.

For: an app

## Do

- Follow the case 'Page header with actions': `TitleBar` with the task's name as the one level 1 heading.
- Put the state, the people and the due date in the `meta` line under the title: a `Tag variant="dot" size="small"` such as 'In progress', an `AvatarStack`, then 'Due Nov 20, 2026'.
- Write the state in sentence case, as the case 'Status in a row' says: 'In progress', not 'IN PROGRESS'.
- Show the people as the case 'People on an item' says: one `AvatarStack` that opens a list of every name and role.
- Let people change the state from a secondary small Button that names it: 'Status: In Progress'. Give it `aria-haspopup="menu"` and `aria-expanded`. A row keeps the change in its More menu, as the case 'Status in a row' says. A task page has room for the Button.
- Open `<Popover returnFocus>` around `<Menu navigable aria-label="Task status">` from that Button, with the current state `isSelected`.
- Show a new state in the `meta` Tag and on the Button at once, and close the menu. Focus goes back to the Button.
- Show the Tag alone when the agent or a check sets the state. Say who sets it near the header, such as 'Acme Agent sets the status as the work moves.'
- Open the plan and the history as panes, as the case 'Side pane' says: an `IconButton` each, with `aria-expanded` and `state="selected"` while its pane is open.
- Name each pane button for its pane and the task: 'Show the plan for Launch checklist'.
- Put a More menu last, as the case 'More menu' says: 'More actions for Launch checklist' with Rename and Archive, then a `Line` and a danger 'Delete Task'.
- Confirm 'Delete Task' in a small Modal, as the case 'Delete confirm' says: 'Delete Task', 'Cancel', then a danger 'Delete'.
- Pass `phoneActions` with the Plan button and More when the row holds only icon buttons. Below `md` the History button folds into More, first and before a `Line`.
- Pass `actionsBelow` instead when the row holds the status Button. It is too wide to sit beside the title on a phone, so below `md` the actions take their own line under it.

## Don't

- Do not make the status Tag a button. A state people change opens from its own Button.
- Do not put a `Tooltip` on each face. Use the stack and its list.
- Do not put Delete in the row as an icon button. It goes last in the More menu.
- Do not write the state in the Tag in upper case or Title Case. The Button and the menu items use Title Case: 'Status: In Progress'.
- Do not use a small heading size for the task name. It is the page's level 1 heading in `TitleBar`.

## Option: People change the status

Use when: People move the task through its states.

Uses: `AppShell`, `AvatarStack`, `Button`, `IconButton`, `Line`, `List`, `Menu`, `MenuItem`, `Modal`, `Navigation`, `Paragraph`, `Popover`, `SidePane`, `Stack`, `Tag`, `Timeline`, `TitleBar`, `Toaster`, `Tooltip`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Archive, Ellipsis, FileText, History as HistoryIcon, ListChecks, Pencil, Trash2 } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import SidePane, { type SidePaneHandle } from 'oneslash-design-system/components/sidePane';
import Navigation from 'oneslash-design-system/components/navigation';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Tag from 'oneslash-design-system/components/tag';
import AvatarStack from 'oneslash-design-system/components/avatarStack';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import List from 'oneslash-design-system/components/list';
import Modal from 'oneslash-design-system/components/modal';
import Timeline from 'oneslash-design-system/components/timeline';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import { Stack } from 'oneslash-design-system/components/layout';

type PaneId = 'plan' | 'history';
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const task = 'Launch checklist';

// A Button and a menu item say the state in Title Case. The Tag says it in sentence case.
const statuses = [
  { id: 'to-do', label: 'To Do', tag: 'To do' },
  { id: 'in-progress', label: 'In Progress', tag: 'In progress' },
  { id: 'in-review', label: 'In Review', tag: 'In review' },
  { id: 'done', label: 'Done', tag: 'Done' },
];

// The person who started the task comes first, here and in every list of these people.
const people = [
  { name: 'Ben Carter', role: 'Admin' },
  { name: 'Dana Lee', role: 'Member' },
  { name: 'Omar Reyes', role: 'Member' },
  { name: 'Mia Park', role: 'Member' },
  { name: 'Leo Grant', role: 'Guest' },
  { name: 'Ana Silva', role: 'Guest' },
];

const history = [
  { id: 'h3', title: 'Dana Lee approved the plan', when: 'Nov 16, 2026, 2:52 PM', dateTime: '2026-11-16T14:52', actor: { name: 'Dana Lee' } },
  { id: 'h2', title: 'Acme Agent wrote the plan', when: 'Nov 16, 2026, 2:40 PM', dateTime: '2026-11-16T14:40', actor: { name: 'Acme Agent', agent: true } },
  { id: 'h1', title: 'Ben Carter created the task', when: 'Nov 15, 2026, 4:02 PM', dateTime: '2026-11-15T16:02', actor: { name: 'Ben Carter' } },
];

// The places. A real app lets each link go to its page.
const sidebar = (
  <Navigation aria-label="Main">
    <MenuItem
      size="small"
      label="Tasks"
      icon={ListChecks}
      href="/tasks"
      isSelected
      aria-current="page"
      onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
    />
  </Navigation>
);

export default function TaskHeaderPeopleChangeStatus() {
  const [navOpen, setNavOpen] = useState(false);
  const [status, setStatus] = useState('in-progress');
  const [statusAnchor, setStatusAnchor] = useState<HTMLElement | null>(null);
  const [peopleAnchor, setPeopleAnchor] = useState<HTMLElement | null>(null);
  const [moreAnchor, setMoreAnchor] = useState<HTMLElement | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  // One pane at a time. Opening another replaces it.
  const [pane, setPane] = useState<PaneId | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const paneRef = useRef<SidePaneHandle>(null);
  const moreButton = useRef<Focusable>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops the request and closes every toast it opened.
  useEffect(() => () => {
    clearTimeout(timer.current);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const current = statuses.find((s) => s.id === status) ?? statuses[0];

  // The new state shows in the Tag and on the Button at once. The Popover gives focus back to the Button.
  function chooseStatus(id: string) {
    setStatusAnchor(null);
    // A real app sends the new state to the server here.
    setStatus(id);
  }

  // Pressed again while its pane is open, the button brings the pane forward instead of opening a second one.
  function togglePane(id: PaneId) {
    if (pane === id) paneRef.current?.focus();
    else setPane(id);
  }

  function openMore(el: HTMLElement) {
    setMoreAnchor(el);
    setMoreOpen((o) => !o);
  }

  // Every item closes the menu. The Popover gives focus back to More.
  function choose(action: () => void) {
    setMoreOpen(false);
    action();
  }

  // The Modal opens while the menu fades, so it cannot take focus back from the menu item: 'Cancel' sends it to More.
  function keepTask() {
    if (deleting) return;
    setConfirming(false);
    focusNext.current = () => moreButton.current?.focus({ preventScroll: true });
  }

  function confirmDelete() {
    if (deleting) return;
    setDeleting(true);
    // Stands in for the request to the server. A real app then goes back to the task list.
    timer.current = setTimeout(() => {
      setDeleting(false);
      setConfirming(false);
      toastIds.current.push(toast({ type: 'success', message: `${task} deleted.` }));
    }, 1200);
  }

  const statusButton = (
    <Button
      size="small"
      type="secondary"
      state="enabled"
      label={`Status: ${current.label}`}
      aria-haspopup="menu"
      aria-expanded={statusAnchor !== null}
      onClickButton={(e: { currentTarget: HTMLElement }) => setStatusAnchor(statusAnchor ? null : e.currentTarget)}
    />
  );

  const paneButton = (id: PaneId) => (
    <Tooltip title={id === 'plan' ? 'Plan' : 'History'}>
      <IconButton
        color="iconOnly"
        state={pane === id ? 'selected' : 'enabled'}
        size="medium"
        icon={id === 'plan' ? FileText : HistoryIcon}
        ariaLabel={id === 'plan' ? `Show the plan for ${task}` : `Show the history of ${task}`}
        aria-expanded={pane === id}
        onClick={() => togglePane(id)}
      />
    </Tooltip>
  );

  const more = (
    <Tooltip title="More">
      <IconButton
        ref={moreButton}
        color="iconOnly"
        state={moreOpen ? 'selected' : 'enabled'}
        size="medium"
        icon={Ellipsis}
        ariaLabel={`More actions for ${task}`}
        aria-haspopup="menu"
        aria-expanded={moreOpen}
        onClick={(e: { currentTarget: HTMLElement }) => openMore(e.currentTarget)}
      />
    </Tooltip>
  );

  return (
    <AppShell
      title="Tasks"
      navOpen={navOpen}
      onNavOpenChange={setNavOpen}
      sidebar={sidebar}
      pane={
        pane && (
          <SidePane key={pane} ref={paneRef} title={pane === 'plan' ? 'Plan' : 'History'} onClose={() => setPane(null)}>
            {pane === 'plan' ? (
              <Stack gap="medium">
                <Paragraph measure="none">Ship the new home page on Nov 20, 2026. Omar Reyes writes the copy and Mia Park checks the screens.</Paragraph>
                <Paragraph tone="secondary" size="body2" measure="none">Written by Acme Agent, Nov 16, 2026, 2:40 PM</Paragraph>
              </Stack>
            ) : (
              <Timeline id="task-header-history" aria-label="History" items={history} />
            )}
          </SidePane>
        )
      }
    >
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <TitleBar
          title={task}
          meta={
            <>
              <Tag variant="dot" size="small" label={current.tag} />
              <AvatarStack
                people={people}
                aria-label={`Show the ${people.length} people on ${task}`}
                aria-haspopup="dialog"
                aria-expanded={peopleAnchor !== null}
                onClick={(event) => setPeopleAnchor(peopleAnchor ? null : event.currentTarget)}
              />
              Due Nov 20, 2026
            </>
          }
          // The status Button is too wide to sit beside the title on a phone, so below md the actions take their own line.
          actions={
            <>
              {statusButton}
              {paneButton('plan')}
              {paneButton('history')}
              {more}
            </>
          }
          actionsBelow
        />
        <Paragraph tone="secondary" measure="none">Acme Agent is updating the home page. Omar Reyes is writing the copy.</Paragraph>
      </Stack>
      <Popover id="task-header-status" open={statusAnchor !== null} anchorEl={statusAnchor} onClose={() => setStatusAnchor(null)} returnFocus>
        <Menu navigable aria-label="Task status" width={200}>
          {statuses.map((s) => (
            <MenuItem key={s.id} size="small" label={s.label} isSelected={s.id === status} onClick={() => chooseStatus(s.id)} />
          ))}
        </Menu>
      </Popover>
      <Popover id="task-header-people" open={peopleAnchor !== null} anchorEl={peopleAnchor} onClose={() => setPeopleAnchor(null)} returnFocus aria-label={`People on ${task}`}>
        <List items={people.map((p) => `${p.name}, ${p.role}`)} />
      </Popover>
      <Popover id="task-header-more" open={moreOpen} anchorEl={moreAnchor} onClose={() => setMoreOpen(false)} returnFocus>
        <Menu navigable aria-label={`Actions for ${task}`} width={200}>
          {/* A real app opens the Rename Modal of the case 'Rename', and archives the task with a toast. */}
          <MenuItem size="small" icon={Pencil} label="Rename" onClick={() => choose(() => {})} />
          <MenuItem size="small" icon={Archive} label="Archive" onClick={() => choose(() => {})} />
          <Line />
          {/* Delete is last, and danger. */}
          <MenuItem size="small" color="danger" icon={Trash2} label="Delete Task" onClick={() => choose(() => setConfirming(true))} />
        </Menu>
      </Popover>
      {/* The task is a page, not a row in a list, so the confirm is a small Modal, as the case 'Delete confirm' says. */}
      <Modal
        isOpen={confirming}
        size="small"
        title="Delete Task"
        onClose={keepTask}
        actions={
          <>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={keepTask} />
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={confirmDelete} />
          </>
        }
      >
        <Paragraph measure="none">This deletes &apos;{task}&apos;, its plan and its history.</Paragraph>
      </Modal>
    </AppShell>
  );
}
```

## Option: The agent sets the status

Use when: The agent or a check sets the state, and people only read it.

Uses: `AppShell`, `AvatarStack`, `Button`, `IconButton`, `Line`, `List`, `Menu`, `MenuItem`, `Modal`, `Navigation`, `Paragraph`, `Popover`, `SidePane`, `Stack`, `Tag`, `Timeline`, `TitleBar`, `Toaster`, `Tooltip`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Archive, Ellipsis, FileText, History as HistoryIcon, ListChecks, Pencil, Trash2 } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import SidePane, { type SidePaneHandle } from 'oneslash-design-system/components/sidePane';
import Navigation from 'oneslash-design-system/components/navigation';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Tag from 'oneslash-design-system/components/tag';
import AvatarStack from 'oneslash-design-system/components/avatarStack';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import List from 'oneslash-design-system/components/list';
import Modal from 'oneslash-design-system/components/modal';
import Timeline from 'oneslash-design-system/components/timeline';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import { Stack } from 'oneslash-design-system/components/layout';

type PaneId = 'plan' | 'history';
type Width = 'wide' | 'phone';
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const task = 'Launch checklist';

// The person who started the task comes first, here and in every list of these people.
const people = [
  { name: 'Ben Carter', role: 'Admin' },
  { name: 'Dana Lee', role: 'Member' },
  { name: 'Omar Reyes', role: 'Member' },
  { name: 'Mia Park', role: 'Member' },
  { name: 'Leo Grant', role: 'Guest' },
  { name: 'Ana Silva', role: 'Guest' },
];

const history = [
  { id: 'h3', title: 'Dana Lee approved the plan', when: 'Nov 16, 2026, 2:52 PM', dateTime: '2026-11-16T14:52', actor: { name: 'Dana Lee' } },
  { id: 'h2', title: 'Acme Agent wrote the plan', when: 'Nov 16, 2026, 2:40 PM', dateTime: '2026-11-16T14:40', actor: { name: 'Acme Agent', agent: true } },
  { id: 'h1', title: 'Ben Carter created the task', when: 'Nov 15, 2026, 4:02 PM', dateTime: '2026-11-15T16:02', actor: { name: 'Ben Carter' } },
];

// The places. A real app lets each link go to its page.
const sidebar = (
  <Navigation aria-label="Main">
    <MenuItem
      size="small"
      label="Tasks"
      icon={ListChecks}
      href="/tasks"
      isSelected
      aria-current="page"
      onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
    />
  </Navigation>
);

export default function TaskHeaderAgentSetsStatus() {
  const [navOpen, setNavOpen] = useState(false);
  const [peopleAnchor, setPeopleAnchor] = useState<HTMLElement | null>(null);
  // Which More button opened the menu: on a phone the menu also holds History. It stays set while the menu fades out.
  const [moreFrom, setMoreFrom] = useState<Width>('wide');
  const [moreAnchor, setMoreAnchor] = useState<HTMLElement | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  // One pane at a time. Opening another replaces it.
  const [pane, setPane] = useState<PaneId | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const paneRef = useRef<SidePaneHandle>(null);
  const moreButtons = useRef<Record<Width, Focusable>>({ wide: null, phone: null });
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops the request and closes every toast it opened.
  useEffect(() => () => {
    clearTimeout(timer.current);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Pressed again while its pane is open, the button brings the pane forward instead of opening a second one.
  function togglePane(id: PaneId) {
    if (pane === id) paneRef.current?.focus();
    else setPane(id);
  }

  function openMore(from: Width, el: HTMLElement) {
    if (moreOpen && moreFrom === from) {
      setMoreOpen(false);
      return;
    }
    setMoreFrom(from);
    setMoreAnchor(el);
    setMoreOpen(true);
  }

  // Every item closes the menu. The Popover gives focus back to More.
  function choose(action: () => void) {
    setMoreOpen(false);
    action();
  }

  // The Modal opens while the menu fades, so it cannot take focus back from the menu item: 'Cancel' sends it to More.
  function keepTask() {
    if (deleting) return;
    setConfirming(false);
    focusNext.current = () => moreButtons.current[moreFrom]?.focus({ preventScroll: true });
  }

  function confirmDelete() {
    if (deleting) return;
    setDeleting(true);
    // Stands in for the request to the server. A real app then goes back to the task list.
    timer.current = setTimeout(() => {
      setDeleting(false);
      setConfirming(false);
      toastIds.current.push(toast({ type: 'success', message: `${task} deleted.` }));
    }, 1200);
  }

  const paneButton = (id: PaneId) => (
    <Tooltip title={id === 'plan' ? 'Plan' : 'History'}>
      <IconButton
        color="iconOnly"
        state={pane === id ? 'selected' : 'enabled'}
        size="medium"
        icon={id === 'plan' ? FileText : HistoryIcon}
        ariaLabel={id === 'plan' ? `Show the plan for ${task}` : `Show the history of ${task}`}
        aria-expanded={pane === id}
        onClick={() => togglePane(id)}
      />
    </Tooltip>
  );

  const more = (from: Width) => (
    <Tooltip title="More">
      <IconButton
        ref={(el) => { moreButtons.current[from] = el; }}
        color="iconOnly"
        state={moreOpen && moreFrom === from ? 'selected' : 'enabled'}
        size="medium"
        icon={Ellipsis}
        ariaLabel={`More actions for ${task}`}
        aria-haspopup="menu"
        aria-expanded={moreOpen && moreFrom === from}
        onClick={(e: { currentTarget: HTMLElement }) => openMore(from, e.currentTarget)}
      />
    </Tooltip>
  );

  return (
    <AppShell
      title="Tasks"
      navOpen={navOpen}
      onNavOpenChange={setNavOpen}
      sidebar={sidebar}
      pane={
        pane && (
          <SidePane key={pane} ref={paneRef} title={pane === 'plan' ? 'Plan' : 'History'} onClose={() => setPane(null)}>
            {pane === 'plan' ? (
              <Stack gap="medium">
                <Paragraph measure="none">Ship the new home page on Nov 20, 2026. Omar Reyes writes the copy and Mia Park checks the screens.</Paragraph>
                <Paragraph tone="secondary" size="body2" measure="none">Written by Acme Agent, Nov 16, 2026, 2:40 PM</Paragraph>
              </Stack>
            ) : (
              <Timeline id="task-header-agent-history" aria-label="History" items={history} />
            )}
          </SidePane>
        )
      }
    >
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <TitleBar
          title={task}
          meta={
            <>
              {/* Acme Agent and the checks set the state. People read it here and do not change it. */}
              <Tag variant="dot" size="small" label="In progress" />
              <AvatarStack
                people={people}
                aria-label={`Show the ${people.length} people on ${task}`}
                aria-haspopup="dialog"
                aria-expanded={peopleAnchor !== null}
                onClick={(event) => setPeopleAnchor(peopleAnchor ? null : event.currentTarget)}
              />
              Due Nov 20, 2026
            </>
          }
          actions={
            <>
              {paneButton('plan')}
              {paneButton('history')}
              {more('wide')}
            </>
          }
          phoneActions={
            <>
              {paneButton('plan')}
              {more('phone')}
            </>
          }
        />
        <Paragraph tone="secondary" measure="none">Acme Agent sets the status as the work moves. It is updating the home page, and Omar Reyes is writing the copy.</Paragraph>
      </Stack>
      <Popover id="task-header-agent-people" open={peopleAnchor !== null} anchorEl={peopleAnchor} onClose={() => setPeopleAnchor(null)} returnFocus aria-label={`People on ${task}`}>
        <List items={people.map((p) => `${p.name}, ${p.role}`)} />
      </Popover>
      <Popover id="task-header-agent-more" open={moreOpen} anchorEl={moreAnchor} onClose={() => setMoreOpen(false)} returnFocus>
        <Menu navigable aria-label={`Actions for ${task}`} width={200}>
          {moreFrom === 'phone' && (
            <>
              <MenuItem size="small" icon={HistoryIcon} label="History" onClick={() => choose(() => togglePane('history'))} />
              <Line />
            </>
          )}
          {/* A real app opens the Rename Modal of the case 'Rename', and archives the task with a toast. */}
          <MenuItem size="small" icon={Pencil} label="Rename" onClick={() => choose(() => {})} />
          <MenuItem size="small" icon={Archive} label="Archive" onClick={() => choose(() => {})} />
          <Line />
          {/* Delete is last, and danger. */}
          <MenuItem size="small" color="danger" icon={Trash2} label="Delete Task" onClick={() => choose(() => setConfirming(true))} />
        </Menu>
      </Popover>
      {/* The task is a page, not a row in a list, so the confirm is a small Modal, as the case 'Delete confirm' says. */}
      <Modal
        isOpen={confirming}
        size="small"
        title="Delete Task"
        onClose={keepTask}
        actions={
          <>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={keepTask} />
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={confirmDelete} />
          </>
        }
      >
        <Paragraph measure="none">This deletes &apos;{task}&apos;, its plan and its history.</Paragraph>
      </Modal>
    </AppShell>
  );
}
```

## Native

On Apple put the name in the navigation title, the state and the people in a `.navigationSubtitle` on Mac and a toolbar `principal` item on iPhone, the status in a `Menu` with a `Picker`, and the panes as an inspector. On Android use a `TopAppBar` with a dropdown menu for the status and the rest.
