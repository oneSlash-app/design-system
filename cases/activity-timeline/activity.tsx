'use client';
import { useRef, useState } from 'react';
import { History as HistoryIcon, ListChecks } from 'lucide-react';
import AppShell from '../../components/appShell';
import SidePane, { type SidePaneHandle } from '../../components/sidePane';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import TitleBar from '../../components/titleBar';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Timeline, { type TimelineItem } from '../../components/timeline';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';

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
