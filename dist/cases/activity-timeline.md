# History and activity

A person reads what happened on a task, or opens an older version of a document and brings it back.

For: an app

## Do

- Show the history in a `SidePane` titled 'History' beside the page, as the case 'Side pane' says.
- Use `Timeline`, newest first. It draws one dot per row and a line to the next.
- Write each event as who did what: 'Dana Lee approved the plan', 'Acme Agent opened a pull request'.
- Write each time in full in `when`, such as 'Nov 16, 2026, 2:40 PM', and the ISO value in `dateTime`.
- Pass `actor` with `agent: true` for the agent, so its row shows the agent face and no picture.
- Pass `href` when an event has a page of its own, such as a pull request. The title becomes the link.
- Mark an event that needs a look with a `tag`, such as a warning 'Needs fixing' on 'Check failed'. The word says it, not the dot.
- Pass `onSelect` and `selectedId` for versions. Each row is one button, and the chosen one has `aria-current`.
- Give the newest version the `tag` 'Current'.
- Show the chosen version under the list, with who saved it and when, and a secondary Button 'Restore This Version'. The current version has no Restore.
- Confirm a restore in a small Modal, as the rule 'A confirm says exactly what will happen' says. Title it 'Restore Version', with 'Cancel' and then 'Restore'.
- Say in the body what changes and what is kept: 'This makes the version from Nov 15, 2026, 5:45 PM the current plan, and everyone signs it off again. Your current plan is kept as a version.'
- Make 'Restore' `loading` with its label, disable 'Cancel' and ignore `onClose` while the request runs.
- Add the restore as the newest version once it works, marked Current, and say so in an inline success `Alert`.
- Show `Skeleton` rows while the history loads, then the list as soon as it loads.
- Say that it failed when the history cannot load, as the case 'Load failure' says: 'Could not load the history', with 'Try Again'.
- Show `EmptyBox` when there is nothing yet, as the rule 'An empty list says what will fill it' says: 'No changes yet' and 'Each saved edit shows here.'

## Don't

- Do not color the dots by the kind of event. A color with no word means nothing to a screen reader.
- Do not show a relative time alone, such as '2h'. Write the date and the time.
- Do not show the empty text when the history failed to load.
- Do not let a restore overwrite the current version. Keep it as a version first.
- Do not draw the dots and the line by hand. Use `Timeline`.

## Option: Activity

Use when: A person reads what happened on a task, in order.

Uses: `AppShell`, `IconButton`, `MenuItem`, `Navigation`, `Paragraph`, `SidePane`, `Stack`, `Timeline`, `TitleBar`, `Tooltip`

```tsx
'use client';
import { useRef, useState } from 'react';
import { History as HistoryIcon, ListChecks } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import SidePane, { type SidePaneHandle } from 'oneslash-design-system/components/sidePane';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import TitleBar from 'oneslash-design-system/components/titleBar';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Timeline, { type TimelineItem } from 'oneslash-design-system/components/timeline';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Stack } from 'oneslash-design-system/components/layout';

const task = 'Launch checklist';

// Newest first. Each title says who did what, and each time is written in full.
const events: TimelineItem[] = [
  { id: 'e6', title: 'Check failed', when: 'Nov 16, 2026, 3:05 PM', dateTime: '2026-11-16T15:05', detail: 'The sign-up form test failed on a phone.', tag: { label: 'Needs fixing', color: 'warning' } },
  { id: 'e5', title: 'Acme Agent opened a pull request', when: 'Nov 16, 2026, 2:58 PM', dateTime: '2026-11-16T14:58', actor: { name: 'Acme Agent', agent: true }, detail: 'Updates the home page and its tests', href: '/pulls/42' },
  { id: 'e4', title: 'Dana Lee approved the plan', when: 'Nov 16, 2026, 2:52 PM', dateTime: '2026-11-16T14:52', actor: { name: 'Dana Lee' } },
  { id: 'e3', title: 'Acme Agent wrote the plan', when: 'Nov 16, 2026, 2:40 PM', dateTime: '2026-11-16T14:40', actor: { name: 'Acme Agent', agent: true } },
  { id: 'e2', title: 'Ben Carter added Omar Reyes to the task', when: 'Nov 15, 2026, 4:10 PM', dateTime: '2026-11-15T16:10', actor: { name: 'Ben Carter' } },
  { id: 'e1', title: 'Ben Carter created the task', when: 'Nov 15, 2026, 4:02 PM', dateTime: '2026-11-15T16:02', actor: { name: 'Ben Carter' } },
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

export default function ActivityTimelineActivity() {
  const [navOpen, setNavOpen] = useState(false);
  // The person opened the history from the task header. The example starts with the pane open.
  const [open, setOpen] = useState(true);
  const pane = useRef<SidePaneHandle>(null);

  return (
    <AppShell
      title="Tasks"
      navOpen={navOpen}
      onNavOpenChange={setNavOpen}
      sidebar={sidebar}
      pane={
        open && (
          <SidePane ref={pane} title="History" onClose={() => setOpen(false)}>
            {/* A real app shows Skeleton rows while it loads, the case 'Load failure' if it fails, and EmptyBox when there is nothing yet. */}
            <Timeline id="activity-timeline-events" aria-label={`History of ${task}`} items={events} />
          </SidePane>
        )
      }
    >
      <Stack gap="large">
        <TitleBar
          title={task}
          actions={
            <Tooltip title="History">
              <IconButton
                color="iconOnly"
                state={open ? 'selected' : 'enabled'}
                size="medium"
                icon={HistoryIcon}
                ariaLabel={`Show the history of ${task}`}
                aria-expanded={open}
                onClick={() => (open ? pane.current?.focus() : setOpen(true))}
              />
            </Tooltip>
          }
        />
        <Paragraph tone="secondary" measure="none">Acme Agent opened a pull request for the new home page. One check failed.</Paragraph>
      </Stack>
    </AppShell>
  );
}
```

