# Agent memory

A person wants to see what the agent remembers about them or the workspace, and to correct it or have it forgotten.

For: an app, an agent

## Do

- Put the memories in a `SettingsSection` titled 'What Acme Agent remembers', with a search field above them.
- Show each memory in its own row: the memory in plain words, where it came from as a `Link`, and who else can see it.
- Link where a memory came from to that place: 'From a chat on Nov 12, 2026'.
- Say who can see each memory: 'Only you can see this.' or 'Everyone in Acme can see this.'
- Give each row a More menu with 'Edit' and 'Forget', as the case 'More menu' does. Name the More button for its memory.
- Turn the row into a field on 'Edit', with 'Cancel' and 'Save'. Focus goes to the field, then back to the row's More button. If the saved row no longer matches the search, focus goes to the search field.
- Confirm 'Forget' in the row, as the case 'More menu' confirms a delete. Focus moves to 'Cancel' when the confirm opens, and back to the row's More button on 'Cancel'.
- Move focus to the next row's More button after a memory is forgotten, or to the one before it on the last row. With no row left, move it to the search field.
- Put 'Forget Everything' in a danger zone, as the case 'Danger zone' says, under the memories. Say what is forgotten and what stays, and confirm it in the section, with 'Cancel' first.
- Show an empty list as the rule 'An empty list says what will fill it' says: 'No memories'. A search that finds nothing offers 'Clear Search'.
- Give the list `TableContainer stackOnPhone`. On a phone each memory keeps the full width, with its menu under it.

## Don't

- Do not show only a count of memories. Show each one.
- Do not forget a memory on the first press.
- Do not hide who else can see a memory.
- Do not put 'Forget Everything' above the list.

## Example: List of memories

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `IconButton`, `Line`, `Link`, `Menu`, `MenuItem`, `Paragraph`, `Popover`, `SettingsSection`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `TextField`, `Toaster`, `Tooltip`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Brain, Ellipsis, Pencil, Search, Trash2 } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import TextField from 'oneslash-design-system/components/textField';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

type Memory = {
  id: string;
  text: string;
  /** Where the agent learned it, with a link to that place. */
  from: string;
  href: string;
  /** Who else can see it. */
  seenBy: 'you' | 'everyone';
};

// A real app reads these from the server.
const firstMemories: Memory[] = [
  { id: 'lead', text: 'Dana Lee leads the pricing work for the launch.', from: 'From a chat on Nov 12, 2026', href: '/chat/launch/m-2210', seenBy: 'everyone' },
  { id: 'short', text: 'Dana prefers short answers with a link to the task.', from: 'From a chat on Nov 10, 2026', href: '/chat/dm/m-1984', seenBy: 'you' },
  { id: 'cents', text: 'Prices are written with cents, such as $8.00.', from: 'From a chat on Nov 3, 2026', href: '/chat/launch/m-1820', seenBy: 'everyone' },
  { id: 'hours', text: 'Dana works from 9:00 AM to 5:00 PM Central time.', from: 'From a chat on Oct 28, 2026', href: '/chat/dm/m-1702', seenBy: 'you' },
];

const seenByLine = { you: 'Only you can see this.', everyone: 'Everyone in Acme can see this.' };

