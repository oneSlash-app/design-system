# Undo

A person does something small that can be put back, such as archiving a report, moving a task or taking a thing off a list. It happens at once, with no confirm.

For: an app

## Do

- Skip the confirm only when the action can be put back whole: nothing is deleted, nobody is told and nothing is sent. Do it at once and offer 'Undo'.
- Keep the confirm for a delete that cannot be reversed, and for an action that removes a person's access, sends something or costs money. Follow the case 'Delete confirm'.
- Keep the row in its place and turn it into one line that names the thing, 'Budget review archived.', with 'Undo' where the row's Button was.
- Keep that row until the person leaves the page, so 'Undo' is never on a timer.
- Keep the row as tall as it was, with its second line still under the first, so the rows under it do not jump.
- Show one line above the list when the action took the person off the thing: 'Q3 report archived.' and 'Undo'.
- Keep the line above the list until the next action on the list, or until the person leaves. Show only the newest one.
- Label the Button 'Undo' everywhere. Give it an `aria-label` that starts with the visible label and names the thing: 'Undo archiving Budget review'.
- Move focus to 'Undo', because the Button that had focus is gone. A screen reader then hears what happened and how to take it back.
- Move focus back to the thing's own Button after 'Undo': the row's 'Archive', or the row's 'Open' on the list.
- Show no toast for the action. The line already names the thing.
- Put the thing back if the request fails, and say so in an error toast, which stays until the person closes it. Focus goes back to the Button of the row.
- Follow the case 'Archived item' for how an archived thing reads later.

## Don't

- Do not offer 'Undo' for something that cannot be put back whole, such as a delete that is final or a message that was sent.
- Do not ask for a confirm and offer 'Undo' for the same action.
- Do not put 'Undo' in a toast. A toast closes after 5 seconds and holds no Button.
- Do not take 'Undo' away on a timer.
- Do not take a row away while its 'Undo' has focus.
- Do not write 'Archived successfully' or 'Undo?'.

## Option: Undo in the row

