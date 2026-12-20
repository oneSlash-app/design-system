# Archived item

A thing was archived, such as a task. It is kept and can be read, but nobody can add to it until someone unarchives it.

For: an app

## Do

- Show one info `Alert` at the top of an archived item: 'Archived on Nov 12, 2026. Unarchive it to send messages.' Give it `autoDismiss={false}` and no close button.
- Pass an 'Unarchive' Button as the Alert's `action`, named for the item: 'Unarchive Budget review'.
- Show the item's fields with `readOnly`, as the case 'No access' does, so the person can still read, select and copy the values.
- Leave the `Composer` out while the item is archived, and every Button that would change the item. The Alert says how to get them back.
- Unarchive at once, with no confirm, because the item can be archived again.
- Take the Alert away after 'Unarchive' on the item, make the fields editable, show the `Composer` and move focus to it. Show no 'Undo' there: the item's own 'Archive' is the way back.
- Give archived items a page of their own, as the case 'Data table page' says: a `TitleBar`, the count with its unit, and a named table.
- Show the name, who archived it and when in each row: 'Budget review', 'Ben Carter', 'Nov 12, 2026'.
- Give the table `stackOnPhone`, as the case 'Delete confirm' says. Its columns are not compared or sorted, so it stacks on a phone. A table that is sorted scrolls in its named region instead, as the case 'Data table page' says.
- Give each row one More menu, named for the row, with 'Unarchive' first, then a `Line` and a danger 'Delete'. Follow the case 'More menu'.
- Turn the row into one line after 'Unarchive', as the case 'Undo' says: 'Budget review unarchived.' with 'Undo' where the More button was. Move focus to 'Undo'.
- Keep that row until the person leaves the page. 'Undo' archives the item again, and focus goes back to the row's More button.
- Confirm 'Delete' in the row, as the case 'Delete confirm' says. Say what goes with the item, then show 'Cancel' and a danger 'Delete'.
- Show an `EmptyBox` when nothing is archived, as the rule 'An empty list says what will fill it' says: 'No archived tasks', then 'Tasks you archive appear here.'
- For `away`, pass `rowAction` to `ItemList`. Each row gets a small 'Archive' button, and a swipe of the row by touch does the same.
- For `away`, take the row out of `items` at once and show one line with 'Undo' above the list, as the case 'Undo' says.

## Don't

- Do not make the swipe the only way to archive. The button does the same.
- Do not delete from the archive list without the confirm in the row. A delete cannot be put back.
- Do not show archived things in the main list grayed out. They have a list of their own.
- Do not show a disabled `Composer` on an archived item. A disabled box does not say why.
- Do not use `disabled` fields. Disabled text is faint and cannot be focused.
- Do not ask for a confirm before 'Unarchive'. It can be put back.
- Do not put 'Undo' in a toast, and do not take the row's line away on a timer.
- Do not say that an item is archived by color alone. The Alert says it in words.

## Option: The archived item

Use when: A person opens something that was archived.

Uses: `Alert`, `Button`, `Center`, `Composer`, `Line`, `Message`, `Paragraph`, `Stack`, `TextField`, `TimeStamp`, `TitleBar`, `UserImage`

```tsx
'use client';
import { Fragment, useEffect, useRef, useState } from 'react';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import TextField from 'oneslash-design-system/components/textField';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Line from 'oneslash-design-system/components/line';
import Composer from 'oneslash-design-system/components/composer';
import { Center, Stack } from 'oneslash-design-system/components/layout';

// A real app reads this from the session.
const me = 'Dana Lee';

// `day` is the words of the date line over the first row of a day.
type Row = { id: string; from: string; at: Date; day: string; text: string };

// A real app reads these from the server. The task was archived on Nov 12, 2026.
const firstThread: Row[] = [
  { id: 'm1', from: 'Ben Carter', at: new Date('2026-11-10T14:40:00Z'), day: 'Tuesday, November 10, 2026', text: 'Every team has posted its numbers. The summary is in the shared folder.' },
  { id: 'm2', from: 'Omar Reyes', at: new Date('2026-11-10T14:52:00Z'), day: 'Tuesday, November 10, 2026', text: 'I checked the table against the invoices. It is right.' },
  { id: 'm3', from: 'Ben Carter', at: new Date('2026-11-10T15:05:00Z'), day: 'Tuesday, November 10, 2026', text: 'Then the review is done.' },
];

const FIVE_MINUTES = 5 * 60 * 1000;

// A follow-on row: the same sender as the row above, less than 5 minutes later and on the same day.
const followsOn = (rows: Row[], i: number) =>
  i > 0 && rows[i - 1].from === rows[i].from && rows[i - 1].day === rows[i].day && rows[i].at.getTime() - rows[i - 1].at.getTime() < FIVE_MINUTES;

export default function ArchivedItemItem() {
  // Opens archived, as if the person followed a link to an old task.
  const [archived, setArchived] = useState(true);
  const [description, setDescription] = useState('What each team spent against its plan this year, with a note on every plan that went over.');
  const [dueDate, setDueDate] = useState('Nov 10, 2026');
  const [thread, setThread] = useState(firstThread);
  const [text, setText] = useState('');
  const composer = useRef<HTMLTextAreaElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // No confirm and no 'Undo': it can be archived again. A real app has 'Archive' among the task's own actions,
  // which this example leaves out. The Alert and its Button go, the message box comes back, and focus goes to it.
  // A real app puts the Alert back if the request fails, and says so in an error toast.
  function unarchive() {
    setArchived(false);
    focusNext.current = () => composer.current?.focus();
  }

  function send() {
    // A real app sends the message to the server here and shows it at once.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date(), day: 'Today', text: text.trim() }]);
    setText('');
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <TitleBar title="Budget review" />
        {/* One line at the top says the task is archived, since when, and what 'Unarchive' gives back. It has no close button. */}
        {archived && (
          <Alert
            type="info"
            variant="inline"
            autoDismiss={false}
            message="Archived on Nov 12, 2026. Unarchive it to send messages."
            action={<Button size="small" type="secondary" state="enabled" label="Unarchive" aria-label="Unarchive Budget review" onClickButton={unarchive} />}
          />
        )}
        {/* Read-only, not disabled: the person can still read, select and copy the values. */}
        <Stack gap="medium">
          <TextField id="archived-item-description" label="Description" multiline maxRows={3} value={description} readOnly={archived} onChange={(e) => setDescription(e.target.value)} />
          <TextField id="archived-item-due" label="Due date" value={dueDate} readOnly={archived} onChange={(e) => setDueDate(e.target.value)} />
        </Stack>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          {thread.map((m, i) => (
            <Fragment key={m.id}>
              {/* A date line over the first row of each day. */}
              {(i === 0 || thread[i - 1].day !== m.day) && <Line label={m.day} />}
              <Message
                aria-label={m.from}
                compact={followsOn(thread, i)}
                avatar={<UserImage userHandle={m.from} decorative />}
                name={m.from}
                meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" hourCycle="12" />}
              >
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>
            </Fragment>
          ))}
        </Stack>
        {/* The message box is gone while the task is archived, not disabled. A disabled box says nothing about why. */}
        {!archived && (
          <Composer
            ref={composer}
            id="archived-item-message"
            aria-label="Message"
            placeholder="Message the team"
            value={text}
            onChange={setText}
            onSubmit={send}
          />
        )}
      </Stack>
    </Center>
  );
}
```

