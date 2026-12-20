# Move to a folder

A person moves a thing from one folder to another, such as a report from Finance to Design.

For: an app

## Do

- Give the thing a Button labeled 'Move to'. Its name starts with the label and names the thing: 'Move to a folder: Budget review'.
- Open `<Popover returnFocus>` around `<Menu navigable aria-label="Move Budget review to">` from that Button, as the case 'Filter menu' does.
- Make each folder a `MenuItem` with `role="menuitemradio"`, and mark the folder the thing is in with `isSelected`. Put 'No Folder' first.
- Close the menu on a choice and move the thing at once, with no confirm.
- Show one line above the list after a move, as the case 'Undo' does: 'Budget review moved to Design.' and 'Undo'.
- Keep the line until the next action on the list or until the person leaves, and show only the newest one. Move focus to 'Undo'.
- Name the Button for the move, 'Undo moving Budget review'. It puts the thing back in its folder, and focus goes to the thing's 'Move to' Button.
- Do nothing when the person chooses the folder the thing is already in, or drops it there. Show no line.
- Make the list an `ItemList` with `draggable` for `drop`, and give each folder in the `Navigation` a `MenuItem` with `onDropItem`. A row with an `onReorder` handle is dropped on a folder by its body. Its handle only changes the order.
- Let the folder under the pointer show that it takes the drop. `MenuItem` shows its selected fill and an outline while a row is over it.
- Take only a row of the list on a folder. A dragged file or selected text shows no drop state and does nothing.
- Carry one row with a drag. Move several rows from the selection bar of the case 'Bulk actions', with the same menu.
- Count the rows in the line after a move of several: '3 reports moved to Design.' 'Undo' puts them all back. Check no folder in the menu when the rows are in different folders.
- Open the next row when the open one moves away, as the case 'List and detail' says.
- Put the thing back if the move fails, and say so in an error toast, as the case 'Undo' says.

## Don't

- Do not tell a person to drag in a line of text, such as 'Drag rows onto a folder'. Give them a Button that does it.
- Do not make a drop the only way to move a thing. A drop needs a pointer.
- Do not confirm a move. It can be put back, so offer 'Undo'.
- Do not put 'Undo' in a toast, and do not take the line away on a timer.
- Do not mark the current folder by color alone. A `menuitemradio` says which one is checked.
- Do not show a line when nothing moved.

## Option: A 'Move to' menu

Use when: Always. It is the way that works with a keyboard, a screen reader and touch.

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `Line`, `Menu`, `MenuItem`, `Paragraph`, `Popover`, `Stack`, `Surface`, `TableCell`, `TableContainer`, `TableRow`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Folder, FolderInput, FolderMinus } from 'lucide-react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Surface from 'oneslash-design-system/components/surface';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: A drop on a folder in the sidebar

Use when: The list sits beside a sidebar of folders, on a screen with a pointer. The menu is there too.

Uses: `Button`, `Cluster`, `EmptyBox`, `Heading`, `ItemList`, `Line`, `Menu`, `MenuItem`, `Navigation`, `PageShell`, `Paragraph`, `Popover`, `SettingsLayout`, `Stack`, `Surface`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Folder, FolderInput, FolderMinus, type LucideIcon } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import Navigation from 'oneslash-design-system/components/navigation';
import ItemList from 'oneslash-design-system/components/itemList';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Surface from 'oneslash-design-system/components/surface';
import { SettingsLayout } from 'oneslash-design-system/components/settingsSection';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

// `folder` is the id of the folder the report is in, or null when it is in none.
type Report = { id: string; name: string; updated: string; summary: string; folder: string | null };
type Move = { id: string; from: string | null; to: string | null };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// The places in the sidebar. 'No Folder' holds what is in none, and a row dropped on it leaves its folder.
const places: { id: string | null; name: string; icon: LucideIcon }[] = [
  { id: null, name: 'No Folder', icon: FolderMinus },
  { id: 'design', name: 'Design', icon: Folder },
  { id: 'finance', name: 'Finance', icon: Folder },
  { id: 'marketing', name: 'Marketing', icon: Folder },
];

