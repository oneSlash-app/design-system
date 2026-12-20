# Sidebar with sections and counts

A person looks down the sidebar for a place, and for what has something new in it.

For: an app

## Do

- Follow the rule 'On a phone, a sidebar opens as a drawer and a list opens its detail'.
- Build it as a `Navigation` with `aria-label="Main"`, and put the places in `NavigationGroup`s with a short `label`, such as 'Mail' and 'Tasks'.
- Make each place a `MenuItem` with an `href`. Mark the open one with `isSelected` and `aria-current="page"`.
- Show the count of what has not been read, never a total, as a `tag` with `variant="textOnly"`.
- Put the count in the row's name too: `aria-label="Inbox, 3 unread"`. Start the name with the visible label.
- Show nothing at zero. Opening a place reads it, so its count goes away.
- Put 'New Task' at the top of its group, as a `MenuItem` with `role="button"`. The new task opens at the top of the group.
- Make the row that holds the others a `MenuItem` with `role="button"`, `aria-expanded` and a chevron in `iconRight`. Name it for the place: 'Acme'.
- Keep a place the person closed closed when they return. Save it for the person, such as in local storage or their profile.
- Show the sum of what is unread under a closed place on its own row, so nothing unread is out of sight.
- Show a place inside another with `level={2}` on its `MenuItem`, and keep its own icon.
- Show a status icon on a row only when its state needs a look, such as 'Needs approval' or 'Failed'. An icon on every row tells the person little.
- Say the status in words as well: in a `Tooltip` and in the row's name, such as `aria-label="Pricing page, needs approval"`, or on a second line where there is no pointer.
- Give each 'New Task' a name that says where it goes: `aria-label="New task in Acme"`. In a phone menu, close the menu in its `onClick`, since a button row does not close it.

## Don't

- Do not show a total of everything, such as every task. A count is what needs the person.
- Do not show '0'. Leave the count out.
- Do not color a count red, even for a mention. A count is quiet text.
- Do not show a status by its icon alone.
- Do not close a place with no sign of what is inside it. A closed place keeps its count.
- Do not close a place without `aria-expanded` on its row.

## Option: One list in a few groups

Use when: Each place is one row, and the places fall into a few groups.

Uses: `Center`, `MenuItem`, `Navigation`, `NavigationGroup`, `Paragraph`, `Stack`

```tsx
'use client';
import { useState } from 'react';
import { AtSign, Inbox, ListChecks, Plus, Send, type LucideIcon } from 'lucide-react';
import Navigation, { NavigationGroup } from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Center, Stack } from 'oneslash-design-system/components/layout';

type Place = { id: string; label: string; icon: LucideIcon; group: string };

const initialPlaces: Place[] = [
  { id: 'inbox', label: 'Inbox', icon: Inbox, group: 'Mail' },
  { id: 'mentions', label: 'Mentions', icon: AtSign, group: 'Mail' },
  { id: 'sent', label: 'Sent', icon: Send, group: 'Mail' },
  { id: 'launch', label: 'Launch plan', icon: ListChecks, group: 'Tasks' },
  { id: 'review', label: 'Design review', icon: ListChecks, group: 'Tasks' },
  { id: 'pricing', label: 'Pricing page', icon: ListChecks, group: 'Tasks' },
];

const groups = ['Mail', 'Tasks'];

// What has not been read, by place. A place with none has no entry, and shows no count.
const initialUnread: Record<string, number> = { inbox: 3, mentions: 1, launch: 2 };

export default function SidebarNavFlat() {
  const [places, setPlaces] = useState(initialPlaces);
  const [currentId, setCurrentId] = useState('sent');
  const [unread, setUnread] = useState(initialUnread);
  const [created, setCreated] = useState(0);

  const current = places.find((p) => p.id === currentId) ?? places[0];

  // Opening a place reads it, so its count goes away.
  function open(id: string) {
    setCurrentId(id);
    setUnread((u) => ({ ...u, [id]: 0 }));
  }

  // The new task goes to the top of its group, and opens.
  function newTask() {
    const id = `new-${created + 1}`;
    setCreated(created + 1);
    setPlaces((all) => [{ id, label: `New task ${created + 1}`, icon: ListChecks, group: 'Tasks' }, ...all]);
    setCurrentId(id);
  }

  return (
    <Center>
      <Stack gap="large">
        <Navigation aria-label="Main">
          {groups.map((group) => (
            <NavigationGroup key={group} label={group}>
              {group === 'Tasks' && <MenuItem size="small" icon={Plus} label="New Task" role="button" onClick={newTask} />}
              {places.filter((p) => p.group === group).map((p) => {
                const count = unread[p.id] ?? 0;
                return (
                  <MenuItem
                    key={p.id}
                    size="small"
                    label={p.label}
                    icon={p.icon}
                    href={`/${p.id}`}
                    isSelected={p.id === current.id}
                    aria-current={p.id === current.id ? 'page' : undefined}
                    // A count is what has not been read, as quiet text. Nothing shows at zero, and the name says the count.
                    tag={count > 0 ? { label: String(count), variant: 'textOnly' } : undefined}
                    aria-label={count > 0 ? `${p.label}, ${count} unread` : undefined}
                    onClick={(event: { preventDefault: () => void }) => {
                      // A real app lets the link go to its page. The example keeps the choice in state.
                      event.preventDefault();
                      open(p.id);
                    }}
                  />
                );
              })}
            </NavigationGroup>
          ))}
        </Navigation>
        <Paragraph tone="secondary" size="body2" measure="none">You are in {current.label}.</Paragraph>
      </Stack>
    </Center>
  );
}
```

## Option: Places that hold places

Use when: A place holds others, such as a workspace and its tasks, and the person wants to hide what they do not use.

Uses: `Center`, `MenuItem`, `Navigation`, `NavigationGroup`, `Paragraph`, `Stack`

```tsx
'use client';
import { useEffect, useState } from 'react';
import { Building2, ChevronDown, ChevronRight, ListChecks, Plus } from 'lucide-react';
import Navigation, { NavigationGroup } from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Center, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a sidebar `List` with `Section`s, a `.badge(count)` on each row, and a `DisclosureGroup` for places that hold places. On a Mac, a section header that closes gets the system's arrow at its right end while the pointer is over it. Leave `ODSSpacing.xlarge` (24 points) free there, so the arrow does not cover a button such as 'New Task'. Say a row's status with `.help` on a Mac and as a line under the title on an iPhone. On Android use a navigation drawer with a `Badge`.
