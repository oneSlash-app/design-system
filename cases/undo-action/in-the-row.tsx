'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';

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