export default function AgentMemoryList() {
  const [memories, setMemories] = useState(firstMemories);
  const [query, setQuery] = useState('');
  // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
  const [menuRow, setMenuRow] = useState<Memory | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // One row at a time asks to confirm 'Forget', or is being edited.
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState<'forget' | 'save' | 'forget-all' | null>(null);
  const [confirmingAll, setConfirmingAll] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const searchField = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const cancelForget = useRef<Focusable>(null);
  const editField = useRef<HTMLInputElement | HTMLTextAreaElement>(null);
  const forgetAllButton = useRef<Focusable>(null);
  const cancelForgetAll = useRef<Focusable>(null);
  // Each row's More button by memory id, so focus can move to one when the thing that had it is gone.
  const moreButtons = useRef<Record<string, Focusable>>({});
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

  const words = query.trim().toLowerCase();
  const shown = words === '' ? memories : memories.filter((m) => m.text.toLowerCase().includes(words));

  function openMenu(m: Memory, anchor: HTMLElement) {
    if (menuOpen && menuRow?.id === m.id) {
      setMenuOpen(false);
      return;
    }
    setMenuRow(m);
    setMenuAnchor(anchor);
    setMenuOpen(true);
  }

  // Every item closes the menu, and Escape and a click outside do too. The Popover gives focus back to More.
  function choose(action: (m: Memory) => void) {
    if (!menuRow) return;
    const m = menuRow;
    setMenuOpen(false);
    action(m);
  }

  // The row turns into a field, with focus in it.
  function startEdit(m: Memory) {
    setConfirmingId(null);
    setDraft(m.text);
    setEditingId(m.id);
    focusNext.current = () => editField.current?.focus();
  }

  // 'Cancel' and 'Save' go away with the field, so focus goes back to the row's More button.
  function cancelEdit() {
    if (pending || !editingId) return;
    const id = editingId;
    setEditingId(null);
    focusNext.current = () => moreButtons.current[id]?.focus();
  }

  function saveEdit() {
    if (pending || !editingId || draft.trim() === '') return;
    const id = editingId;
    const text = draft.trim();
    setPending('save');
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setMemories((list) => list.map((m) => (m.id === id ? { ...m, text } : m)));
      setEditingId(null);
      // The row's More button, or the search field when the saved memory no longer matches the search.
      focusNext.current = () => (moreButtons.current[id] ?? searchField.current)?.focus();
    }, 1200);
  }

  // The confirm opens in the row, with focus on 'Cancel'.
  function askToForget(m: Memory) {
    setEditingId(null);
    setConfirmingId(m.id);
    focusNext.current = () => cancelForget.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's More button.
  function keepMemory() {
    if (pending || !confirmingId) return;
    const id = confirmingId;
    setConfirmingId(null);
    focusNext.current = () => moreButtons.current[id]?.focus();
  }

  function confirmForget() {
    if (pending || !confirmingId) return;
    const id = confirmingId;
    const at = shown.findIndex((m) => m.id === id);
    const neighbor = shown[at + 1] ?? shown[at - 1];
    setPending('forget');
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setConfirmingId(null);
      setMemories((list) => list.filter((m) => m.id !== id));
      toastIds.current.push(toast({ type: 'success', message: 'Memory forgotten.' }));
      // The row is gone: focus goes to the next row's More button, or the one before it when it was the last.
      // With no row left, it goes to the search field.
      focusNext.current = () => (neighbor ? moreButtons.current[neighbor.id] : searchField.current)?.focus();
    }, 1200);
  }

  // The danger zone's confirm opens in place, with focus on 'Cancel'.
  function askToForgetAll() {
    setConfirmingAll(true);
    focusNext.current = () => cancelForgetAll.current?.focus();
  }

  function keepAll() {
    if (pending) return;
    setConfirmingAll(false);
    focusNext.current = () => forgetAllButton.current?.focus();
  }

  // Every row and the danger zone go away, so focus goes to the search field.
  function forgetAll() {
    if (pending) return;
    setPending('forget-all');
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setPending(null);
      setConfirmingAll(false);
      setConfirmingId(null);
      setEditingId(null);
      setMemories([]);
      setQuery('');
      toastIds.current.push(toast({ type: 'success', message: 'Acme Agent forgot every memory.' }));
      focusNext.current = () => searchField.current?.focus();
    }, 1200);
  }

  function clearSearch() {
    setQuery('');
    searchField.current?.focus();
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        <Stack gap="small">
          <Heading level={1} size="h5">Memory</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">What Acme Agent has learned from your chats. It uses this to answer you.</Paragraph>
        </Stack>

        <SettingsSection title="What Acme Agent remembers" description="Each memory says where it came from and who else can see it.">
          <TextField ref={searchField} id="agent-memory-list-search" type="search" label="Search memories" value={query} autoComplete="off" onChange={(e) => setQuery(e.target.value)} />
          {shown.length > 0 ? (
            <TableContainer stackOnPhone>
              {shown.map((m) => {
                const confirming = m.id === confirmingId;
                const editing = m.id === editingId;
                return (
                  <TableRow key={m.id}>
                    <TableCell>
                      {editing ? (
                        <TextField
                          ref={editField}
                          id={`agent-memory-list-edit-${m.id}`}
                          label="Memory"
                          value={draft}
                          disabled={pending === 'save'}
                          error={draft.trim() === ''}
                          errorText={draft.trim() === '' ? 'Write the memory, or use Forget to remove it.' : undefined}
                          onChange={(e) => setDraft(e.target.value)}
                        />
                      ) : (
                        <Stack gap="small">
                          {m.text}
                          {confirming ? (
                            <Paragraph size="body2" tone="secondary" measure="none">Forget this memory? Acme Agent stops using it.</Paragraph>
                          ) : (
                            <Cluster gap="small">
                              <Link href={m.href} size="caption">{m.from}</Link>
                              <Paragraph size="caption" tone="secondary" measure="none">{seenByLine[m.seenBy]}</Paragraph>
                            </Cluster>
                          )}
                        </Stack>
                      )}
                    </TableCell>
                    {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                    <TableCell width="168px" align="right">
                      {confirming ? (
                        <Cluster gap="small" justify="end">
                          <Button ref={cancelForget} size="small" type="tertiary" state={pending === 'forget' ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel forgetting ${m.text}`} onClickButton={keepMemory} />
                          <Button size="small" type="primary" color="danger" state="enabled" label="Forget" aria-label={`Forget ${m.text}`} loading={pending === 'forget'} onClickButton={confirmForget} />
                        </Cluster>
                      ) : editing ? (
                        <Cluster gap="small" justify="end">
                          <Button size="small" type="tertiary" state={pending === 'save' ? 'disabled' : 'enabled'} label="Cancel" aria-label="Cancel editing the memory" onClickButton={cancelEdit} />
                          <Button size="small" type="primary" state={draft.trim() === '' ? 'disabled' : 'enabled'} label="Save" aria-label="Save the memory" loading={pending === 'save'} onClickButton={saveEdit} />
                        </Cluster>
                      ) : (
                        <Cluster justify="end">
                          <Tooltip title="More">
                            <IconButton
                              ref={(el) => { moreButtons.current[m.id] = el; }}
                              color="iconOnly"
                              state={menuOpen && menuRow?.id === m.id ? 'selected' : 'enabled'}
                              size="small"
                              icon={Ellipsis}
                              ariaLabel={`More actions for ${m.text}`}
                              aria-haspopup="menu"
                              aria-expanded={menuOpen && menuRow?.id === m.id}
                              onClick={(e: { currentTarget: HTMLElement }) => openMenu(m, e.currentTarget)}
                            />
                          </Tooltip>
                        </Cluster>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableContainer>
          ) : memories.length > 0 ? (
            <EmptyBox
              size="small"
              icon={Search}
              text={`No memories match "${query.trim()}"`}
              secondText="Try other words, or clear the search."
              action={<Button size="small" type="secondary" state="enabled" label="Clear Search" onClickButton={clearSearch} />}
            />
          ) : (
            <EmptyBox size="small" icon={Brain} text="No memories" secondText="What Acme Agent learns in your chats appears here." />
          )}
        </SettingsSection>

        {memories.length > 0 && (
          <SettingsSection tone="danger" title="Forget everything" description="This cannot be undone.">
            <Paragraph size="body2" measure="none">Acme Agent forgets every memory listed here. Your chats and files stay.</Paragraph>
            {confirmingAll ? (
              <>
                <Paragraph size="body2" measure="none">Forget all {memories.length} memories?</Paragraph>
                <Cluster gap="small">
                  <Button ref={cancelForgetAll} size="small" type="tertiary" state={pending === 'forget-all' ? 'disabled' : 'enabled'} label="Cancel" aria-label="Cancel forgetting everything" onClickButton={keepAll} />
                  <Button size="small" type="primary" color="danger" state="enabled" label="Forget Everything" loading={pending === 'forget-all'} onClickButton={forgetAll} />
                </Cluster>
              </>
            ) : (
              <Cluster>
                <Button ref={forgetAllButton} size="small" type="secondary" color="danger" state="enabled" label="Forget Everything" onClickButton={askToForgetAll} />
              </Cluster>
            )}
          </SettingsSection>
        )}
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label={menuRow ? `Actions for ${menuRow.text}` : 'Memory actions'} width={200}>
          <MenuItem size="small" icon={Pencil} label="Edit" onClick={() => choose(startEdit)} />
          <Line />
          {/* Forget is last, and danger. */}
          <MenuItem size="small" color="danger" icon={Trash2} label="Forget" onClick={() => choose(askToForget)} />
        </Menu>
      </Popover>
    </Center>
  );
}
```
