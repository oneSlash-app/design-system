# Side pane

A person opens more about the page, such as its members, its history or a document, without leaving the page.

For: an app

## Do

- Follow the rule 'On a phone, a sidebar opens as a drawer and a list opens its detail': on a phone a pane takes the whole content area.
- Put the pane in the `pane` of `AppShell`, as a `SidePane` with a `title` and `onClose`. Render it only while it is open.
- Open it from an `IconButton` with a name and `aria-expanded`, and give it `state="selected"` while the pane is open.
- Show one pane at a time. Opening another replaces the first. Pressing the opener of the open pane calls `focus()` on the pane's ref instead of opening a second one.
- Let Close and Escape close the pane. Focus goes back to the opener.
- Open a pane only from the person's own action. It takes focus when it mounts.
- Make a pane resizable only when it holds a document: pass `width` and `onWidthChange`. The start edge then moves with the pointer and with the arrow keys.
- Keep the space around a pane's content. Pass `padding="none"` only when the content draws its own edges, such as code or a full-width list.
- Use `Drawer side="end"` with a `title` for a short task. On a phone it is a sheet from the bottom. Its header can be dragged or flicked to close it, which calls `onClose` once. If `isOpen` stays true, the panel goes back.
- Give a Drawer `initialFocus="body"` when it holds a control, so focus lands on the control. Keep the Drawer open while its request runs.
- Show the result of a task in the page behind the Drawer, such as 'Assigned to Ben Carter.' Show no toast.
- Title a Drawer for its action in Title Case, as a Modal: 'Assign Task'. Title a pane that shows one thing with its name.
- Put 'Cancel' first and the action last, named with the title's verb: 'Assign Task' has an 'Assign' Button. If the request fails, keep the Drawer open and show an inline error Alert at its top, as the rule 'A form error shows next to the problem' says.

## Don't

- Do not squeeze a pane beside the page on a phone.
- Do not open two panes at once.
- Do not open a pane when the page loads, or from a timer. It takes focus away from the person.
- Do not make a list of members resizable. Only a document needs room.
- Do not use a Drawer for something the person reads together with the page.

## Option: Pane beside the page

Use when: The person reads the pane and the page together, such as members, history or a document.

Uses: `AppShell`, `Cluster`, `IconButton`, `MenuItem`, `Navigation`, `NavigationGroup`, `Paragraph`, `SidePane`, `Stack`, `TitleBar`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useRef, useState } from 'react';
import { Files, FileText, Globe, Inbox, ListChecks, Smartphone, Users, type LucideIcon } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import SidePane, { type SidePaneHandle } from 'oneslash-design-system/components/sidePane';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Navigation, { NavigationGroup } from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import UserImage from 'oneslash-design-system/components/userImage';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

type PaneId = 'members' | 'brief';

const members = [
  { name: 'Dana Lee', role: 'Owner' },
  { name: 'Ben Carter', role: 'Editor' },
  { name: 'Omar Reyes', role: 'Editor' },
];

const places = [
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'tasks', label: 'Tasks', icon: ListChecks },
  { id: 'files', label: 'Files', icon: Files },
];
// The projects the person made
const projects = [
  { id: 'website', label: 'Website', icon: Globe },
  { id: 'mobile-app', label: 'Mobile App', icon: Smartphone },
];

