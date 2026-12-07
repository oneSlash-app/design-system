# List order

A person puts the rows of a list in the order they want, such as the folders in a sidebar or the reports they pinned.

For: an app

## Do

- Use `ItemList` with `onReorder` for `drag`. Each row gets a handle named for its row, 'Reorder Design', and a row can be dragged with a pointer.
- Let the handle work from the keyboard. Space or Enter lifts the row, Arrow Up and Down move it, Space or Enter drops it, and Escape puts it back where it started.
- Show the new order at once. Reorder the items in `onReorder` with `moveItem(items, from, toIndex)`.
- Save the order at once, with no Save Button, as the rule 'A setting saves in place, or with one Save Button' says for a control that stands alone.
- Expect `onReorder` on every step: each arrow press, each pointer drop, and once more when Escape puts a moved row back. Each call may save.
- Put the row back when a save fails, and say so in an error toast: 'Could not move Legal. It is back where it was.' It stays until the person closes it.
- Show no toast when a move works. The row is already in its new place.
- Add 'Move Up' and 'Move Down' to the row's More menu for `menu`, and follow the case 'More menu'.
- Disable 'Move Up' on the first row and 'Move Down' on the last, with `disabled` on the `MenuItem`.
- Keep focus on the row's More button after a move from the menu. The row has moved, so the same button keeps focus in its new place.
- Say the new place to a screen reader in a polite status: 'Budget review, place 2 of 5'. `ItemList` says it for `drag`.
- Leave the ends alone: Arrow Up on the first row does nothing, and a drop outside the list changes nothing.
- Show no handle on a list of one row. `ItemList` leaves it out.
- Choose `menu` for a list mostly used on a phone. A handle is small to drag by touch, and a phone has no arrow keys.

## Don't

- Do not make dragging the only way to reorder. Give every move a keyboard way.
- Do not reorder a list that is sorted by a rule, such as newest first or A to Z. The rule would put the row back.
- Do not add a Save Button for the order, and do not confirm a move.
- Do not leave a row in its new place when its save failed.
- Do not hide 'Move Up' on the first row or 'Move Down' on the last. Disable it, so the menu keeps its shape.
- Do not move focus off the row after a move from the menu.

## Option: A handle on each row

Use when: A short list a person arranges by hand, such as the folders in a sidebar.

Uses: `Center`, `ItemList`, `Paragraph`, `Stack`, `Toaster`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import ItemList from 'oneslash-design-system/components/itemList';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Center, Stack } from 'oneslash-design-system/components/layout';

type Folder = { id: string; name: string };

// A real app reads these from the server, in the order the person left them.
const firstFolders: Folder[] = [
  { id: 'design', name: 'Design' },
  { id: 'marketing', name: 'Marketing' },
  { id: 'sales', name: 'Sales' },
  { id: 'support', name: 'Support' },
  { id: 'legal', name: 'Legal' },
];

// Stands in for a save that does not go through: a move of 'Legal' never saves.
const failsFor = 'legal';

// The package exports this as `moveItem`. An example imports parts only, so it is written out here.
function moveItem<T>(items: T[], from: number, to: number): T[] {
  const next = items.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

const sameOrder = (a: Folder[], b: Folder[]) => a.every((folder, i) => folder.id === b[i]?.id);

export default function ListOrderDrag() {
  const [folders, setFolders] = useState(firstFolders);
  const [openId, setOpenId] = useState('design');
  // The order the server has. A failed save goes back to it.
  const saved = useRef(firstFolders);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);

  // On unmount it stops the request and closes every toast it opened.
  useEffect(() => () => {
    clearTimeout(timer.current);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  const open = folders.find((f) => f.id === openId) ?? folders[0];

  // Called on every step: each arrow press, each pointer drop, and once more when Escape puts a moved row back.
  // Each call shows the new order at once and saves it. There is no Save Button and no toast when it works.
  function reorder(id: string, toIndex: number) {
    const next = moveItem(folders, folders.findIndex((f) => f.id === id), toIndex);
    setFolders(next);
    // A newer save takes the place of one that is still on its way: it sends the whole order.
    clearTimeout(timer.current);
    // Escape put the row back where the server has it, so there is nothing to save.
    if (sameOrder(next, saved.current)) return;
    if (id !== failsFor) {
      saved.current = next;
      return;
    }
    // Stands in for the request to the server. It fails, so the row goes back and an error toast says so.
    // The toast stays until the person closes it. Focus stays on the handle, which moves with its row.
    timer.current = setTimeout(() => {
      setFolders(saved.current);
      const name = next.find((f) => f.id === id)?.name;
      toastIds.current.push(toast({ type: 'error', message: `Could not move ${name}. It is back where it was.` }));
    }, 900);
  }

  return (
    <Center>
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        {/* Each row gets a handle named for it, 'Reorder Design'. Space or Enter lifts the row, Arrow Up and Down move it,
            Space or Enter drops it and Escape puts it back. A row can be dragged too. The list says each new place to a
            screen reader. A real app gives each row an `href`, as the case 'Sidebar with sections and counts' says. */}
        <ItemList
          id="list-order-drag"
          aria-label="Folders"
          items={folders.map((f) => ({ id: f.id, label: f.name }))}
          selectedId={open.id}
          onSelect={setOpenId}
          onReorder={reorder}
        />
        <Paragraph tone="secondary" size="body2" measure="none">You are in {open.name}.</Paragraph>
      </Stack>
    </Center>
  );
}
```

## Option: Move Up and Move Down in the More menu

Use when: The rows already have a More menu, or the list is mostly used on a phone.

Uses: `Center`, `Cluster`, `Heading`, `IconButton`, `Menu`, `MenuItem`, `Popover`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Toaster`, `Tooltip`, `VisuallyHidden`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import VisuallyHidden from 'oneslash-design-system/components/visuallyHidden';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a `List` with `.onMove` and an `EditButton`: the system draws the drag handles and makes them work with VoiceOver. On Android give the row a drag handle, and add 'Move up' and 'Move down' as custom accessibility actions.
