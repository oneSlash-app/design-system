'use client';
import { useState } from 'react';
import { AtSign, Inbox, ListChecks, Plus, Send, type LucideIcon } from 'lucide-react';
import Navigation, { NavigationGroup } from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Paragraph from '../../components/paragraph';
import { Center, Stack } from '../../components/layout';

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
