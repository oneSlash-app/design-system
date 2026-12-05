# Bulk actions

A person picks several rows of a list or a table and does one thing to all of them at once.

For: an app

## Do

- Give each row a `Checkbox` named for its row: 'Select Write the launch email'.
- Put a header `Checkbox` above the rows, named for what it picks: 'Select all tasks'. Set `indeterminate` when some rows are picked, and `checked` when all are.
- Pick every row with the header Checkbox when some are picked, and none when all are.
- Replace the toolbar with a bar while any row is picked. It says the count, '3 selected', then up to two Buttons, a More menu and a tertiary 'Clear Selection'.
- Give the count `role="status"` and keep it on the page, so a screen reader hears each new count once.
- Name the More menu for the rows it acts on: 'More actions for 3 tasks'. Follow the case 'More menu'.
- Follow the case 'Data table page' for a table over many pages. The header Checkbox picks the rows of the page shown.
- Offer 'Select All 240' as a text Button in the bar of a paged table, until every row is picked. Focus then goes to 'Clear Selection'.
- Keep the picked rows when the person changes page, sorts or comes back.
- Confirm a delete as the case 'Delete confirm' does for many things at once: a small Modal titled with the count, 'Delete 3 Invoices', that names what goes.
- Move focus to the header Checkbox after 'Clear Selection' and after a delete, because the bar and its Buttons are gone.
- Stay on the same page after a delete if it still has rows, or go to the last page that does.
- Show the case 'Empty list' in the table's place when a delete leaves no rows. Focus goes to its Button.
- Say what happened in a toast that counts: '3 invoices deleted.'

## Don't

- Do not make Cmd-click or Shift-click the only way to pick rows. A Checkbox works for a keyboard, a screen reader and touch.
- Do not make dragging the only way to act on picked rows. Give each action a Button or a menu item.
- Do not drop the picked rows when the page changes.
- Do not say 'Select All' with no count on a paged table. Say how many it picks.
- Do not show the bar and the toolbar at once.

## Option: Ticks on one page

Use when: A list whose rows all fit on one page, such as the tasks of a project.

