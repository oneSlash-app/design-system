# Message actions

A person acts on one message: reacts to it, copies it, edits or deletes it.

**Not built yet:** Scindo on the web deletes a message with no confirm and has no Copy. Its row actions show only while the pointer is on the row, so a keyboard or a phone cannot reach them.

## Do

- Put the actions in the Message's `actions`. They show while the pointer is on the row or focus is in it.
- Use the More menu on a touch screen, where `actions` always show: one button per row instead of four.
- Order them Add reaction, Copy, then Edit and Delete. Edit and Delete show only on the person's own messages.
- Give each `IconButton` a short `Tooltip`, such as 'Add reaction' or 'Copy'. Give it an `ariaLabel` in sentence case that names the row's message: 'Add reaction to message from Dana Lee'.
- Call the reaction action 'Add Reaction' in the menu, the same action as the 'Add reaction' button.
- Swap Copy's icon to `Check` for 2 seconds after it copies, as the rule 'Success shows where the person is looking' says.
- Show the toast 'Message copied.' when Copy is chosen from a menu, because the menu item is gone.
- Check that the example is still mounted before the clipboard promise sets state, starts a timer or shows a toast.
- Confirm Delete in the row, as the case 'Delete confirm' says for a row in a dense list. The row's `footer` shows 'Delete this message?', 'Cancel', then a danger 'Delete'.
- Make 'Cancel' a small tertiary Button and 'Delete' a small primary Button with `color="danger"`. Hide the row's actions while it asks.
- Show 'Delete' as `loading` while the request runs, and disable 'Cancel'.
- Move focus to 'Cancel' when the confirm opens, and back to the row's Delete or More button after 'Cancel'.
- Remove the row once the message is deleted, and show a toast that names it: 'Message deleted.'
- Move focus to the next row's first action after a delete, or to the message box when no row follows.
- Edit the message in place, as the case 'Message edit' says. After Save or Cancel, focus goes to the row's Edit or More button.
- Put every action in a More menu when there are more than four: `<Popover returnFocus>` around `<Menu navigable aria-label="Message actions">`.
- Open the menu from the More button the person pressed: pass `event.currentTarget` to the Popover as `anchorEl`.
- Keep the More button on screen with `actionsVisible` while its menu is open.
- Make Delete the last item, a `MenuItem` with `color="danger"`.

## Don't

- Do not delete a message on the first click.
- Do not open a Modal to confirm a delete. The confirm stays in the row, so the person keeps their place in the thread.
- Do not show the actions only on pointer hover. A keyboard and a touch screen must reach them too.
- Do not show Edit or Delete on someone else's message.
- Do not open the menu when the page loads.

## Option: Toolbar on the row

Use when: A product used with a pointer, with three or four frequent actions.

