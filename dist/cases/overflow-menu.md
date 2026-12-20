# More menu

A person opens a menu of less common actions, behind one button, for a thing or for the page.

For: an app

## Do

- Use an `IconButton` with `iconName="Ellipsis"` and a `Tooltip` of 'More'.
- Name the thing in the button's `ariaLabel`, in sentence case: 'More actions for Q3 report'. In a list, each row names its own item.
- Open `<Popover returnFocus>` around `<Menu navigable aria-label="Actions for Q3 report">` with `onClick` items, from the button the person pressed: pass `event.currentTarget` as `anchorEl`.
- Set `aria-haspopup="menu"` and `aria-expanded` on the button, and `state="selected"` while the menu is open.
- Order the items by how often they are used. Put a destructive item last, after a `Line`, as a `MenuItem` with `color="danger"`.
- Show a toast when an item has no other sign, such as 'Link copied.', since the menu is gone.
- Show no toast for Duplicate on a row: the copy shows under it. Move focus to the copy's More button.
- Confirm a delete on a row in the row, as the case 'Delete confirm' says: 'Cancel' and a danger 'Delete' take the place of the button, and focus goes to 'Cancel'.
- Move focus after a row is deleted to the next row's More button, or the one before it when it was the last.
- Confirm a delete from a header in a small Modal: 'Delete Report', 'Cancel' first, then a danger 'Delete'. 'Cancel' puts focus back on the More button.
- Go back to the list the thing was in after a delete from a header, and show a toast that names it.
- Show an error toast when Copy Link fails, because the clipboard is missing or refuses: 'Copying is blocked here. Select the link and copy it:' and the link. It stays until the person closes it.
- Check that the example is still mounted before the clipboard promise starts a toast, for success and failure.
- Give the list `TableContainer stackOnPhone`. On a phone each row stacks, with its Button last, so nothing scrolls sideways.

## Don't

- Do not name the button only 'More'. Say what it acts on.
- Do not put a frequent action only in the menu. A person needs it in one press.
- Do not put a destructive item first, or color it by hand. It is last, with `color="danger"`.
- Do not delete on the first click.
- Do not open a Modal to confirm a delete on a row in a dense list. The row keeps the place.

## Option: More button on a row

Use when: The actions are for one item in a list, and each row has its own button.

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `IconButton`, `Line`, `Menu`, `MenuItem`, `Paragraph`, `Popover`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Toaster`, `Tooltip`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Copy, Ellipsis, Link as LinkIcon, Trash2 } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: More button in a header

Use when: The actions are for the whole page, and the header has one button.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `IconButton`, `Line`, `List`, `Menu`, `MenuItem`, `Modal`, `Paragraph`, `Popover`, `Stack`, `Surface`, `Toaster`, `Tooltip`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Copy, Ellipsis, Link as LinkIcon, Trash2 } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Modal from 'oneslash-design-system/components/modal';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const otherReports = ['Budget review', 'Hiring plan', 'Roadmap'];

export default function OverflowMenuInAHeader() {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const moreButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // The clipboard answers later; by then the example may be gone.
  const mounted = useRef(true);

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

  function toggle(anchorEl: HTMLElement) {
    setAnchor(anchorEl);
    setOpen((o) => !o);
  }

  // Every item closes the menu, and Escape and a click outside do too. The Popover gives focus back to More.
  function duplicate() {
    setOpen(false);
    toastIds.current.push(toast({ type: 'success', message: 'Q3 report duplicated.' }));
  }

  // The menu is gone, so the result shows in a toast. A clipboard that is missing or refuses says to copy by hand.
  function copyLink() {
    setOpen(false);
    const link = 'https://example.com/reports/q3';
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

  function askToDelete() {
    setOpen(false);
    setConfirming(true);
  }

  // The Modal opens while the menu fades, so it cannot take focus back from the menu item: 'Cancel' sends it to More.
  function keepReport() {
    if (deleting) return;
    setConfirming(false);
    focusNext.current = () => moreButton.current?.focus();
  }

  function confirmDelete() {
    if (deleting) return;
    setDeleting(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setDeleting(false);
      setConfirming(false);
      setDeleted(true);
      toastIds.current.push(toast({ type: 'success', message: 'Q3 report deleted.' }));
    }, 1200);
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      {deleted ? (
        // A real app goes back to the list of reports here.
        <Stack gap="large">
          <Heading level={1} size="h5">Reports</Heading>
          <Surface padding="large">
            <List items={otherReports} size="body1" />
          </Surface>
        </Stack>
      ) : (
        <Stack gap="medium">
          <Cluster justify="between">
            <Heading level={1} size="h5">Q3 report</Heading>
            <Tooltip title="More">
              <IconButton
                ref={moreButton}
                color="iconOnly"
                state={open ? 'selected' : 'enabled'}
                size="small"
                icon={Ellipsis}
                ariaLabel="More actions for Q3 report"
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={(e: { currentTarget: HTMLElement }) => toggle(e.currentTarget)}
              />
            </Tooltip>
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">12 tasks. Updated 2 days ago by Dana Lee.</Paragraph>
        </Stack>
      )}
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Actions for Q3 report" width={200}>
          <MenuItem size="small" icon={Copy} label="Duplicate" onClick={duplicate} />
          <MenuItem size="small" icon={LinkIcon} label="Copy Link" onClick={copyLink} />
          <Line />
          {/* Delete is last, and danger. */}
          <MenuItem size="small" color="danger" icon={Trash2} label="Delete" onClick={askToDelete} />
        </Menu>
      </Popover>
      {/* The page is not a row in a list, so the confirm is a small Modal, as the case 'Delete confirm' says. */}
      <Modal
        isOpen={confirming}
        size="small"
        title="Delete Report"
        onClose={keepReport}
        actions={
          <>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={keepReport} />
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={confirmDelete} />
          </>
        }
      >
        <Paragraph measure="none">This deletes &apos;Q3 report&apos; and its 12 tasks.</Paragraph>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple use a toolbar `Menu` with an `ellipsis.circle` label, or a row's `contextMenu`, with Delete last in the `.destructive` role. Delete asks in a `confirmationDialog`. On Android use an `IconButton` with a `DropdownMenu`.
