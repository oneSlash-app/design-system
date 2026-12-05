'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Checkbox from '../../components/checkBox';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Modal from '../../components/modal';
import Tag from '../../components/tag';
import EmptyBox from '../../components/emptyBox';
import TableContainer from '../../components/tableContainer';
import TableHeader from '../../components/tableHeader';
import TableHeaderCell from '../../components/tableHeaderCell';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';

type Task = { id: string; title: string; assignee: string | null; done: boolean };

// A real app reads this from the session.
const me = 'Dana Lee';

// A real app reads these from the server. They all fit on one page.
const firstTasks: Task[] = [
  { id: 't1', title: 'Write the launch email', assignee: 'Ben Carter', done: false },
  { id: 't2', title: 'Update the pricing page', assignee: 'Dana Lee', done: false },
  { id: 't3', title: 'Check the plan table on a phone', assignee: 'Omar Reyes', done: false },
  { id: 't4', title: 'Send the press kit', assignee: 'Mia Park', done: true },
  { id: 't5', title: 'Book the launch call', assignee: null, done: false },
  { id: 't6', title: 'Review the help article', assignee: 'Ben Carter', done: false },
  { id: 't7', title: 'Record the demo video', assignee: 'Omar Reyes', done: false },
  { id: 't8', title: 'Translate the FAQ', assignee: null, done: false },
];

const plural = (n: number) => `${n} ${n === 1 ? 'task' : 'tasks'}`;

