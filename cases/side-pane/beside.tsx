'use client';
import { useRef, useState } from 'react';
import { Files, FileText, Globe, Inbox, ListChecks, Smartphone, Users, type LucideIcon } from 'lucide-react';
import AppShell from '../../components/appShell';
import SidePane, { type SidePaneHandle } from '../../components/sidePane';
import TitleBar from '../../components/titleBar';
import Navigation, { NavigationGroup } from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import UserImage from '../../components/userImage';
import Paragraph from '../../components/paragraph';
import { Cluster, Stack } from '../../components/layout';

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