Uses: `Button`, `Center`, `Cluster`, `Composer`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Stack`, `Tag`, `TimeStamp`, `Toaster`, `Tooltip`, `UserImage`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

type Row = { id: string; from: string; agent?: boolean; at: Date; text: string; edited?: boolean; reacted?: boolean };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The press kit is in the shared folder.' },
  { id: 'm2', from: 'Acme Agent', agent: true, at: new Date('2025-01-15T11:41:00Z'), text: 'I checked the press kit. Two images have no alt text.' },
  { id: 'm3', from: me, at: new Date('2025-01-15T11:44:00Z'), text: 'Thanks. I will add the alt text today.' },
];

export default function MessageActionsHoverToolbar() {
  const [thread, setThread] = useState(firstThread);
  const [text, setText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  // The row whose footer asks to confirm the delete. One row at a time.
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();
  // One timer per request, so a save and a delete never clear each other's.
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const deleteTimer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const field = useRef<HTMLTextAreaElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const cancelDelete = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Each row's buttons by row id, so focus can move to one when the thing that had it is gone.
  const reactButtons = useRef<Record<string, Focusable>>({});
  const editButtons = useRef<Record<string, Focusable>>({});
  const deleteButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // The clipboard answers later; by then the example may be gone.
  const mounted = useRef(true);

  // On unmount it stops the timers and closes every toast it opened.
  useEffect(() => () => {
    mounted.current = false;
    clearTimeout(copyTimer.current);
    clearTimeout(saveTimer.current);
    clearTimeout(deleteTimer.current);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const editingRow = thread.find((m) => m.id === editingId);
  const canSave = !!editingRow && draft.trim() !== '' && draft.trim() !== editingRow.text;

  // A real app opens its reaction picker here; this one adds or removes a thumbs-up.
  function react(id: string) {
    setThread((rows) => rows.map((m) => (m.id === id ? { ...m, reacted: !m.reacted } : m)));
  }

  function copy(m: Row) {
    navigator.clipboard?.writeText(m.text).then(() => {
      if (!mounted.current) return;
      setCopiedId(m.id);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopiedId(null), 2000);
    }, () => {});
  }

  // The field takes focus, with the caret after the text.
  function startEditing(m: Row) {
    setDraft(m.text);
    setEditingId(m.id);
    focusNext.current = () => {
      const end = field.current?.value.length ?? 0;
      field.current?.focus();
      field.current?.setSelectionRange(end, end);
    };
  }

  // The field that had focus is gone, so focus goes to the row's Edit button.
  function stopEditing(id: string) {
    setEditingId(null);
    focusNext.current = () => editButtons.current[id]?.focus();
  }

  function cancelEditing() {
    if (saving || !editingId) return;
    stopEditing(editingId);
  }

  function save() {
    if (saving || !canSave || !editingId) return;
    const id = editingId;
    const value = draft.trim();
    setSaving(true);
    // Stands in for the request to the server.
    saveTimer.current = setTimeout(() => {
      setSaving(false);
      setThread((rows) => rows.map((m) => (m.id === id ? { ...m, text: value, edited: true } : m)));
      stopEditing(id);
    }, 1200);
  }

  // The confirm opens in the row's footer, with focus on 'Cancel'.
  function askToDelete(id: string) {
    setConfirmingId(id);
    focusNext.current = () => cancelDelete.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's Delete button.
  function keepMessage() {
    if (deleting || !confirmingId) return;
    const id = confirmingId;
    setConfirmingId(null);
    focusNext.current = () => deleteButtons.current[id]?.focus();
  }

  function confirmDelete() {
    if (deleting || !confirmingId) return;
    const id = confirmingId;
    const next = thread[thread.findIndex((m) => m.id === id) + 1];
    setDeleting(true);
    // Stands in for the request to the server.
    deleteTimer.current = setTimeout(() => {
      setDeleting(false);
      setConfirmingId(null);
      setThread((rows) => rows.filter((m) => m.id !== id));
      toastIds.current.push(toast({ type: 'success', message: 'Message deleted.' }));
      // The row is gone: focus goes to the next row's first action, or to the message box when none follows.
      // If the next row's button is not on screen, focus goes to the message box.
      focusNext.current = () => ((next ? reactButtons.current[next.id] : null) ?? box.current)?.focus();
    }, 1200);
  }

  function send() {
    // A real app sends the message to the server here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), text: text.trim() }]);
    setText('');
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m) => {
            const own = m.from === me;
            const editing = m.id === editingId;
            const confirming = m.id === confirmingId;
            return (
              <Message
                key={m.id}
                aria-label={m.agent ? `${m.from}, agent` : m.from}
                avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot} decorative /> : <UserImage userHandle={m.from} decorative />}
                name={m.from}
                meta={
                  <>
                    {m.agent && <Tag variant="contained" size="small" label="Agent" />}
                    <TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />
                    {m.agent && <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>}
                    {m.edited && <Paragraph size="caption" tone="secondary" measure="none">(edited)</Paragraph>}
                  </>
                }
                footer={
                  m.reacted || confirming ? (
                    <Stack gap="small">
                      {m.reacted && <Tag variant="contained" size="small" state="selected" label="👍 1" aria-label="Thumbs up, 1 reaction" />}
                      {confirming && (
                        // The confirm is in the row, as the case 'Delete confirm' says for a row in a dense list.
                        <Stack gap="small">
                          <Paragraph size="body2" measure="none">Delete this message?</Paragraph>
                          <Cluster gap="small">
                            <Button ref={cancelDelete} size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" aria-label="Cancel deleting your message" onClickButton={keepMessage} />
                            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" aria-label="Delete this message" loading={deleting} onClickButton={confirmDelete} />
                          </Cluster>
                        </Stack>
                      )}
                    </Stack>
                  ) : undefined
                }
                // Shown while the pointer is on the row or focus is in it, and always on a touch screen.
                actions={
                  editing || confirming ? undefined : (
                    <>
                      <Tooltip title="Add reaction">
                        <IconButton
                          ref={(el) => { reactButtons.current[m.id] = el; }}
                          color="iconOnly"
                          state="enabled"
                          size="small"
                          iconName="SmilePlus"
                          ariaLabel={`Add reaction to message from ${m.from}`}
                          onClick={() => react(m.id)}
                        />
                      </Tooltip>
                      <Tooltip title={copiedId === m.id ? 'Copied' : 'Copy'}>
                        <IconButton color="iconOnly" state="enabled" size="small" iconName={copiedId === m.id ? 'Check' : 'Copy'} ariaLabel={copiedId === m.id ? 'Copied' : `Copy message from ${m.from}`} onClick={() => copy(m)} />
                      </Tooltip>
                      {own && (
                        <Tooltip title="Edit">
                          <IconButton ref={(el) => { editButtons.current[m.id] = el; }} color="iconOnly" state="enabled" size="small" iconName="Pencil" ariaLabel="Edit your message" onClick={() => startEditing(m)} />
                        </Tooltip>
                      )}
                      {own && (
                        <Tooltip title="Delete">
                          <IconButton ref={(el) => { deleteButtons.current[m.id] = el; }} color="iconOnly" state="enabled" size="small" iconName="Trash2" ariaLabel="Delete your message" onClick={() => askToDelete(m.id)} />
                        </Tooltip>
                      )}
                    </>
                  )
                }
              >
                {editing ? (
                  // Edit works as the case 'Message edit' says.
                  <Composer
                    ref={field}
                    id="message-actions-hover-edit"
                    aria-label="Edit message"
                    value={draft}
                    onChange={setDraft}
                    onSubmit={save}
                    canSubmit={canSave}
                    disabled={saving}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.preventDefault();
                        e.stopPropagation();
                        cancelEditing();
                      }
                    }}
                    actions={
                      <Cluster gap="small">
                        <Button size="small" type="tertiary" state={saving ? 'disabled' : 'enabled'} label="Cancel" onClickButton={cancelEditing} />
                        <Button size="small" type="primary" state={canSave ? 'enabled' : 'disabled'} label="Save" loading={saving} onClickButton={save} />
                      </Cluster>
                    }
                  />
                ) : (
                  <Paragraph measure="none">{m.text}</Paragraph>
                )}
              </Message>
            );
          })}
        </Stack>
        <Composer
          ref={box}
          id="message-actions-hover-message"
          aria-label="Message"
          placeholder="Message the team"
          value={text}
          onChange={setText}
          onSubmit={send}
        />
      </Stack>
    </Center>
  );
}
```