// A real app reads these from the server.
const firstReports: Report[] = [
  { id: 'budget', name: 'Budget review', updated: 'Updated Nov 9, 2026', summary: 'What each team spent against its plan this year.', folder: 'finance' },
  { id: 'q3', name: 'Q3 report', updated: 'Updated Nov 14, 2026', summary: 'Revenue, new accounts and churn for July to September.', folder: 'finance' },
  { id: 'hiring', name: 'Hiring plan', updated: 'Updated Oct 26, 2026', summary: 'Open roles for the first half of next year.', folder: 'finance' },
  { id: 'brand', name: 'Brand guide', updated: 'Updated Oct 20, 2026', summary: 'The logo, the colors and how to write for Acme.', folder: 'design' },
  { id: 'launch', name: 'Launch plan', updated: 'Updated Nov 2, 2026', summary: 'The announcement, the pricing page and the support hand-off.', folder: 'marketing' },
  { id: 'notes', name: 'Meeting notes', updated: 'Updated Nov 12, 2026', summary: 'Notes from the Monday planning meeting.', folder: null },
];

const placeName = (id: string | null) => places.find((p) => p.id === id)?.name;

export default function MoveToFolderDrop() {
  const [reports, setReports] = useState(firstReports);
  // The place whose list shows, and the report that is open in it.
  const [placeId, setPlaceId] = useState<string | null>('finance');
  const [openId, setOpenId] = useState('budget');
  // The newest move. Only it has a line, and the line has no timer.
  const [moved, setMoved] = useState<Move | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  // On a phone the folders are one screen and a folder's list is the next.
  const [showList, setShowList] = useState(true);
  const undoButton = useRef<Focusable>(null);
  const moveButton = useRef<Focusable>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const shown = reports.filter((r) => r.folder === placeId);
  // One report is always open, the first at the start, as the case 'List and detail' says.
  const open = shown.find((r) => r.id === openId) ?? shown[0];
  const movedReport = moved ? reports.find((r) => r.id === moved.id) : undefined;

  // Leaving the list ends the line: 'Undo' is for the move the person just made.
  function openPlace(id: string | null) {
    setPlaceId(id);
    setMoved(null);
    setShowList(true);
  }

  // One way in for the menu and for a drop. The folder the report is already in changes nothing and shows no line.
  function moveTo(id: string, to: string | null) {
    const r = reports.find((x) => x.id === id);
    if (!r || r.folder === to) return;
    // No confirm: the report moves at once and leaves this list. The next row opens, and focus goes to 'Undo'.
    const at = shown.findIndex((x) => x.id === id);
    const next = shown[at + 1] ?? shown[at - 1];
    setReports((list) => list.map((x) => (x.id === id ? { ...x, folder: to } : x)));
    setMoved({ id, from: r.folder, to });
    if (next) setOpenId(next.id);
    focusNext.current = () => undoButton.current?.focus();
  }

  // The row comes back to its folder and opens again. The line is gone, so focus goes to its 'Move to'.
  function undo(m: Move) {
    setReports((list) => list.map((x) => (x.id === m.id ? { ...x, folder: m.from } : x)));
    setMoved(null);
    setOpenId(m.id);
    focusNext.current = () => moveButton.current?.focus();
  }

  function choose(to: string | null) {
    setMenuOpen(false);
    if (open) moveTo(open.id, to);
  }

  // Each folder takes a dropped row of the list, and nothing else: a dragged file or selected text shows no drop state.
  // While a row is over a folder, the folder shows the selected fill and an outline.
  const sidebar = (
    <Navigation aria-label="Folders">
      {places.map((p) => (
        <MenuItem
          key={p.name}
          id={`move-to-folder-drop-place-${p.id ?? 'none'}`}
          size="small"
          icon={p.icon}
          label={p.name}
          href={`/reports/${p.id ?? 'no-folder'}`}
          isSelected={p.id === placeId}
          aria-current={p.id === placeId ? 'page' : undefined}
          onDropItem={(id) => moveTo(id, p.id)}
          onClick={(event: { preventDefault: () => void }) => {
            // A real app lets the link go to its page. The example keeps the choice in state.
            event.preventDefault();
            openPlace(p.id);
          }}
        />
      ))}
    </Navigation>
  );

  return (
    <PageShell>
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Reports</Heading>
        <SettingsLayout
          nav={sidebar}
          showContent={showList}
          back={<Button size="small" type="tertiary" state="enabled" decoIcon={ChevronLeft} label="Back to Folders" onClickButton={() => setShowList(false)} />}
        >
          <Heading level={2} size="h6">{placeName(placeId)}</Heading>
          {/* The line stays until the next move or until the person leaves. It has no timer, and only the newest move has one. */}
          {moved && movedReport && (
            <Surface tone="panel" padding="small" align="start">
              <Cluster justify="between">
                <Paragraph size="body2" measure="none">
                  {moved.to ? `${movedReport.name} moved to ${placeName(moved.to)}.` : `${movedReport.name} moved out of ${placeName(moved.from)}.`}
                </Paragraph>
                <Button ref={undoButton} size="small" type="secondary" state="enabled" label="Undo" aria-label={`Undo moving ${movedReport.name}`} onClickButton={() => undo(moved)} />
              </Cluster>
            </Surface>
          )}
          {open ? (
            <Stack gap="large">
              {/* `draggable` lets a row be dropped on a folder. A drag carries one row. */}
              <ItemList
                id="move-to-folder-drop"
                aria-label={`Reports in ${placeName(placeId)}`}
                items={shown.map((r) => ({ id: r.id, label: r.name, secondLabel: r.updated }))}
                selectedId={open.id}
                onSelect={setOpenId}
                draggable
              />
              {/* The open report, under its list. A wider page puts it beside the list, as the case 'List and detail' does. */}
              <Surface tone="panel" padding="small" align="start">
                <Stack gap="medium">
                  <Cluster justify="between">
                    <Heading level={3} size="subtitle1">{open.name}</Heading>
                    {/* A drop needs a pointer, so the menu is here too. Its name starts with the visible label and names the report. */}
                    <Button
                      ref={moveButton}
                      size="small"
                      type="secondary"
                      state={menuOpen ? 'selected' : 'enabled'}
                      label="Move to"
                      decoIcon={FolderInput}
                      aria-label={`Move to a folder: ${open.name}`}
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      onClickButton={(e: { currentTarget: HTMLElement }) => {
                        setMenuAnchor(e.currentTarget);
                        setMenuOpen((o) => !o);
                      }}
                    />
                  </Cluster>
                  <Paragraph measure="none">{open.summary}</Paragraph>
                  <Paragraph size="body2" tone="secondary" measure="none">{open.updated}</Paragraph>
                </Stack>
              </Surface>
            </Stack>
          ) : (
            <EmptyBox size="small" text={placeId ? `No reports in ${placeName(placeId)}` : 'No reports without a folder'} secondText="Reports you move here appear here." />
          )}
        </SettingsLayout>
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        {/* A menu of choices: each folder is a `menuitemradio`, and the one the report is in is checked. 'No Folder' is first. */}
        <Menu navigable aria-label={open ? `Move ${open.name} to` : 'Move to'} width={200}>
          <MenuItem size="small" icon={places[0].icon} label={places[0].name} role="menuitemradio" isSelected={open?.folder === null} onClick={() => choose(null)} />
          <Line />
          {places.slice(1).map((p) => (
            <MenuItem key={p.name} size="small" icon={p.icon} label={p.name} role="menuitemradio" isSelected={open?.folder === p.id} onClick={() => choose(p.id)} />
          ))}
        </Menu>
      </Popover>
    </PageShell>
  );
}
```

## Native

On Apple put 'Move to' in the row's `contextMenu` or swipe actions and choose the folder in a sheet with a `List`. Add `.draggable` and `.dropDestination` on iPad and Mac. On Android open a bottom sheet of folders from the row's menu.
