'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Modal from '../../components/modal';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

type Row = { id: string; from: string; agent?: boolean; at: Date; text: string; edited?: boolean; reacted?: boolean };

const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2025-01-15T11:40:00Z'), text: 'The press kit is in the shared folder.' },
  { id: 'm2', from: 'Acme Agent', agent: true, at: new Date('2025-01-15T11:41:00Z'), text: 'I checked the press kit. Two images have no alt text.' },
  { id: 'm3', from: me, at: new Date('2025-01-15T11:44:00Z'), text: 'Thanks. I will add the alt text today.' },
];

export default function MessageActionsMenu() {
  const [thread, setThread] = useState(firstThread);
  // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
  const [menuRow, setMenuRow] = useState<Row | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  // The row a confirm asks about. It stays set while the Modal fades out, so the body keeps its text.
  const [deleteTarget, setDeleteTarget] = useState<Row | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const field = useRef<HTMLTextAreaElement>(null);
  // The clipboard answers later; by then the example may be gone.
  const mounted = useRef(true);

  // On unmount it stops the timers and closes every toast it opened.
  useEffect(() => () => {
    mounted.current = false;
    clearTimeout(timer.current);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  // When the edit field opens, focus it with the caret after the text.
  useEffect(() => {
    if (!editingId || !field.current) return;
    const end = field.current.value.length;
    field.current.focus();
    field.current.setSelectionRange(end, end);
  }, [editingId]);

  const editingRow = thread.find((m) => m.id === editingId);
  const canSave = !!editingRow && draft.trim() !== '' && draft.trim() !== editingRow.text;

  // A real app opens its reaction picker here; this one adds or removes a thumbs-up.
  function react(id: string) {
    setThread((rows) => rows.map((m) => (m.id === id ? { ...m, reacted: !m.reacted } : m)));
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

  function startEditing(m: Row) {
    setDraft(m.text);
    setEditingId(m.id);
  }

  function cancelEditing() {
    if (saving) return;
    setEditingId(null);
  }

  function save() {
    if (saving || !canSave || !editingId) return;
    const id = editingId;
    const text = draft.trim();
    setSaving(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setSaving(false);
      setThread((rows) => rows.map((m) => (m.id === id ? { ...m, text, edited: true } : m)));
      setEditingId(null);
    }, 1200);
  }

  function openDelete(m: Row) {
    setDeleteTarget(m);
    setDeleteOpen(true);
  }

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function closeDelete() {
    if (deleting) return;
    setDeleteOpen(false);
  }

  function confirmDelete() {
    if (deleting || !deleteTarget) return;
    const id = deleteTarget.id;
    setDeleting(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setDeleting(false);
      setDeleteOpen(false);
      setThread((rows) => rows.filter((m) => m.id !== id));
      toastIds.current.push(toast({ type: 'success', message: 'Message deleted.' }));
    }, 1200);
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
            return (
              <Message
                key={m.id}
                aria-label={m.agent ? `${m.from}, agent` : m.from}
                avatar={m.agent ? <UserImage userHandle={m.from} icon={Bot} /> : <UserImage userHandle={m.from} />}
                name={m.from}
                meta={
                  <>
                    {m.agent && <Tag variant="contained" size="small" label="Agent" />}
                    <TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />
                    {m.agent && <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>}
                    {m.edited && <Paragraph size="caption" tone="secondary" measure="none">(edited)</Paragraph>}
                  </>
                }
                footer={m.reacted ? <Tag variant="contained" size="small" state="selected" label="👍 1" aria-label="Thumbs up, 1 reaction, you reacted" /> : undefined}
                // One More button. Shown while the pointer is on the row or focus is in it, and always on a touch screen.
                // It stays on screen while its menu is open, though the pointer and focus are in the menu.
                actionsVisible={menuOpen && menuRow?.id === m.id}
                actions={
                  editing ? undefined : (
                    <Tooltip title="More">
                      <IconButton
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
      </Stack>
      {/* A navigable Menu focuses its first item and takes the arrow keys, Home, End and letters. */}
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={closeMenu} returnFocus>
        <Menu navigable aria-label="Message actions" width={200}>
          <MenuItem size="small" iconName="SmilePlus" label="React" onClick={() => choose((m) => react(m.id))} />
          <MenuItem size="small" iconName="Copy" label="Copy" onClick={() => choose(copy)} />
          {menuRow?.from === me && <MenuItem size="small" iconName="Pencil" label="Edit" onClick={() => choose(startEditing)} />}
          <MenuItem size="small" iconName="ClipboardPlus" label="Create Task" onClick={() => choose(createTask)} />
          {menuRow?.from !== me && <MenuItem size="small" iconName="Flag" label="Report" onClick={() => choose(report)} />}
          {menuRow?.from === me && <MenuItem size="small" color="danger" iconName="Trash2" label="Delete" onClick={() => choose(openDelete)} />}
        </Menu>
      </Popover>
      <Modal
        isOpen={deleteOpen}
        size="small"
        title="Delete Message"
        onClose={closeDelete}
        actions={
          <>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={closeDelete} />
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={confirmDelete} />
          </>
        }
      >
        <Paragraph measure="none">This deletes your message &apos;{deleteTarget?.text}&apos; for everyone in Launch plan.</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">The rest of the thread stays as it is.</Paragraph>
      </Modal>
    </Center>
  );
}
