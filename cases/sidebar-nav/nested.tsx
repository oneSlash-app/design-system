'use client';
import { useEffect, useState } from 'react';
import { Building2, ChevronDown, ChevronRight, ListChecks, Plus } from 'lucide-react';
import Navigation, { NavigationGroup } from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Paragraph from '../../components/paragraph';
import { Center, Stack } from '../../components/layout';

type Task = { id: string; label: string };
type Workspace = { id: string; name: string; tasks: Task[] };

const initialWorkspaces: Workspace[] = [
  {
    id: 'acme',
    name: 'Acme',
    tasks: [
      { id: 'launch', label: 'Launch plan' },
      { id: 'pricing', label: 'Pricing page' },
    ],
  },
  {
    id: 'studio',
    name: 'Side Studio',
    tasks: [
      { id: 'logo', label: 'New logo' },
      { id: 'site', label: 'Landing page' },
    ],
  },
];

// What has not been read, by place. A place with none has no entry, and shows no count.
const initialUnread: Record<string, number> = { pricing: 2, site: 1 };

const STORAGE_KEY = 'sidebar-nav-hidden-groups';

export default function SidebarNavNested() {
  const [workspaces, setWorkspaces] = useState(initialWorkspaces);
  const [currentId, setCurrentId] = useState('launch');
  const [unread, setUnread] = useState(initialUnread);
  const [created, setCreated] = useState(0);
  // The groups the person hid. They stay hidden when the person comes back, so a real app saves them per person.
  const [hiddenGroups, setHiddenGroups] = useState<string[]>([]);

  // Read after the first render, so the server and the browser start from the same page.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
      if (Array.isArray(saved)) setHiddenGroups(saved.filter((id) => typeof id === 'string'));
    } catch {
      // Storage can be blocked. The groups then start shown.
    }
  }, []);

  function toggleGroup(id: string) {
    const next = hiddenGroups.includes(id) ? hiddenGroups.filter((g) => g !== id) : [...hiddenGroups, id];
    setHiddenGroups(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage can be blocked. The choice then lasts until the page closes.
    }
  }

  function open(id: string) {
    setCurrentId(id);
    setUnread((u) => ({ ...u, [id]: 0 }));
  }

  // The new task goes to the top of its group, and opens.
  function newTask(workspaceId: string) {
    const id = `new-${created + 1}`;
    setCreated(created + 1);
    setWorkspaces((all) => all.map((w) => (w.id === workspaceId ? { ...w, tasks: [{ id, label: `New task ${created + 1}` }, ...w.tasks] } : w)));
    setCurrentId(id);
  }

  const currentName = workspaces.flatMap((w) => w.tasks).find((t) => t.id === currentId)?.label ?? '';

  return (
    <Center>
      <Stack gap="large">
        <Navigation aria-label="Main">
          <NavigationGroup label="Workspaces">
            {workspaces.map((w) => {
              const hidden = hiddenGroups.includes(w.id);
              // A closed place keeps its count, on its own row, so nothing unread is out of sight.
              const hiddenUnread = hidden ? w.tasks.reduce((sum, t) => sum + (unread[t.id] ?? 0), 0) : 0;
              return (
                <Stack key={w.id} gap="small">
                  {/* The row that holds the others shows or hides them. It keeps its name; aria-expanded says which. */}
                  <MenuItem
                    size="small"
                    label={w.name}
                    icon={Building2}
                    iconRight={hidden ? ChevronRight : ChevronDown}
                    role="button"
                    aria-expanded={!hidden}
                    // A closed place keeps its count here, and the name says it.
                    tag={hiddenUnread > 0 ? { label: String(hiddenUnread), variant: 'textOnly' } : undefined}
                    aria-label={hiddenUnread > 0 ? `${w.name}, ${hiddenUnread} unread` : undefined}
                    onClick={() => toggleGroup(w.id)}
                  />
                  {/* Each workspace has its own New Task, so its name says which. In a phone menu, close the menu in this onClick. */}
                  {!hidden && <MenuItem size="small" level={2} icon={Plus} label="New Task" aria-label={`New task in ${w.name}`} role="button" onClick={() => newTask(w.id)} />}
                  {!hidden && w.tasks.map((t) => (
                    <MenuItem
                      key={t.id}
                      size="small"
                      label={t.label}
                      level={2}
                      icon={ListChecks}
                      href={`/${w.id}/${t.id}`}
                      isSelected={t.id === currentId}
                      aria-current={t.id === currentId ? 'page' : undefined}
                      tag={(unread[t.id] ?? 0) > 0 ? { label: String(unread[t.id]), variant: 'textOnly' } : undefined}
                      aria-label={(unread[t.id] ?? 0) > 0 ? `${t.label}, ${unread[t.id]} unread` : undefined}
                      onClick={(event: { preventDefault: () => void }) => {
                        event.preventDefault();
                        open(t.id);
                      }}
                    />
                  ))}
                </Stack>
              );
            })}
          </NavigationGroup>
        </Navigation>
        <Paragraph tone="secondary" size="body2" measure="none">You are in {currentName}.</Paragraph>
      </Stack>
    </Center>
  );
}
