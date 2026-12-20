'use client';
import { useEffect, useRef, useState } from 'react';
import { Copy, Ellipsis, Link as LinkIcon, Trash2 } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import EmptyBox from '../../components/emptyBox';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';

type Report = { id: string; name: string; updated: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server.
const firstReports: Report[] = [
  { id: 'q3', name: 'Q3 report', updated: 'Updated 2 days ago' },
  { id: 'budget', name: 'Budget review', updated: 'Updated last week' },
  { id: 'hiring', name: 'Hiring plan', updated: 'Updated 3 weeks ago' },
  { id: 'roadmap', name: 'Roadmap', updated: 'Updated last month' },
];

export default function OverflowMenuOnARow() {
  const [reports, setReports] = useState(firstReports);
  // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
  const [menuRow, setMenuRow] = useState<Report | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // The row that asks to confirm the delete. One row at a time.
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const cancelDelete = useRef<Focusable>(null);
  // Each row's More button by row id, so focus can move to one when the thing that had it is gone.
  const moreButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // The clipboard answers later; by then the example may be gone.
  const mounted = useRef(true);
  // Gives each copy its own id, so no two rows share a key.
  const copies = useRef(0);

  // On unmount it stops the request and closes every toast it opened.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timer.current);
      toastIds.current.forEach((id) => dismissToast(id));
      toastIds.current = [];
    };
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  function openMenu(r: Report, anchor: HTMLElement) {
    if (menuOpen && menuRow?.id === r.id) {
      setMenuOpen(false);
      return;
    }
    setMenuRow(r);
    setMenuAnchor(anchor);
    setMenuOpen(true);
  }

  // Every item closes the menu, and Escape and a click outside do too. The Popover gives focus back to More.
  function choose(action: (r: Report) => void) {
    if (!menuRow) return;
    const r = menuRow;
    setMenuOpen(false);
    action(r);
  }

  // The copy shows under the row, so it needs no toast. Focus goes to the copy's More button.
  function duplicate(r: Report) {
    copies.current += 1;
    const copy = { id: `${r.id}-copy-${copies.current}`, name: `${r.name} copy`, updated: 'Updated just now' };
    setReports((list) => {
      const at = list.findIndex((x) => x.id === r.id);
      return [...list.slice(0, at + 1), copy, ...list.slice(at + 1)];
    });
    focusNext.current = () => moreButtons.current[copy.id]?.focus();
  }

  // The menu is gone, so the result shows in a toast. A clipboard that is missing or refuses says to copy by hand,
  // in an error toast that stays until the person closes it.
  function copyLink(r: Report) {
    const link = `https://example.com/reports/${r.id}`;
    const failed = () => {
      if (!mounted.current) return;
      toastIds.current.push(toast({ type: 'error', message: `Copying is blocked here. Select the link and copy it: ${link}` }));
    };
    if (!navigator.clipboard) return failed();
    navigator.clipboard.writeText(link).then(() => {
      if (!mounted.current) return;
      toastIds.current.push(toast({ type: 'success', message: 'Link copied.' }));
    }, failed);
  }

  // The confirm opens in the row, with focus on 'Cancel'.
  function askToDelete(r: Report) {
    setConfirmingId(r.id);
    focusNext.current = () => cancelDelete.current?.focus();
  }

  // 'Cancel' goes away with the confirm, so focus goes back to the row's More button.
  function keepReport() {
    if (deleting || !confirmingId) return;
    const id = confirmingId;
    setConfirmingId(null);
    focusNext.current = () => moreButtons.current[id]?.focus();
  }

  function confirmDelete() {
    if (deleting || !confirmingId) return;
    const id = confirmingId;
    const at = reports.findIndex((r) => r.id === id);
    const gone = reports[at];
    const neighbor = reports[at + 1] ?? reports[at - 1];
    setDeleting(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setDeleting(false);
      setConfirmingId(null);
      setReports((list) => list.filter((r) => r.id !== id));
      toastIds.current.push(toast({ type: 'success', message: `${gone.name} deleted.` }));
      // The row is gone: focus goes to the next row's More button, or the one before it when it was the last.
      focusNext.current = () => (neighbor ? moreButtons.current[neighbor.id] : null)?.focus();
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Reports</Heading>
        {reports.length > 0 ? (
          <TableContainer stackOnPhone>
            {reports.map((r) => {
              const confirming = r.id === confirmingId;
              return (
                <TableRow key={r.id}>
                  <TableCell>
                    <Stack gap="small">
                      {r.name}
                      {confirming && <Paragraph size="body2" tone="secondary" measure="none">Delete this report?</Paragraph>}
                    </Stack>
                  </TableCell>
                  <TableCell width="160px">{r.updated}</TableCell>
                  {/* A fixed last column keeps every row's Buttons in one place, so they do not jump when they change. */}
                  <TableCell width="168px" align="right">
                    {confirming ? (
                      <Cluster gap="small" justify="end">
                        <Button ref={cancelDelete} size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" aria-label={`Cancel deleting ${r.name}`} onClickButton={keepReport} />
                        <Button size="small" type="primary" color="danger" state="enabled" label="Delete" aria-label={`Delete ${r.name}`} loading={deleting} onClickButton={confirmDelete} />
                      </Cluster>
                    ) : (
                      <Cluster justify="end">
                        <Tooltip title="More">
                          <IconButton
                            ref={(el) => { moreButtons.current[r.id] = el; }}
                            color="iconOnly"
                            state={menuOpen && menuRow?.id === r.id ? 'selected' : 'enabled'}
                            size="small"
                            icon={Ellipsis}
                            ariaLabel={`More actions for ${r.name}`}
                            aria-haspopup="menu"
                            aria-expanded={menuOpen && menuRow?.id === r.id}
                            onClick={(e: { currentTarget: HTMLElement }) => openMenu(r, e.currentTarget)}
                          />
                        </Tooltip>
                      </Cluster>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableContainer>
        ) : (
          <EmptyBox size="small" text="No reports yet" secondText="Reports you create appear here." />
        )}
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label={menuRow ? `Actions for ${menuRow.name}` : 'Report actions'} width={200}>
          <MenuItem size="small" icon={Copy} label="Duplicate" onClick={() => choose(duplicate)} />
          <MenuItem size="small" icon={LinkIcon} label="Copy Link" onClick={() => choose(copyLink)} />
          <Line />
          {/* Delete is last, and danger. */}
          <MenuItem size="small" color="danger" icon={Trash2} label="Delete" onClick={() => choose(askToDelete)} />
        </Menu>
      </Popover>
    </Center>
  );
}