Uses: `Button`, `Center`, `Checkbox`, `Cluster`, `EmptyBox`, `Heading`, `IconButton`, `Menu`, `MenuItem`, `Modal`, `Paragraph`, `Popover`, `Stack`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Tag`, `Toaster`, `Tooltip`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Checkbox from 'oneslash-design-system/components/checkBox';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Modal from 'oneslash-design-system/components/modal';
import Tag from 'oneslash-design-system/components/tag';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: Ticks across pages

Use when: A table over many pages, where the person may want every row, not only the ones they see.

Uses: `Button`, `Center`, `Checkbox`, `Cluster`, `EmptyBox`, `IconButton`, `Menu`, `MenuItem`, `Modal`, `Pagination`, `Paragraph`, `Popover`, `Stack`, `Surface`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `Tag`, `TitleBar`, `Toaster`, `Tooltip`, `dismissToast`, `formatCount`, `formatMoney`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Checkbox from 'oneslash-design-system/components/checkBox';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Modal from 'oneslash-design-system/components/modal';
import Tag from 'oneslash-design-system/components/tag';
import Surface from 'oneslash-design-system/components/surface';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Pagination from 'oneslash-design-system/components/pagination';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { formatCount, formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;
type Status = 'Paid' | 'Past due';
type Invoice = { id: string; number: string; customer: string; date: string; cents: number; status: Status };

const customers = ['Northwind', 'Harbor Studio', 'Lumen Labs', 'Pine and Co', 'Cedar Works', 'Bright Dental', 'Maple Design', 'Atlas Freight'];
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// A real app asks the server for one page. This makes the 240 invoices the server would hold, newest first.
const firstInvoices: Invoice[] = Array.from({ length: 240 }, (_, i) => {
  const day = new Date(Date.UTC(2026, 10, 16 - i));
  return {
    id: `inv-${i}`,
    number: `INV-${1290 - i}`,
    customer: customers[(i * 5 + 1) % customers.length],
    date: `${monthNames[day.getUTCMonth()]} ${day.getUTCDate()}, ${day.getUTCFullYear()}`,
    cents: 2400 + ((i * 5303) % 40000),
    status: i % 11 === 4 ? 'Past due' : 'Paid',
  };
});

const PAGE_SIZE = 25;
const plural = (n: number) => `${formatCount(n)} ${n === 1 ? 'invoice' : 'invoices'}`;

// Names up to three invoices, then counts the rest: INV-1290, INV-1289 and 23 more.
function nameInvoices(list: Invoice[]) {
  const names = list.slice(0, 3).map((inv) => inv.number);
  const rest = list.length - names.length;
  if (rest > 0) return `${plural(list.length)}: ${names.join(', ')} and ${formatCount(rest)} more`;
  if (names.length <= 1) return names[0] ?? '';
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

export default function BulkActionsPagedTable() {
  const [invoices, setInvoices] = useState(firstInvoices);
  const [page, setPage] = useState(1);
  // The picked invoices by id, on any page. Opens with three picked, so the bar shows.
  const [picked, setPicked] = useState<string[]>(['inv-0', 'inv-1', 'inv-3']);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // The invoices the confirm names. They stay set while the Modal fades out.
  const [toDelete, setToDelete] = useState<Invoice[]>([]);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const clearButton = useRef<Focusable>(null);
  // With no invoice left there is no header Checkbox, so focus goes to the empty state's Button.
  const createButton = useRef<Focusable>(null);
  // Holds the header Checkbox. Checkbox takes no ref, so focus goes to the box inside this line.
  const headerBox = useRef<HTMLParagraphElement>(null);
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

  const headerCheckbox = () => headerBox.current?.querySelector('input') ?? createButton.current;
  const pageCount = Math.ceil(invoices.length / PAGE_SIZE);
  const rows = invoices.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const pickedInvoices = invoices.filter((inv) => picked.includes(inv.id));
  const count = pickedInvoices.length;
  const everyRow = count > 0 && count === invoices.length;
  // The header Checkbox speaks for the page shown.
  const onPage = rows.filter((inv) => picked.includes(inv.id)).length;
  const wholePage = rows.length > 0 && onPage === rows.length;

  function toggle(id: string, on: boolean) {
    setPicked((list) => (on ? [...list, id] : list.filter((x) => x !== id)));
  }

  // Mixed or empty: pick every row on this page. All picked: unpick them. Rows on other pages stay as they are.
  function togglePage(on: boolean) {
    const ids = rows.map((inv) => inv.id);
    setPicked((list) => (on ? [...list.filter((x) => !ids.includes(x)), ...ids] : list.filter((x) => !ids.includes(x))));
  }

  // 'Select All 240' goes away once every row is picked, so focus goes to 'Clear Selection'.
  function pickEveryRow() {
    setPicked(invoices.map((inv) => inv.id));
    focusNext.current = () => clearButton.current?.focus();
  }

  // The bar and its Buttons go, so focus goes to the header Checkbox.
  function clearSelection() {
    setPicked([]);
    focusNext.current = () => headerCheckbox()?.focus();
  }

  function choose(action: () => void) {
    setMenuOpen(false);
    action();
  }

  function markPaid() {
    setInvoices((list) => list.map((inv) => (picked.includes(inv.id) ? { ...inv, status: 'Paid' } : inv)));
    toastIds.current.push(toast({ type: 'success', message: `${plural(count)} marked as paid.` }));
  }

  // Escape, a click outside and Cancel all close it, except while the request runs.
  function closeConfirm() {
    if (deleting) return;
    setConfirming(false);
  }

  function deletePicked() {
    if (deleting) return;
    const ids = toDelete.map((inv) => inv.id);
    setDeleting(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setDeleting(false);
      const left = invoices.filter((inv) => !ids.includes(inv.id));
      setInvoices(left);
      // Fewer pages may be left: stay on this page if it still exists, or go to the last one.
      setPage((p) => Math.min(p, Math.max(1, Math.ceil(left.length / PAGE_SIZE))));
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
        {/* The case 'Data table page' adds search, a filter and sorting here. */}
        <Stack gap="small">
          <TitleBar title="Invoices" id="bulk-actions-paged-table-top" />
          <Paragraph tone="secondary" size="body2" measure="none">{plural(invoices.length)}</Paragraph>
        </Stack>

        {/* The toolbar. While any invoice is picked, the bar takes its place. */}
        <Cluster justify="between">
          <Cluster gap="small">
            {/* On the page from the start, so each new count is heard once. */}
            <Paragraph id="bulk-actions-paged-table-count" role="status" size="body2" measure="none">
              {count > 0 ? `${formatCount(count)} selected` : ''}
            </Paragraph>
            {count > 0 && !everyRow && (
              <Button size="small" type="textOnly" state="enabled" label={`Select All ${formatCount(invoices.length)}`} onClickButton={pickEveryRow} />
            )}
          </Cluster>
          {count > 0 ? (
            <Cluster gap="small">
              <Button size="small" type="secondary" state="enabled" label="Export" onClickButton={() => toastIds.current.push(toast({ type: 'success', message: `Export of ${plural(count)} sent to dana@acme.example.` }))} />
              <Button size="small" type="secondary" color="danger" state="enabled" label="Delete" onClickButton={() => { setToDelete(pickedInvoices); setConfirming(true); }} />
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
              <Button ref={clearButton} size="small" type="tertiary" state="enabled" label="Clear Selection" onClickButton={clearSelection} />
            </Cluster>
          ) : invoices.length === 0 ? null : (
            <Button size="small" type="secondary" state="enabled" label="Export All" onClickButton={() => toastIds.current.push(toast({ type: 'success', message: `Export of ${plural(invoices.length)} sent to dana@acme.example.` }))} />
          )}
        </Cluster>

        {invoices.length === 0 ? (
          // The case 'Empty list' takes the table's place.
          <Surface minHeight="tall" align="center">
            <EmptyBox
              size="large"
              text="No invoices yet"
              secondText="Your next invoice appears here after the next payment."
              action={<Button ref={createButton} size="medium" type="secondary" state="enabled" label="Create Invoice" onClickButton={() => console.info('Open the new invoice form')} />}
            />
          </Surface>
        ) : (
          <TableContainer aria-label="Invoices" minWidth="640px">
            <TableHeader>
              <TableRow>
                <TableHeaderCell width="48px">
                  <Paragraph ref={headerBox} measure="none">
                    <Checkbox aria-label="Select all invoices on this page" checked={wholePage} indeterminate={onPage > 0 && !wholePage} onChange={togglePage} />
                  </Paragraph>
                </TableHeaderCell>
                <TableHeaderCell width="110px">Invoice</TableHeaderCell>
                <TableHeaderCell>Customer</TableHeaderCell>
                <TableHeaderCell width="130px">Date</TableHeaderCell>
                <TableHeaderCell width="120px" align="right">Amount</TableHeaderCell>
                <TableHeaderCell width="100px">Status</TableHeaderCell>
              </TableRow>
            </TableHeader>
            {rows.map((inv) => (
              <TableRow key={inv.id}>
                <TableCell width="48px">
                  <Checkbox aria-label={`Select ${inv.number}`} checked={picked.includes(inv.id)} onChange={(on) => toggle(inv.id, on)} />
                </TableCell>
                <TableCell width="110px">{inv.number}</TableCell>
                <TableCell>{inv.customer}</TableCell>
                <TableCell width="130px">{inv.date}</TableCell>
                <TableCell width="120px" align="right">{formatMoney(inv.cents / 100)}</TableCell>
                <TableCell width="100px">
                  {inv.status === 'Past due' ? <Tag variant="dot" size="small" color="error" label={inv.status} /> : <Tag variant="textOnly" size="small" label={inv.status} />}
                </TableCell>
              </TableRow>
            ))}
          </TableContainer>
        )}

        {/* Changing page keeps the picked invoices. A real app also passes `getHref`, so each page has an address. */}
        <Pagination aria-label="Invoice pages" page={page} pageCount={pageCount} onPageChange={setPage} scrollTargetId="bulk-actions-paged-table-top" />
      </Stack>

      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label={`Actions for ${plural(count)}`} width={200}>
          <MenuItem size="small" iconName="Mail" label="Send Receipts" onClick={() => choose(() => toastIds.current.push(toast({ type: 'success', message: `Receipts for ${plural(count)} sent.` })))} />
          <MenuItem size="small" iconName="Check" label="Mark as Paid" onClick={() => choose(markPaid)} />
        </Menu>
      </Popover>

      {/* After a delete the bar is gone, so the Modal gives focus to the header Checkbox. Cancel gives it back to Delete. */}
      <Modal
        isOpen={confirming}
        size="small"
        title={`Delete ${formatCount(toDelete.length)} ${toDelete.length === 1 ? 'Invoice' : 'Invoices'}`}
        onClose={closeConfirm}
        returnFocus={headerCheckbox}
        actions={
          <>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={closeConfirm} />
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={deletePicked} />
          </>
        }
      >
        <Paragraph measure="none">{`This deletes ${nameInvoices(toDelete)}.`}</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">Payments made on them stay in Payments.</Paragraph>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple put the list in edit mode with `EditButton`, bind a `Set` of ids to the `List` selection, and show the actions in a bottom toolbar. On Android show a contextual top bar with the count and the actions while any row is picked.