## Option: The list of archived items

Use when: A person looks for what was archived.

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `IconButton`, `Line`, `Menu`, `MenuItem`, `Paragraph`, `Popover`, `Stack`, `Surface`, `TableCell`, `TableContainer`, `TableHeader`, `TableHeaderCell`, `TableRow`, `TitleBar`, `Toaster`, `Tooltip`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Archive, ArchiveRestore, Ellipsis, Trash2 } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Surface from 'oneslash-design-system/components/surface';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableHeader from 'oneslash-design-system/components/tableHeader';
import TableHeaderCell from 'oneslash-design-system/components/tableHeaderCell';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: Archiving from a list

Use when: A person clears a list one item at a time, such as tasks that are done.

Uses: `Button`, `Cluster`, `ItemList`, `PageShell`, `Paragraph`, `Stack`, `Surface`, `TitleBar`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Archive } from 'lucide-react';
import Button from 'oneslash-design-system/components/button';
import ItemList from 'oneslash-design-system/components/itemList';
import PageShell from 'oneslash-design-system/components/pageShell';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Surface from 'oneslash-design-system/components/surface';
import TitleBar from 'oneslash-design-system/components/titleBar';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

const firstTasks = [
  { id: 'budget', label: 'Budget review', secondLabel: 'Dana Lee' },
  { id: 'hiring', label: 'Hiring plan', secondLabel: 'Ben Carter' },
  { id: 'launch', label: 'Launch checklist', secondLabel: 'Omar Reyes' },
  { id: 'critique', label: 'Design critique', secondLabel: 'Dana Lee' },
];

export default function ArchivedItemAway() {
  // A real app reads the tasks from the server and saves each change.
  const [archived, setArchived] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | undefined>();
  const [undoable, setUndoable] = useState<string | null>(null);
  const archivedButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const undoButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const tasks = firstTasks.filter((t) => !archived.includes(t.id));
  const last = firstTasks.find((t) => t.id === undoable);

  // The row is gone, so focus goes to 'Undo'.
  useEffect(() => {
    if (undoable) undoButton.current?.focus();
  }, [undoable]);

  function archive(id: string) {
    setArchived((ids) => [...ids, id]);
    setUndoable(id);
  }

  function undo() {
    setArchived((ids) => ids.filter((id) => id !== undoable));
    setUndoable(null);
    // 'Undo' goes away with its line, so focus goes to the Button above it first.
    archivedButton.current?.focus();
  }

  return (
    <PageShell>
      <Stack gap="large">
        {/* Opens the list of archived tasks */}
        <TitleBar title="Tasks" actions={<Button ref={archivedButton} size="medium" type="secondary" state="enabled" label="Archived" href="#archived" />} />
        {/* The line stays until the next action, with no timer. */}
        {last && (
          <Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Paragraph size="body2" measure="none">{last.label} archived.</Paragraph>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={`Undo archiving ${last.label}`} onClickButton={undo} />
            </Cluster>
          </Surface>
        )}
        {tasks.length > 0 ? (
          // Each row gets a small Archive button. On a phone a swipe of the row to either side does the same.
          <ItemList id="tasks" aria-label="Tasks" items={tasks} selectedId={openId} onSelect={setOpenId} rowAction={{ label: 'Archive', icon: Archive, onAction: archive }} />
        ) : (
          <Paragraph tone="secondary">No tasks left.</Paragraph>
        )}
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple show the archived line in a `Section` footer with an 'Unarchive' Button and leave the message field out. List archived items in their own `List`, with 'Unarchive' as a swipe action. On Android show a banner with an 'Unarchive' action, and a `Snackbar` with 'Undo' after an unarchive from the list.
