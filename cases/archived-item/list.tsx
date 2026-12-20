'use client';
import { useEffect, useRef, useState } from 'react';
import { Archive, ArchiveRestore, Ellipsis, Trash2 } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import TitleBar from '../../components/titleBar';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import EmptyBox from '../../components/emptyBox';
import Surface from '../../components/surface';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';

type Task = { id: string; name: string; by: string; on: string; messages: number };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server, newest first.
const firstTasks: Task[] = [
  { id: 'budget', name: 'Budget review', by: 'Ben Carter', on: 'Nov 12, 2026', messages: 14 },
  { id: 'q3', name: 'Q3 report', by: 'Dana Lee', on: 'Nov 9, 2026', messages: 32 },
  { id: 'hiring', name: 'Hiring plan', by: 'Omar Reyes', on: 'Oct 26, 2026', messages: 8 },
  { id: 'roadmap', name: 'Roadmap', by: 'Mia Park', on: 'Oct 16, 2026', messages: 21 },
];

export default function ArchivedItemList() {
  // Every row on the page. A task that was unarchived keeps its row until the person leaves.
  const [tasks, setTasks] = useState(firstTasks);
  const [unarchived, setUnarchived] = useState<string[]>([]);
  // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
  const [menuRow, setMenuRow] = useState<Task | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // The row that asks to confirm the delete. One row at a time.
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const cancelDelete = useRef<Focusable>(null);
  // Each row's More and Undo button by row id. One replaces the other, so focus moves between them.
  const moreButtons = useRef<Record<string, Focusable>>({});
  const undoButtons = useRef<Record<string, Focusable>>({});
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

  const count = tasks.filter((t) => !unarchived.includes(t.id)).length;

  function openMenu(t: Task, anchor: HTMLElement) {
    if (menuOpen && menuRow?.id === t.id) {
      setMenuOpen(false);
      return;
    }
    setMenuRow(t);
    setMenuAnchor(anchor);
    setMenuOpen(true);
  }

  // Every item closes the menu, and Escape and a click outside do too.
  function choose(action: (t: Task) => void) {
    if (!menuRow) return;
    const t = menuRow;
    setMenuOpen(false);
    action(t);
  }

  // No confirm: the task can be archived again. The row keeps its place and turns into one line.
  // The More button is gone, so focus goes to 'Undo' in the same place.
  // A real app puts the row back if the request fails, and says so in an error toast.
  function unarchive(t: Task) {
    setUnarchived((list) => [...list, t.id]);
    focusNext.current = () => undoButtons.current[t.id]?.focus();
  }

  // 'Undo' is gone once the row is back, so focus goes to the row's More button.
  function undo(t: Task) {
    setUnarchived((list) => list.filter((id) => id !== t.id));
    focusNext.current = () => moreButtons.current[t.id]?.focus();
  }

  // A delete cannot be put back, so the confirm opens in the row, with focus on 'Cancel'.
  function askToDelete(t: Task) {
    setConfirmingId(t.id);
    focusNext.current = () => cancelDelete.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's More button.
  function keepTask() {
    if (deleting || !confirmingId) return;
    const id = confirmingId;
    setConfirmingId(null);
    focusNext.current = () => moreButtons.current[id]?.focus();
  }

  function confirmDelete() {
    if (deleting || !confirmingId) return;
    const id = confirmingId;
    const at = tasks.findIndex((t) => t.id === id);
    const gone = tasks[at];
    const neighbor = tasks[at + 1] ?? tasks[at - 1];
    setDeleting(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setDeleting(false);
      setConfirmingId(null);
      setTasks((list) => list.filter((t) => t.id !== id));
      toastIds.current.push(toast({ type: 'success', message: `${gone.name} deleted.` }));
      // The row is gone: focus goes to the Button of the next row, or of the one before it when it was the last.
      focusNext.current = () => (neighbor ? moreButtons.current[neighbor.id] ?? undoButtons.current[neighbor.id] : null)?.focus();
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <TitleBar title="Archived tasks" />
          {tasks.length > 0 && (
            <Paragraph tone="secondary" size="body2" measure="none">{count === 1 ? '1 archived task' : `${count} archived tasks`}</Paragraph>
          )}
        </Stack>
        {tasks.length === 0 ? (
          <Surface minHeight="tall" align="center">
            <EmptyBox size="large" icon={Archive} text="No archived tasks" secondText="Tasks you archive appear here." />
          </Surface>
        ) : (
          // Each row is read on its own and nothing is sorted, so on a phone the rows stack and nothing scrolls sideways.
          <TableContainer aria-label="Archived tasks" minWidth="640px" stackOnPhone>
            <TableHeader>
              <TableRow>
                <TableHeaderCell>Name</TableHeaderCell>
                <TableHeaderCell width="150px">Archived by</TableHeaderCell>
                <TableHeaderCell width="130px">Archived on</TableHeaderCell>
                <TableHeaderCell width="168px">Actions</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {tasks.map((t) => {
              if (unarchived.includes(t.id)) {
                // The row keeps its place until the person leaves the page, so nothing jumps and 'Undo' has no timer.
                return (
                  <TableRow key={t.id}>
                    <TableCell>
                      <Paragraph size="body2" tone="secondary" measure="none">{t.name} unarchived.</Paragraph>
                    </TableCell>
                    {/* The same four cells as every row, so 'Undo' sits under 'Actions', where the More button was. */}
                    <TableCell width="150px">{null}</TableCell>
                    <TableCell width="130px">{null}</TableCell>
                    <TableCell width="168px">
                      <Button ref={(el) => { undoButtons.current[t.id] = el; }} size="small" type="tertiary" state="enabled" label="Undo" aria-label={`Undo unarchiving ${t.name}`} onClickButton={() => undo(t)} />
                    </TableCell>
                  </TableRow>
                );
              }
              const confirming = t.id === confirmingId;
              return (
                <TableRow key={t.id}>
                  <TableCell>
                    <Stack gap="small">
                      {t.name}
                      {confirming && <Paragraph size="body2" tone="secondary" measure="none">{`This deletes the task and its ${t.messages} messages. It cannot be undone.`}</Paragraph>}
                    </Stack>
                  </TableCell>
                  <TableCell width="150px" label="Archived by">{t.by}</TableCell>
                  <TableCell width="130px" label="Archived on">{t.on}</TableCell>
                  {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                  <TableCell width="168px">
                    {confirming ? (
                      <Cluster gap="small">
                        <Button ref={cancelDelete} size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel deleting ${t.name}`} onClickButton={keepTask} />
                        <Button size="small" type="primary" color="danger" state="enabled" label="Delete" aria-label={`Delete ${t.name}`} loading={deleting} onClickButton={confirmDelete} />
                      </Cluster>
                    ) : (
                      <Tooltip title="More">
                        <IconButton
                          ref={(el) => { moreButtons.current[t.id] = el; }}
                          color="iconOnly"
                          state={menuOpen && menuRow?.id === t.id ? 'selected' : 'enabled'}
                          size="small"
                          icon={Ellipsis}
                          ariaLabel={`More actions for ${t.name}`}
                          aria-haspopup="menu"
                          aria-expanded={menuOpen && menuRow?.id === t.id}
                          onClick={(e: { currentTarget: HTMLElement }) => openMenu(t, e.currentTarget)}
                        />
                      </Tooltip>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableContainer>
        )}
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label={menuRow ? `Actions for ${menuRow.name}` : 'Task actions'} width={200}>
          <MenuItem size="small" icon={ArchiveRestore} label="Unarchive" onClick={() => choose(unarchive)} />
          <Line />
          {/* Delete is last, and danger. */}
          <MenuItem size="small" color="danger" icon={Trash2} label="Delete" onClick={() => choose(askToDelete)} />
        </Menu>
      </Popover>
    </Center>
  );
}
