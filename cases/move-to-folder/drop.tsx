'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Folder, FolderInput, FolderMinus, type LucideIcon } from 'lucide-react';
import PageShell from '../../components/pageShell';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Button from '../../components/button';
import Navigation from '../../components/navigation';
import ItemList from '../../components/itemList';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import EmptyBox from '../../components/emptyBox';
import Surface from '../../components/surface';
import { SettingsLayout } from '../../components/settingsSection';
import { Cluster, Stack } from '../../components/layout';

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