## Option: Versions

Use when: A document has saved versions that a person can open and restore.

Uses: `Alert`, `AppShell`, `Button`, `Cluster`, `Heading`, `IconButton`, `Line`, `List`, `MenuItem`, `Modal`, `Navigation`, `Paragraph`, `SidePane`, `Stack`, `Timeline`, `TitleBar`, `Tooltip`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { History as HistoryIcon, ListChecks } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import SidePane, { type SidePaneHandle } from 'oneslash-design-system/components/sidePane';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import TitleBar from 'oneslash-design-system/components/titleBar';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Timeline from 'oneslash-design-system/components/timeline';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Line from 'oneslash-design-system/components/line';
import Button from 'oneslash-design-system/components/button';
import Modal from 'oneslash-design-system/components/modal';
import Alert from 'oneslash-design-system/components/alert';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

type Version = {
  id: string;
  title: string;
  when: string;
  dateTime: string;
  by: string;
  agent?: boolean;
  steps: string[];
};

const task = 'Launch checklist';

// The plan's saved versions, newest first. The newest is the current plan.
const firstVersions: Version[] = [
  { id: 'v5', title: 'Moved the launch to Nov 20, 2026', when: 'Nov 16, 2026, 2:40 PM', dateTime: '2026-11-16T14:40', by: 'Dana Lee', steps: ['Update the home page and its tests.', 'Write the new copy.', 'Check the screens on a phone.', 'Merge on Nov 20, 2026.'] },
  { id: 'v4', title: 'Added a check on a phone', when: 'Nov 16, 2026, 9:10 AM', dateTime: '2026-11-16T09:10', by: 'Acme Agent', agent: true, steps: ['Update the home page and its tests.', 'Write the new copy.', 'Check the screens on a phone.', 'Merge on Nov 18, 2026.'] },
  { id: 'v3', title: 'Gave the copy to Omar Reyes', when: 'Nov 15, 2026, 5:45 PM', dateTime: '2026-11-15T17:45', by: 'Ben Carter', steps: ['Update the home page and its tests.', 'Write the new copy.', 'Merge on Nov 18, 2026.'] },
  { id: 'v2', title: 'Split the release into two steps', when: 'Nov 15, 2026, 1:00 PM', dateTime: '2026-11-15T13:00', by: 'Acme Agent', agent: true, steps: ['Update the home page.', 'Merge on Nov 18, 2026.'] },
  { id: 'v1', title: 'Wrote the first plan', when: 'Nov 14, 2026, 10:20 AM', dateTime: '2026-11-14T10:20', by: 'Acme Agent', agent: true, steps: ['Update the home page and merge it.'] },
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

export default function ActivityTimelineVersions() {
  const [navOpen, setNavOpen] = useState(false);
  // The person opened the history from the task header and chose a version. The example starts there.
  const [open, setOpen] = useState(true);
  const [versions, setVersions] = useState(firstVersions);
  const [selectedId, setSelectedId] = useState('v4');
  const [confirming, setConfirming] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [restored, setRestored] = useState<string | null>(null);
  const pane = useRef<SidePaneHandle>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // On unmount it stops the request.
  useEffect(() => () => clearTimeout(timer.current), []);

  const current = versions[0];
  const chosen = versions.find((v) => v.id === selectedId) ?? current;

  // While the request runs, Escape and Cancel do nothing.
  function keepCurrent() {
    if (restoring) return;
    setConfirming(false);
  }

  // The current plan stays as a version. The restore is a new version on top, marked Current.
  // The Modal gives focus back to 'Restore This Version', which stays: the chosen version is not the current one.
  function restore() {
    if (restoring) return;
    setRestoring(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setRestoring(false);
      setConfirming(false);
      setVersions((list) => [
        { ...chosen, id: `v${list.length + 1}`, title: `Restored the version from ${chosen.when}`, when: 'Nov 16, 2026, 2:55 PM', dateTime: '2026-11-16T14:55', by: 'Dana Lee', agent: false },
        ...list,
      ]);
      setRestored(chosen.when);
    }, 1200);
  }

  return (
    <AppShell
      title="Tasks"
      navOpen={navOpen}
      onNavOpenChange={setNavOpen}
      sidebar={sidebar}
      pane={
        open && (
          <SidePane ref={pane} title="History" onClose={() => setOpen(false)}>
            <Stack gap="large">
              {restored && (
                // An inline Alert is a polite status, so a screen reader hears it.
                <Alert variant="inline" type="success" autoDismiss={false} message={`Restored the version from ${restored}.`} />
              )}
              <Timeline
                id="activity-timeline-versions"
                aria-label={`Versions of the plan for ${task}`}
                items={versions.map((v, i) => ({
                  id: v.id,
                  title: v.title,
                  when: v.when,
                  dateTime: v.dateTime,
                  actor: { name: v.by, agent: v.agent },
                  tag: i === 0 ? { label: 'Current' } : undefined,
                }))}
                selectedId={chosen.id}
                onSelect={setSelectedId}
              />
              <Line />
              {/* The chosen version, under the list. */}
              <Stack gap="medium">
                <Stack gap="small">
                  <Heading level={3} size="subtitle1">{chosen.title}</Heading>
                  <Paragraph size="body2" tone="secondary" measure="none">Saved by {chosen.by}, {chosen.when}</Paragraph>
                </Stack>
                <List marker="number" items={chosen.steps} />
                {chosen.id !== current.id && (
                  <Cluster>
                    <Button size="small" type="secondary" state="enabled" label="Restore This Version" onClickButton={() => setConfirming(true)} />
                  </Cluster>
                )}
              </Stack>
            </Stack>
          </SidePane>
        )
      }
    >
      <Stack gap="large">
        <TitleBar
          title={task}
          actions={
            <Tooltip title="History">
              <IconButton
                color="iconOnly"
                state={open ? 'selected' : 'enabled'}
                size="medium"
                icon={HistoryIcon}
                ariaLabel={`Show the history of ${task}`}
                aria-expanded={open}
                onClick={() => (open ? pane.current?.focus() : setOpen(true))}
              />
            </Tooltip>
          }
        />
        <Paragraph tone="secondary" measure="none">The plan for this task has {versions.length} saved versions.</Paragraph>
      </Stack>
      <Modal
        isOpen={confirming}
        size="small"
        title="Restore Version"
        onClose={keepCurrent}
        actions={
          <>
            <Button size="small" type="tertiary" state={restoring ? 'disabled' : 'enabled'} label="Cancel" onClickButton={keepCurrent} />
            <Button size="small" type="primary" state="enabled" label="Restore" loading={restoring} onClickButton={restore} />
          </>
        }
      >
        <Paragraph measure="none">This makes the version from {chosen.when} the current plan, and everyone signs it off again. Your current plan is kept as a version.</Paragraph>
      </Modal>
    </AppShell>
  );
}
```

## Native

On Apple use a `List` of rows with a `Circle` and a connecting line in an overlay, in an inspector, and a `confirmationDialog` for a restore. On Android use a `LazyColumn` with the dot and line drawn behind each row, in a side sheet.
