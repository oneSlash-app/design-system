'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import VisuallyHidden from '../../components/visuallyHidden';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import { Center, Cluster, Stack } from '../../components/layout';

type Report = { id: string; name: string; updated: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server, in the order the person left them.
const firstReports: Report[] = [
  { id: 'q3', name: 'Q3 report', updated: 'Updated Nov 14, 2026' },
  { id: 'hiring', name: 'Hiring plan', updated: 'Updated Oct 26, 2026' },
  { id: 'budget', name: 'Budget review', updated: 'Updated Nov 9, 2026' },
  { id: 'roadmap', name: 'Roadmap', updated: 'Updated Oct 16, 2026' },
  { id: 'pricing', name: 'Pricing notes', updated: 'Updated Oct 2, 2026' },
];

// Stands in for a save that does not go through: a move of 'Roadmap' never saves.
const failsFor = 'roadmap';

// The package exports this as `moveItem`. An example imports parts only, so it is written out here.
function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = items.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export default function ListOrderMenu() {
  const [reports, setReports] = useState(firstReports);
  // The row whose menu is open, and the More button it opens from. Both stay set while the menu fades out.
  const [menuRow, setMenuRow] = useState<Report | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // What a screen reader hears after a move: the row and its new place.
  const [said, setSaid] = useState('');
  // The order the server has. A failed save goes back to it.
  const saved = useRef(firstReports);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  // Each row's More button by row id, so focus can stay on the row that moved.
  const moreButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the row is in its new place.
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

  function openMenu(r: Report, anchor: HTMLElement) {
    if (menuOpen && menuRow?.id === r.id) {
      setMenuOpen(false);
      return;
    }
    setMenuRow(r);
    setMenuAnchor(anchor);
    setMenuOpen(true);
  }

  // The row moves at once and the order saves at once. No toast when it works: the row is already in its new place.
  function move(by: -1 | 1) {
    if (!menuRow) return;
    const r = menuRow;
    const from = reports.findIndex((x) => x.id === r.id);
    const to = from + by;
    setMenuOpen(false);
    if (to < 0 || to >= reports.length) return;
    const next = moveItem(reports, from, to);
    setReports(next);
    setSaid(`${r.name}, place ${to + 1} of ${next.length}`);
    // The row has moved, so its More button keeps focus in its new place.
    focusNext.current = () => moreButtons.current[r.id]?.focus();
    // A newer save takes the place of one that is still on its way: it sends the whole order.
    clearTimeout(timer.current);
    if (r.id !== failsFor) {
      saved.current = next;
      return;
    }
    // Stands in for the request to the server. It fails, so the row goes back and an error toast says so.
    // The menu is closed, so the reason shows in a toast, which stays until the person closes it.
    timer.current = setTimeout(() => {
      setReports(saved.current);
      setSaid('');
      toastIds.current.push(toast({ type: 'error', message: `Could not move ${r.name}. It is back where it was.` }));
    }, 900);
  }

  const menuAt = menuRow ? reports.findIndex((x) => x.id === menuRow.id) : -1;

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Pinned reports</Heading>
        <TableContainer stackOnPhone>
          {reports.map((r) => (
            <TableRow key={r.id}>
              <TableCell>{r.name}</TableCell>
              <TableCell width="200px">{r.updated}</TableCell>
              <TableCell width="56px" align="right">
                <Cluster justify="end">
                  <Tooltip title="More">
                    <IconButton
                      ref={(el) => { moreButtons.current[r.id] = el; }}
                      color="iconOnly"
                      state={menuOpen && menuRow?.id === r.id ? 'selected' : 'enabled'}
                      size="small"
                      iconName="Ellipsis"
                      ariaLabel={`More actions for ${r.name}`}
                      aria-haspopup="menu"
                      aria-expanded={menuOpen && menuRow?.id === r.id}
                      onClick={(e: { currentTarget: HTMLElement }) => openMenu(r, e.currentTarget)}
                    />
                  </Tooltip>
                </Cluster>
              </TableCell>
            </TableRow>
          ))}
        </TableContainer>
        {/* A polite status: a screen reader hears 'Budget review, place 2 of 5' after a move. */}
        <VisuallyHidden id="list-order-menu-status" role="status">{said}</VisuallyHidden>
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        {/* A real app's menu holds the row's other actions too, with a destructive one last, as the case 'More menu' says. */}
        <Menu navigable aria-label={menuRow ? `Actions for ${menuRow.name}` : 'Report actions'} width={200}>
          {/* The entry at an end is disabled, not hidden, so the menu keeps its shape. */}
          <MenuItem size="small" iconName="ArrowUp" label="Move Up" disabled={menuAt <= 0} onClick={() => move(-1)} />
          <MenuItem size="small" iconName="ArrowDown" label="Move Down" disabled={menuAt === reports.length - 1} onClick={() => move(1)} />
        </Menu>
      </Popover>
    </Center>
  );
}
