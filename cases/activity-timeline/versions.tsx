'use client';
import { useEffect, useRef, useState } from 'react';
import { History as HistoryIcon, ListChecks } from 'lucide-react';
import AppShell from '../../components/appShell';
import SidePane, { type SidePaneHandle } from '../../components/sidePane';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import TitleBar from '../../components/titleBar';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Timeline from '../../components/timeline';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import Line from '../../components/line';
import Button from '../../components/button';
import Modal from '../../components/modal';
import Alert from '../../components/alert';
import { Cluster, Stack } from '../../components/layout';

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