Use when: The action is on a row of a list, and the row can keep its place until the person leaves the page.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Paragraph`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Toaster`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Report = { id: string; name: string; updated: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server.
const reports: Report[] = [
  { id: 'q3', name: 'Q3 report', updated: 'Updated Nov 14, 2026' },
  { id: 'budget', name: 'Budget review', updated: 'Updated Nov 9, 2026' },
  { id: 'hiring', name: 'Hiring plan', updated: 'Updated Oct 26, 2026' },
  { id: 'roadmap', name: 'Roadmap', updated: 'Updated Oct 16, 2026' },
];

// Stands in for a request that does not go through: 'Hiring plan' never archives.
const failsFor = 'hiring';

export default function UndoActionInTheRow() {
  // Opens with one row archived, as if the person just chose Archive on it.
  const [archived, setArchived] = useState<string[]>(['budget']);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastIds = useRef<string[]>([]);
  // Each row's Archive and Undo button by row id. One replaces the other, so focus moves between them.
  const archiveButtons = useRef<Record<string, Focusable>>({});
  const undoButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops every request and closes every toast it opened.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // No confirm: the row changes at once. 'Archive' is gone, so focus goes to 'Undo' in the same place.
  function archive(r: Report) {
    setArchived((list) => [...list, r.id]);
    focusNext.current = () => undoButtons.current[r.id]?.focus();
    if (r.id !== failsFor) return;
    // Stands in for the request to the server. It fails, so the row goes back as it was.
    timers.current.push(setTimeout(() => {
      // 'Undo' goes away with the line. If it has focus, focus goes back to 'Archive'.
      const hadFocus = Boolean(undoButtons.current[r.id]?.matches(':focus'));
      setArchived((list) => list.filter((id) => id !== r.id));
      if (hadFocus) focusNext.current = () => archiveButtons.current[r.id]?.focus();
      toastIds.current.push(toast({ type: 'error', message: `Could not archive ${r.name}. Try again.` }));
    }, 900));
  }

  // 'Undo' is gone once the row is back, so focus goes to the row's 'Archive'.
  function undo(r: Report) {
    setArchived((list) => list.filter((id) => id !== r.id));
    focusNext.current = () => archiveButtons.current[r.id]?.focus();
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Reports</Heading>
        <TableContainer>
          {reports.map((r) => (archived.includes(r.id) ? (
            // The row keeps its place until the person leaves the page, so nothing jumps and 'Undo' has no timer.
            <TableRow key={r.id}>
              <TableCell>
                {/* The same two lines, so the row is as tall as it was and the rows under it stay where they are. */}
                <Stack gap="small">
                  <Paragraph size="body2" tone="secondary" measure="none">{r.name} archived.</Paragraph>
                  <Paragraph size="caption" tone="secondary" measure="none">{r.updated}</Paragraph>
                </Stack>
              </TableCell>
              <TableCell width="104px" align="right">
                <Cluster justify="end">
                  <Button ref={(el) => { undoButtons.current[r.id] = el; }} size="small" type="tertiary" state="enabled" label="Undo" aria-label={`Undo archiving ${r.name}`} onClickButton={() => undo(r)} />
                </Cluster>
              </TableCell>
            </TableRow>
          ) : (
            <TableRow key={r.id}>
              <TableCell>
                <Stack gap="small">
                  {r.name}
                  <Paragraph size="caption" tone="secondary" measure="none">{r.updated}</Paragraph>
                </Stack>
              </TableCell>
              {/* A fixed last column keeps 'Archive' and 'Undo' in one place. */}
              <TableCell width="104px" align="right">
                <Cluster justify="end">
                  <Button ref={(el) => { archiveButtons.current[r.id] = el; }} size="small" type="tertiary" state="enabled" label="Archive" aria-label={`Archive ${r.name}`} onClickButton={() => archive(r)} />
                </Cluster>
              </TableCell>
            </TableRow>
          )))}
        </TableContainer>
      </Stack>
    </Center>
  );
}
```

## Option: Undo in a line above the list

Use when: The action takes the person off the thing, such as archiving the report they are reading.

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `Paragraph`, `Stack`, `Surface`, `TableCell`, `TableContainer`, `TableRow`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Archive, ArrowLeft } from 'lucide-react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Surface from 'oneslash-design-system/components/surface';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Report = { id: string; name: string; updated: string; summary: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server.
const reports: Report[] = [
  { id: 'q3', name: 'Q3 report', updated: 'Updated Nov 14, 2026', summary: 'Revenue, new accounts and churn for July to September.' },
  { id: 'budget', name: 'Budget review', updated: 'Updated Nov 9, 2026', summary: 'What each team spent against its plan this year.' },
  { id: 'hiring', name: 'Hiring plan', updated: 'Updated Oct 26, 2026', summary: 'Open roles for the first half of next year.' },
  { id: 'roadmap', name: 'Roadmap', updated: 'Updated Oct 16, 2026', summary: 'What ships in the next two quarters.' },
];

export default function UndoActionLine() {
  // Opens on the list, as if the person just chose Archive on the page of 'Q3 report'.
  const [archived, setArchived] = useState<string[]>(['q3']);
  // The report the line is about. Only the newest action has a line.
  const [undoable, setUndoable] = useState<string | null>('q3');
  // The report whose page is open. With none, the list shows.
  const [openId, setOpenId] = useState<string | null>(null);
  const undoButton = useRef<Focusable>(null);
  const backButton = useRef<Focusable>(null);
  // Each row's Open button by row id, so focus can go to the row that came back.
  const openButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const shown = reports.filter((r) => !archived.includes(r.id));
  const open = reports.find((r) => r.id === openId);
  const lastArchived = reports.find((r) => r.id === undoable);

  // Leaving the list ends the line: 'Undo' is for the action the person just took.
  function openReport(r: Report) {
    setUndoable(null);
    setOpenId(r.id);
    focusNext.current = () => backButton.current?.focus();
  }

  function backToList(r: Report) {
    setOpenId(null);
    focusNext.current = () => openButtons.current[r.id]?.focus();
  }

  // No confirm: the report is archived at once and its page closes. Focus goes to 'Undo' on the list.
  function archive(r: Report) {
    setArchived((list) => [...list, r.id]);
    setUndoable(r.id);
    setOpenId(null);
    focusNext.current = () => undoButton.current?.focus();
  }

  // The row comes back in its old place. The line is gone, so focus goes to the row's 'Open'.
  function undo(r: Report) {
    setArchived((list) => list.filter((id) => id !== r.id));
    setUndoable(null);
    focusNext.current = () => openButtons.current[r.id]?.focus();
  }

  if (open) {
    return (
      <Center width="page">
        <Stack gap="large">
          <Cluster justify="between">
            <Heading level={1} size="h5">{open.name}</Heading>
            <Cluster gap="small">
              <Button ref={backButton} size="small" type="tertiary" state="enabled" label="Back to Reports" decoIcon={ArrowLeft} onClickButton={() => backToList(open)} />
              <Button size="small" type="secondary" state="enabled" label="Archive" decoIcon={Archive} onClickButton={() => archive(open)} />
            </Cluster>
          </Cluster>
          <Stack gap="small">
            <Paragraph measure="none">{open.summary}</Paragraph>
            <Paragraph size="body2" tone="secondary" measure="none">{open.updated}</Paragraph>
          </Stack>
        </Stack>
      </Center>
    );
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Reports</Heading>
        {/* The line stays until the next action on the list or until the person leaves. It has no timer. */}
        {lastArchived && (
          <Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Paragraph size="body2" measure="none">{lastArchived.name} archived.</Paragraph>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={`Undo archiving ${lastArchived.name}`} onClickButton={() => undo(lastArchived)} />
            </Cluster>
          </Surface>
        )}
        {shown.length > 0 ? (
          <TableContainer>
            {shown.map((r) => (
              <TableRow key={r.id}>
                <TableCell>
                  <Stack gap="small">
                    {r.name}
                    <Paragraph size="caption" tone="secondary" measure="none">{r.updated}</Paragraph>
                  </Stack>
                </TableCell>
                <TableCell width="96px" align="right">
                  <Cluster justify="end">
                    <Button ref={(el) => { openButtons.current[r.id] = el; }} size="small" type="tertiary" state="enabled" label="Open" aria-label={`Open ${r.name}`} onClickButton={() => openReport(r)} />
                  </Cluster>
                </TableCell>
              </TableRow>
            ))}
          </TableContainer>
        ) : (
          <EmptyBox size="small" text="No reports" secondText="Reports you archive are kept in the archive." />
        )}
      </Stack>
    </Center>
  );
}
```

## Native

On Apple act at once from a swipe action or a Button, and register the change with `UndoManager`, so Command-Z and a shake undo it. On Android show a `Snackbar` with an 'Undo' action.