// Names up to three tasks, then counts the rest: 'A', 'B' and 2 more tasks.
function nameTasks(list: Task[]) {
  const names = list.slice(0, 3).map((t) => `'${t.title}'`);
  const rest = list.length - names.length;
  if (rest > 0) return `${names.join(', ')} and ${rest} more ${rest === 1 ? 'task' : 'tasks'}`;
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export default function BulkActionsList() {
  const [tasks, setTasks] = useState(firstTasks);
  // Opens with three tasks picked, so the bar shows.
  const [picked, setPicked] = useState<string[]>(['t1', 't3', 't5']);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // The tasks the confirm names. They stay set while the Modal fades out.
  const [toDelete, setToDelete] = useState<Task[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  // Holds the header Checkbox. Checkbox takes no ref, so focus goes to the box inside this line.
  const headerBox = useRef<HTMLParagraphElement>(null);
  // With no task left there is no header Checkbox, so focus goes to Add Task.
  const addTask = useRef<HTMLButtonElement | HTMLAnchorElement | null>(null);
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

  const headerCheckbox = () => headerBox.current?.querySelector('input') ?? addTask.current;
  const pickedTasks = tasks.filter((t) => picked.includes(t.id));
  const count = pickedTasks.length;
  const all = tasks.length > 0 && count === tasks.length;

  function toggle(id: string, on: boolean) {
    setPicked((list) => (on ? [...list, id] : list.filter((x) => x !== id)));
  }

  // Mixed or empty: pick every task. All picked: pick none.
  function toggleAll(on: boolean) {
    setPicked(on ? tasks.map((t) => t.id) : []);
  }

  // The bar and its Buttons go, so focus goes to the header Checkbox.
  function clearSelection() {
    setPicked([]);
    focusNext.current = () => headerCheckbox()?.focus();
  }

  function update(change: (t: Task) => Task, message: string) {
    setTasks((list) => list.map((t) => (picked.includes(t.id) ? change(t) : t)));
    toastIds.current.push(toast({ type: 'success', message }));
  }

  function choose(action: () => void) {
    setMenuOpen(false);
    action();
  }

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function closeConfirm() {
    if (deleting) return;
    setConfirming(false);
  }

  function deletePicked() {
    if (deleting) return;
    const ids = toDelete.map((t) => t.id);
    setDeleting(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setDeleting(false);
      setTasks((list) => list.filter((t) => !ids.includes(t.id)));
      setPicked([]);
      setConfirming(false);
      toastIds.current.push(toast({ type: 'success', message: `${plural(ids.length)} deleted.` }));
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Launch tasks</Heading>
        {/* The toolbar. While any task is picked, the bar takes its place. */}
        <Cluster justify="between">
          {/* On the page from the start, so each new count is heard once. */}
          <Paragraph id="bulk-actions-list-count" role="status" size="body2" measure="none">
            {count > 0 ? `${count} selected` : plural(tasks.length)}
          </Paragraph>
          {count > 0 ? (
            <Cluster gap="small">
              <Button size="small" type="secondary" state="enabled" label="Mark Done" onClickButton={() => update((t) => ({ ...t, done: true }), `${plural(count)} marked done.`)} />
              <Button size="small" type="secondary" color="danger" state="enabled" label="Delete" onClickButton={() => { setToDelete(pickedTasks); setConfirming(true); }} />
              <Tooltip title="More">
                <IconButton
                  color="iconOnly"
                  state={menuOpen ? 'selected' : 'enabled'}
                  size="small"
                  iconName="Ellipsis"
                  ariaLabel={`More actions for ${plural(count)}`}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  onClick={(e: { currentTarget: HTMLElement }) => {
                    setMenuAnchor(e.currentTarget);
                    setMenuOpen((o) => !o);
                  }}
                />
              </Tooltip>
              <Button size="small" type="tertiary" state="enabled" label="Clear Selection" onClickButton={clearSelection} />
            </Cluster>
          ) : (
            <Button ref={addTask} size="small" type="secondary" state="enabled" label="Add Task" decoIcon="Plus" onClickButton={() => console.info('Open the new task form')} />
          )}
        </Cluster>

        {tasks.length === 0 ? (
          <EmptyBox size="large" text="No tasks" secondText="Tasks you add to this project appear here." />
        ) : (
          <TableContainer aria-label="Launch tasks" minWidth="520px">
            <TableHeader>
              <TableRow>
                <TableHeaderCell width="48px">
                  <Paragraph ref={headerBox} measure="none">
                    <Checkbox aria-label="Select all tasks" checked={all} indeterminate={count > 0 && !all} onChange={toggleAll} />
                  </Paragraph>
                </TableHeaderCell>
                <TableHeaderCell>Task</TableHeaderCell>
                <TableHeaderCell width="140px">Assignee</TableHeaderCell>
                <TableHeaderCell width="80px">Status</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {tasks.map((t) => (
              <TableRow key={t.id}>
                <TableCell width="48px">
                  <Checkbox aria-label={`Select ${t.title}`} checked={picked.includes(t.id)} onChange={(on) => toggle(t.id, on)} />
                </TableCell>
                <TableCell>{t.title}</TableCell>
                <TableCell width="140px">{t.assignee ?? 'No one'}</TableCell>
                <TableCell width="80px">
                  <Tag variant="textOnly" size="small" label={t.done ? 'Done' : 'Open'} />
                </TableCell>
              </TableRow>
            ))}
          </TableContainer>
        )}
      </Stack>

      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label={`Actions for ${plural(count)}`} width={200}>
          <MenuItem size="small" iconName="UserCheck" label="Assign to Me" onClick={() => choose(() => update((t) => ({ ...t, assignee: me }), `${plural(count)} assigned to you.`))} />
          <MenuItem size="small" iconName="UserX" label="Unassign" onClick={() => choose(() => update((t) => ({ ...t, assignee: null }), `${plural(count)} unassigned.`))} />
        </Menu>
      </Popover>

      {/* After a delete the bar is gone, so the Modal gives focus to the header Checkbox. Cancel gives it back to Delete. */}
      <Modal
        isOpen={confirming}
        size="small"
        title={`Delete ${toDelete.length} ${toDelete.length === 1 ? 'Task' : 'Tasks'}`}
        onClose={closeConfirm}
        returnFocus={headerCheckbox}
        actions={
          <>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={closeConfirm} />
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={deletePicked} />
          </>
        }
      >
        <Paragraph measure="none">{`This deletes ${nameTasks(toDelete)}.`}</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Their comments and files go too.</Paragraph>
      </Modal>
    </Center>
  );
}