export default function SidePaneBeside() {
  const [navOpen, setNavOpen] = useState(false);
  const [placeId, setPlaceId] = useState('tasks');
  // One pane at a time. Opening another replaces it.
  const [open, setOpen] = useState<PaneId | null>(null);
  // Only the pane that holds a document can be resized.
  const [briefWidth, setBriefWidth] = useState(448);
  const pane = useRef<SidePaneHandle>(null);

  const place = [...places, ...projects].find((p) => p.id === placeId) ?? places[0];

  // Pressed again while its pane is open, the opener brings the pane forward instead of opening a second one.
  function opener(id: PaneId, label: string, icon: LucideIcon) {
    return (
      <Tooltip title={label}>
        <IconButton
          color="iconOnly"
          state={open === id ? 'selected' : 'enabled'}
          size="medium"
          icon={icon}
          ariaLabel={label}
          aria-expanded={open === id}
          onClick={() => (open === id ? pane.current?.focus() : setOpen(id))}
        />
      </Tooltip>
    );
  }

  const row = (p: { id: string; label: string; icon: LucideIcon }) => (
    <MenuItem
      key={p.id}
      size="small"
      label={p.label}
      icon={p.icon}
      href={`/${p.id}`}
      isSelected={p.id === place.id}
      aria-current={p.id === place.id ? 'page' : undefined}
      onClick={(event: { preventDefault: () => void }) => {
        // A real app lets the link go to its page. The example keeps the choice in state.
        event.preventDefault();
        setPlaceId(p.id);
      }}
    />
  );

  const sidebar = (
    <Navigation aria-label="Main">
      {places.map(row)}
      <NavigationGroup label="Projects">{projects.map(row)}</NavigationGroup>
    </Navigation>
  );

  return (
    <AppShell
      title={place.label}
      navOpen={navOpen}
      onNavOpenChange={setNavOpen}
      sidebar={sidebar}
      pane={
        open && (
          <SidePane
            key={open}
            ref={pane}
            title={open === 'members' ? 'Members' : 'Brief'}
            onClose={() => setOpen(null)}
            width={open === 'brief' ? briefWidth : undefined}
            onWidthChange={open === 'brief' ? setBriefWidth : undefined}
          >
            {open === 'members' ? (
              <Stack gap="medium">
                {members.map((m) => (
                  <Cluster key={m.name}>
                    <UserImage userHandle={m.name} decorative />
                    <Paragraph size="body1" measure="none">{m.name}</Paragraph>
                    <Paragraph tone="secondary" size="body2" measure="none">{m.role}</Paragraph>
                  </Cluster>
                ))}
              </Stack>
            ) : (
              <Stack gap="medium">
                <Paragraph measure="none">Acme ships the new home page on Friday. Omar Reyes owns the copy and Dana Lee the screens.</Paragraph>
                <Paragraph tone="secondary" measure="none">The pane stays beside the page, so the task and the brief are read together. Drag its edge, or use the arrow keys on it, to make it wider.</Paragraph>
              </Stack>
            )}
          </SidePane>
        )
      }
    >
      <Stack gap="large">
        <TitleBar title="Launch plan" actions={<>{opener('members', 'Members', Users)}{opener('brief', 'Brief', FileText)}</>} />
        <Paragraph tone="secondary" measure="none">Ben Carter is writing the announcement. Omar Reyes is waiting for the new screens.</Paragraph>
      </Stack>
    </AppShell>
  );
}
```

## Option: Drawer over the page

Use when: The task is short and the page can be hidden for a moment, such as picking a person.

Uses: `Button`, `Cluster`, `Drawer`, `PageShell`, `Paragraph`, `RadioGroup`, `Stack`, `TitleBar`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { UserPlus } from 'lucide-react';
import Drawer from 'oneslash-design-system/components/drawer';
import PageShell from 'oneslash-design-system/components/pageShell';
import TitleBar from 'oneslash-design-system/components/titleBar';
import RadioGroup from 'oneslash-design-system/components/radioGroup';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

const people = [
  { label: 'Dana Lee', value: 'dana' },
  { label: 'Ben Carter', value: 'ben' },
  { label: 'Omar Reyes', value: 'omar' },
];

export default function SidePaneOver() {
  const [open, setOpen] = useState(false);
  // The person on the task, and the one picked in the sheet before Assign.
  const [assigned, setAssigned] = useState('');
  const [picked, setPicked] = useState('dana');
  const [saving, setSaving] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(timer.current), []);

  // Escape, the scrim, Close and Cancel all close it, except while the request runs.
  function close() {
    if (saving) return;
    setOpen(false);
  }

  function assign() {
    if (saving) return;
    setSaving(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setSaving(false);
      setAssigned(people.find((p) => p.value === picked)?.label ?? '');
      setOpen(false);
    }, 1200);
  }

  return (
    <PageShell>
      <Stack gap="large">
        <TitleBar title="Launch plan" actions={<Button size="medium" type="secondary" state="enabled" label="Assign" decoIcon={UserPlus} onClickButton={() => setOpen(true)} />} />
        {/* The result shows here, where the person is looking, so there is no toast. */}
        <Paragraph tone="secondary" measure="none">{assigned ? `Assigned to ${assigned}.` : 'Nobody is assigned yet.'}</Paragraph>
      </Stack>
      <Drawer isOpen={open} onClose={close} side="end" size="small" title="Assign Task" initialFocus="body">
        <Stack gap="large">
          <RadioGroup aria-label="Person" options={people} selectedValue={picked} disabled={saving} onChange={setPicked} />
          <Cluster justify="end">
            <Button size="small" type="tertiary" state={saving ? 'disabled' : 'enabled'} label="Cancel" onClickButton={close} />
            <Button size="small" type="primary" state="enabled" label="Assign" loading={saving} onClickButton={assign} />
          </Cluster>
        </Stack>
      </Drawer>
    </PageShell>
  );
}
```

## Native

On Apple use an inspector (`.inspector`) for a pane beside the page, and a `.sheet` with `presentationDetents` for a short task. On Android use a `ModalBottomSheet` for a short task.
