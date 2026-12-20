'use client';
import { useEffect, useRef, useState } from 'react';
import { Folder, FolderInput, FolderMinus } from 'lucide-react';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import EmptyBox from '../../components/emptyBox';
import Surface from '../../components/surface';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';

// `folder` is the id of the folder the report is in, or null when it is in none.
type Report = { id: string; name: string; updated: string; folder: string | null };
type Move = { id: string; from: string | null; to: string | null };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server.
const folders = [
  { id: 'design', name: 'Design' },
  { id: 'finance', name: 'Finance' },
  { id: 'marketing', name: 'Marketing' },
];

const firstReports: Report[] = [
  { id: 'budget', name: 'Budget review', updated: 'Updated Nov 9, 2026', folder: 'finance' },
  { id: 'q3', name: 'Q3 report', updated: 'Updated Nov 14, 2026', folder: 'finance' },
  { id: 'hiring', name: 'Hiring plan', updated: 'Updated Oct 26, 2026', folder: 'finance' },
  { id: 'pricing', name: 'Pricing notes', updated: 'Updated Oct 2, 2026', folder: 'finance' },
];

// The folder this page shows.
const here = folders[1];

const folderName = (id: string | null) => folders.find((f) => f.id === id)?.name;

export default function MoveToFolderMenu() {
  const [reports, setReports] = useState(firstReports);
  // The newest move. Only it has a line, and the line has no timer.
  const [moved, setMoved] = useState<Move | null>(null);
  // The row whose menu is open, and the Button it opens from. Both stay set while the menu fades out.
  const [menuRow, setMenuRow] = useState<Report | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const undoButton = useRef<Focusable>(null);
  // Each row's 'Move to' Button by row id, so focus can go to the row that came back.
  const moveButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const shown = reports.filter((r) => r.folder === here.id);
  const movedReport = moved ? reports.find((r) => r.id === moved.id) : undefined;

  function openMenu(r: Report, anchor: HTMLElement) {
    if (menuOpen && menuRow?.id === r.id) {
      setMenuOpen(false);
      return;
    }
    setMenuRow(r);
    setMenuAnchor(anchor);
    setMenuOpen(true);
  }

  // The menu closes on a choice. The folder the report is already in changes nothing and shows no line:
  // the Popover gives focus back to 'Move to'.
  function moveTo(to: string | null) {
    if (!menuRow) return;
    const r = menuRow;
    setMenuOpen(false);
    if (r.folder === to) return;
    // No confirm: the report moves at once and leaves this list. Its Button is gone, so focus goes to 'Undo'.
    setReports((list) => list.map((x) => (x.id === r.id ? { ...x, folder: to } : x)));
    setMoved({ id: r.id, from: r.folder, to });
    focusNext.current = () => undoButton.current?.focus();
  }

  // The row comes back in its old place. The line is gone, so focus goes to the row's 'Move to'.
  function undo(m: Move) {
    setReports((list) => list.map((x) => (x.id === m.id ? { ...x, folder: m.from } : x)));
    setMoved(null);
    focusNext.current = () => moveButtons.current[m.id]?.focus();
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">{here.name}</Heading>
        {/* The line stays until the next move or until the person leaves. It has no timer, and only the newest move has one. */}
        {moved && movedReport && (
          <Surface tone="panel" padding="small" align="start">
            <Cluster justify="between">
              <Paragraph size="body2" measure="none">
                {moved.to ? `${movedReport.name} moved to ${folderName(moved.to)}.` : `${movedReport.name} moved out of ${folderName(moved.from)}.`}
              </Paragraph>
              <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={`Undo moving ${movedReport.name}`} onClickButton={() => undo(moved)} />
            </Cluster>
          </Surface>
        )}
        {shown.length > 0 ? (
          <TableContainer stackOnPhone>
            {shown.map((r) => {
              const open = menuOpen && menuRow?.id === r.id;
              return (
                <TableRow key={r.id}>
                  <TableCell>{r.name}</TableCell>
                  <TableCell width="200px">{r.updated}</TableCell>
                  <TableCell width="128px" align="right">
                    <Cluster justify="end">
                      {/* The name starts with the visible label and names the row. */}
                      <Button
                        ref={(el) => { moveButtons.current[r.id] = el; }}
                        size="small"
                        type="tertiary"
                        state={open ? 'selected' : 'enabled'}
                        label="Move to"
                        decoIcon={FolderInput}
                        aria-label={`Move to a folder: ${r.name}`}
                        aria-haspopup="menu"
                        aria-expanded={open}
                        onClickButton={(e: { currentTarget: HTMLElement }) => openMenu(r, e.currentTarget)}
                      />
                    </Cluster>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableContainer>
        ) : (
          <EmptyBox size="small" text={`No reports in ${here.name}`} secondText="Reports you move here appear here." />
        )}
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        {/* A menu of choices: each folder is a `menuitemradio`, and the one the report is in is checked. 'No Folder' is first. */}
        <Menu navigable aria-label={menuRow ? `Move ${menuRow.name} to` : 'Move to'} width={200}>
          <MenuItem size="small" icon={FolderMinus} label="No Folder" role="menuitemradio" isSelected={menuRow?.folder === null} onClick={() => moveTo(null)} />
          <Line />
          {folders.map((f) => (
            <MenuItem key={f.id} size="small" icon={Folder} label={f.name} role="menuitemradio" isSelected={menuRow?.folder === f.id} onClick={() => moveTo(f.id)} />
          ))}
        </Menu>
      </Popover>
    </Center>
  );
}