## Option: More menu

Use when: There are more than four actions, or the product is used on a touch screen.

Uses: `Button`, `Center`, `Cluster`, `Composer`, `Heading`, `IconButton`, `Menu`, `MenuItem`, `Message`, `Paragraph`, `Popover`, `Stack`, `Tag`, `TimeStamp`, `Toaster`, `Tooltip`, `UserImage`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

type Row = { id: string; from: string; agent?: boolean; at: Date; text: string; edited?: boolean; reacted?: boolean };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The press kit is in the shared folder.' },
  { id: 'm2', from: 'Acme Agent', agent: true, at: new Date('2025-01-15T11:41:00Z'), text: 'I checked the press kit. Two images have no alt text.' },
  { id: 'm3', from: me, at: new Date('2025-01-15T11:44:00Z'), text: 'Thanks. I will add the alt text today.' },
];

export default function MessageActionsMenu() {
  const [thread, setThread] = useState(firstThread);
  const [text, setText] = useState('');
  // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
  const [menuRow, setMenuRow] = useState<Row | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  // The row whose footer asks to confirm the delete. One row at a time.
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  // One timer per request, so a save and a delete never clear each other's.
  const saveTimer = useRef<ReturnType<typeof setTimeout>>();
  const deleteTimer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const field = useRef<HTMLTextAreaElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const cancelDelete = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Each row's More button by row id, so focus can move to one when the thing that had it is gone.
  const moreButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // The clipboard answers later; by then the example may be gone.
  const mounted = useRef(true);

  // On unmount it stops the timers and closes every toast it opened.
  useEffect(() => () => {
    mounted.current = false;
    clearTimeout(saveTimer.current);
    clearTimeout(deleteTimer.current);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const editingRow = thread.find((m) => m.id === editingId);
  const canSave = !!editingRow && draft.trim() !== '' && draft.trim() !== editingRow.text;

  // A real app opens its reaction picker here; this one adds or removes a thumbs-up.
  function react(m: Row) {
    setThread((rows) => rows.map((r) => (r.id === m.id ? { ...r, reacted: !r.reacted } : r)));
  }

  // The menu closes when an item is chosen, so a copy shows a toast rather than a check.
  function copy(m: Row) {
    navigator.clipboard?.writeText(m.text).then(() => {
      if (!mounted.current) return;
      toastIds.current.push(toast({ type: 'success', message: 'Message copied.' }));
    }, () => {});
  }

  // A real app sends the task to the server here.
  function createTask(m: Row) {
    toastIds.current.push(toast({ type: 'success', message: `Task created from ${m.from}'s message.` }));
  }

  // A real app asks for a reason in a Modal, then sends the report.
  function report(m: Row) {
    toastIds.current.push(toast({ type: 'success', message: `${m.from}'s message reported to the workspace admins.` }));
  }

  function openMenu(m: Row, anchor: HTMLElement) {
    if (menuOpen && menuRow?.id === m.id) {
      closeMenu();
      return;
    }
    setMenuRow(m);
    setMenuAnchor(anchor);
    setMenuOpen(true);
  }

  // Escape, a click outside and every item close the menu. Popover's returnFocus gives focus back to More.
  function closeMenu() {
    setMenuOpen(false);
  }

  function choose(action: (m: Row) => void) {
    if (!menuRow) return;
    const m = menuRow;
    closeMenu();
    action(m);
  }

  // The field takes focus, with the caret after the text.
  function startEditing(m: Row) {
    setDraft(m.text);
    setEditingId(m.id);
    focusNext.current = () => {
      const end = field.current?.value.length ?? 0;
      field.current?.focus();
      field.current?.setSelectionRange(end, end);
    };
  }

  // The field that had focus is gone, so focus goes to the row's More button.
  function stopEditing(id: string) {
    setEditingId(null);
    focusNext.current = () => moreButtons.current[id]?.focus();
  }

  function cancelEditing() {
    if (saving || !editingId) return;
    stopEditing(editingId);
  }

  function save() {
    if (saving || !canSave || !editingId) return;
    const id = editingId;
    const value = draft.trim();
    setSaving(true);
    // Stands in for the request to the server.
    saveTimer.current = setTimeout(() => {
      setSaving(false);
      setThread((rows) => rows.map((m) => (m.id === id ? { ...m, text: value, edited: true } : m)));
      stopEditing(id);
    }, 1200);
  }

  // The confirm opens in the row's footer, with focus on 'Cancel'.
  function askToDelete(m: Row) {
    setConfirmingId(m.id);
    focusNext.current = () => cancelDelete.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's More button.
  function keepMessage() {
    if (deleting || !confirmingId) return;
    const id = confirmingId;
    setConfirmingId(null);
    focusNext.current = () => moreButtons.current[id]?.focus();
  }

  function confirmDelete() {
    if (deleting || !confirmingId) return;
    const id = confirmingId;
    const next = thread[thread.findIndex((m) => m.id === id) + 1];
    setDeleting(true);
    // Stands in for the request to the server.
    deleteTimer.current = setTimeout(() => {
      setDeleting(false);
      setConfirmingId(null);
      setThread((rows) => rows.filter((m) => m.id !== id));
      toastIds.current.push(toast({ type: 'success', message: 'Message deleted.' }));
      // The row is gone: focus goes to the next row's More button, or to the message box when none follows.
      // If the next row's button is not on screen, focus goes to the message box.
      focusNext.current = () => ((next ? moreButtons.current[next.id] : null) ?? box.current)?.focus();
    }, 1200);
  }

  function send() {
    // A real app sends the message to the server here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), text: text.trim() }]);
    setText('');
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Launch plan</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m) => {
            const editing = m.id === editingId;
            const confirming = m.id === confirmingId;
            return (
              <Message
                key={m.id}
                aria-label={m.agent ? `${m.from}, agent` : m.from}
                avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot} decorative /> : <UserImage userHandle={m.from} decorative />}
                name={m.from}
                meta={
                  <>
                    {m.agent && <Tag variant="contained" size="small" label="Agent" />}
                    <TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />
                    {m.agent && <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>}
                    {m.edited && <Paragraph size="caption" tone="secondary" measure="none">(edited)</Paragraph>}
                  </>
                }
                footer={
                  m.reacted || confirming ? (
                    <Stack gap="small">
                      {m.reacted && <Tag variant="contained" size="small" state="selected" label="👍 1" aria-label="Thumbs up, 1 reaction" />}
                      {confirming && (
                        // The confirm is in the row, as the case 'Delete confirm' says for a row in a dense list.
                        <Stack gap="small">
                          <Paragraph size="body2" measure="none">Delete this message?</Paragraph>
                          <Cluster gap="small">
                            <Button ref={cancelDelete} size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" aria-label="Cancel deleting your message" onClickButton={keepMessage} />
                            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" aria-label="Delete this message" loading={deleting} onClickButton={confirmDelete} />
                          </Cluster>
                        </Stack>
                      )}
                    </Stack>
                  ) : undefined
                }
                // One More button. Shown while the pointer is on the row or focus is in it, and always on a touch screen.
                // It stays on screen while its menu is open, though the pointer and focus are in the menu.
                actionsVisible={menuOpen && menuRow?.id === m.id}
                actions={
                  editing || confirming ? undefined : (
                    <Tooltip title="More">
                      <IconButton
                        ref={(el) => { moreButtons.current[m.id] = el; }}
                        color="iconOnly"
                        state={menuOpen && menuRow?.id === m.id ? 'selected' : 'enabled'}
                        size="small"
                        iconName="Ellipsis"
                        ariaLabel={`More actions for message from ${m.from}`}
                        aria-haspopup="menu"
                        aria-expanded={menuOpen && menuRow?.id === m.id}
                        onClick={(e: { currentTarget: HTMLElement }) => openMenu(m, e.currentTarget)}
                      />
                    </Tooltip>
                  )
                }
              >
                {editing ? (
                  // Edit works as the case 'Message edit' says.
                  <Composer
                    ref={field}
                    id="message-actions-menu-edit"
                    aria-label="Edit message"
                    value={draft}
                    onChange={setDraft}
                    onSubmit={save}
                    canSubmit={canSave}
                    disabled={saving}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.preventDefault();
                        e.stopPropagation();
                        cancelEditing();
                      }
                    }}
                    actions={
                      <Cluster gap="small">
                        <Button size="small" type="tertiary" state={saving ? 'disabled' : 'enabled'} label="Cancel" onClickButton={cancelEditing} />
                        <Button size="small" type="primary" state={canSave ? 'enabled' : 'disabled'} label="Save" loading={saving} onClickButton={save} />
                      </Cluster>
                    }
                  />
                ) : (
                  <Paragraph measure="none">{m.text}</Paragraph>
                )}
              </Message>
            );
          })}
        </Stack>
        <Composer
          ref={box}
          id="message-actions-menu-message"
          aria-label="Message"
          placeholder="Message the team"
          value={text}
          onChange={setText}
          onSubmit={send}
        />
      </Stack>
      {/* A navigable Menu focuses its first item and takes the arrow keys, Home, End and letters. */}
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={closeMenu} returnFocus>
        <Menu navigable aria-label="Message actions" width={200}>
          <MenuItem size="small" iconName="SmilePlus" label="Add Reaction" onClick={() => choose(react)} />
          <MenuItem size="small" iconName="Copy" label="Copy" onClick={() => choose(copy)} />
          {menuRow?.from === me && <MenuItem size="small" iconName="Pencil" label="Edit" onClick={() => choose(startEditing)} />}
          <MenuItem size="small" iconName="ClipboardPlus" label="Create Task" onClick={() => choose(createTask)} />
          {menuRow?.from !== me && <MenuItem size="small" iconName="Flag" label="Report" onClick={() => choose(report)} />}
          {menuRow?.from === me && <MenuItem size="small" color="danger" iconName="Trash2" label="Delete" onClick={() => choose(askToDelete)} />}
        </Menu>
      </Popover>
    </Center>
  );
}
```

## Native

On Apple put the actions in the row's `contextMenu`: Copy, Edit, Add Reaction, Create Task and Report, with Delete last in the `.destructive` role. Delete asks in a system `confirmationDialog`, not in the row.

Seen in: Scindo.
