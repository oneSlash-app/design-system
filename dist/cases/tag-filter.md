# Tag filter

A person filters a list by a tag, and adds, renames and deletes the tags themselves.

**Not built yet:** Commentify builds this from tabs, with a menu that is not navigable and does not give focus back. Its Delete item is not danger, and its confirm says 'Are you sure you want to delete this tag?', labels the action 'Yes, Delete' in the primary color, and says the comments move to the 'All' tab. Escape does nothing in its rename field, and the Check and X buttons beside it have no names. A new tag is called 'Untitled' with no field to name it.

## Do

- Use a row of `Tag` with `variant="contained"` and `size="medium"` in a `Cluster`. Put 'All' first, then each tag. The row wraps.
- Mark the chosen one with `state="selected"`. A clickable `Tag` is a toggle and reports `aria-pressed`.
- Choose Tags over a `SegmentedControl`. A `SegmentedControl` is for a fixed set of two to five, as in the case 'Range switch'. It cannot grow, wrap or hold a field.
- Show one More `IconButton` after the selected tag: `ariaLabel="More actions for tag Design"`. The row gets one extra stop, not one for each tag.
- Open a navigable menu from it: `<Popover returnFocus>` around `<Menu navigable aria-label="Tag actions">` with 'Rename', then a danger 'Delete'.
- Rename in place, as the case 'Rename' says. The row becomes a field with `aria-label="Rename tag Design"`. Enter and a click away save, and Escape cancels.
- Add a tag with a 'Add Tag' Button that turns the row into the same field, with `aria-label="New tag name"`. The new tag is chosen once it is added.
- Show a name that is taken under the field with `error` and `errorText`, and keep what the person typed.
- Confirm Delete in a small Modal, as the case 'Delete confirm' says: 'Cancel' first, then a danger 'Delete'.
- Say where the items go: 'Its 3 items stay in All, with no tag.' Name the tag in a toast when it is gone.
- Put focus on the More button after Rename or Cancel, and on 'Add Tag' after a delete, since the tag and its More button are gone.

## Don't

- Do not use a `SegmentedControl` for tags that people add and delete.
- Do not delete the items with their tag.
- Do not say 'Are you sure?' in the confirm. Say what is deleted and where the items go.
- Do not add a 'Delete' that has no confirm. A tag may be on many items.
- Do not leave the row on a tag that was just deleted. It goes back to All.

## Example: Row of toggle Tags

Uses: `Button`, `Center`, `Cluster`, `EmptyBox`, `Heading`, `IconButton`, `Menu`, `MenuItem`, `Modal`, `Paragraph`, `Popover`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Tag`, `TextField`, `Toaster`, `Tooltip`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Modal from 'oneslash-design-system/components/modal';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TextField from 'oneslash-design-system/components/textField';
import Tag from 'oneslash-design-system/components/tag';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the server. 'All' is not a tag: it shows every item.
type Item = { id: string; title: string; tagId: string | null };
const firstTags = [
  { id: 'design', name: 'Design' },
  { id: 'research', name: 'Research' },
  { id: 'ideas', name: 'Ideas' },
];
const firstItems: Item[] = [
  { id: 'i1', title: 'Pricing page teardown', tagId: 'research' },
  { id: 'i2', title: 'Color tokens for dark mode', tagId: 'design' },
  { id: 'i3', title: 'Onboarding checklist patterns', tagId: 'design' },
  { id: 'i4', title: 'Interview notes, March', tagId: 'research' },
  { id: 'i5', title: 'A weekly digest email', tagId: 'ideas' },
  { id: 'i6', title: 'Keyboard shortcut cheat sheet', tagId: null },
];

// What the field is for: a new tag, or the selected tag's new name.
type Editing = 'add' | 'rename' | null;

export default function TagFilterTags() {
  const [tags, setTags] = useState(firstTags);
  const [items, setItems] = useState(firstItems);
  // null is 'All'.
  const [selected, setSelected] = useState<string | null>('design');
  const [editing, setEditing] = useState<Editing>(null);
  const [draft, setDraft] = useState('');
  const [taken, setTaken] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  const moreButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const addButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Enter and Escape end the edit before the field goes away, so its blur must not save again.
  const ended = useRef(false);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  const tag = tags.find((t) => t.id === selected);
  const shown = selected === null ? items : items.filter((i) => i.tagId === selected);
  const nameOf = (tagId: string | null) => tags.find((t) => t.id === tagId)?.name ?? 'No tag';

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

  function startEditing(kind: 'add' | 'rename') {
    ended.current = false;
    setDraft(kind === 'rename' && tag ? tag.name : '');
    setTaken(false);
    setEditing(kind);
  }

  // Enter and a click away save. An empty or unchanged name cancels. A name that is taken stays in the field with
  // the error, so what the person typed is not lost. `byKey` is true for Enter, where focus goes back to where it was.
  function finish(byKey: boolean) {
    if (ended.current || !editing) return;
    const name = draft.trim();
    const unchanged = editing === 'rename' && name === tag?.name;
    if (!name || unchanged) return cancel(byKey);
    if (tags.some((t) => !(editing === 'rename' && t.id === selected) && t.name.toLowerCase() === name.toLowerCase())) {
      setTaken(true);
      return;
    }
    ended.current = true;
    // A real app sends the name to the server here and shows it at once.
    if (editing === 'rename') {
      setTags((list) => list.map((t) => (t.id === selected ? { ...t, name } : t)));
    } else {
      const id = `tag-${name.toLowerCase().replace(/\s+/g, '-')}`;
      setTags((list) => [...list, { id, name }]);
      setSelected(id);
    }
    leave(byKey);
  }

  function cancel(byKey: boolean) {
    if (ended.current) return;
    ended.current = true;
    leave(byKey);
  }

  function leave(byKey: boolean) {
    const kind = editing;
    setEditing(null);
    setTaken(false);
    if (byKey) focusNext.current = () => (kind === 'rename' ? moreButton.current : addButton.current)?.focus();
  }

  function openMenu(anchorEl: HTMLElement) {
    setMenuAnchor(anchorEl);
    setMenuOpen((o) => !o);
  }

  // The menu closes on any choice. Its Popover gives focus back to the More button.
  function rename() {
    setMenuOpen(false);
    startEditing('rename');
  }

  function askToDelete() {
    setMenuOpen(false);
    setConfirming(true);
  }

  // 'Cancel' ends the confirm; the More button is still there, so focus goes back to it.
  function keepTag() {
    if (deleting) return;
    setConfirming(false);
    focusNext.current = () => moreButton.current?.focus();
  }

  // The items keep their place in 'All' and lose the tag. The tag and its More button are gone, so focus goes to 'Add Tag'.
  function confirmDelete() {
    if (deleting || !tag) return;
    const gone = tag;
    setDeleting(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setDeleting(false);
      setConfirming(false);
      setTags((list) => list.filter((t) => t.id !== gone.id));
      setItems((list) => list.map((i) => (i.tagId === gone.id ? { ...i, tagId: null } : i)));
      setSelected(null);
      toastIds.current.push(toast({ type: 'success', message: `Tag '${gone.name}' deleted.` }));
      focusNext.current = () => addButton.current?.focus();
    }, 1200);
  }

  const taggedCount = tag ? items.filter((i) => i.tagId === tag.id).length : 0;

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5">Reading list</Heading>
        {editing ? (
          // The row of tags becomes the field, as the case 'Rename' says for a name that is on screen. Enter and a click away save, Escape cancels.
          <TextField
            key={editing}
            id="tag-filter-name"
            size="small"
            autoFocus
            aria-label={editing === 'rename' ? `Rename tag ${tag?.name}` : 'New tag name'}
            placeholder={editing === 'add' ? 'Tag name' : undefined}
            value={draft}
            error={taken}
            errorText="A tag with this name already exists."
            onChange={(e) => {
              setDraft(e.target.value);
              setTaken(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                finish(true);
              } else if (e.key === 'Escape') {
                e.preventDefault();
                cancel(true);
              }
            }}
            onBlur={() => finish(false)}
          />
        ) : (
          // Tags that people add, rename and delete are not a fixed short set, so they are toggle Tags in a row that wraps.
          <Cluster gap="small">
            <Tag variant="contained" size="medium" label="All" state={selected === null ? 'selected' : 'enabled'} onClick={() => setSelected(null)} />
            {tags.map((t) => (
              <Tag key={t.id} variant="contained" size="medium" label={t.name} state={t.id === selected ? 'selected' : 'enabled'} onClick={() => setSelected(t.id)} />
            ))}
            {/* One More button, for the tag that is selected, so the row has one extra stop and not one per tag. */}
            {tag && (
              <Tooltip title="More">
                <IconButton
                  ref={moreButton}
                  color="iconOnly"
                  state={menuOpen ? 'selected' : 'enabled'}
                  size="small"
                  iconName="Ellipsis"
                  ariaLabel={`More actions for tag ${tag.name}`}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  onClick={(e: { currentTarget: HTMLElement }) => openMenu(e.currentTarget)}
                />
              </Tooltip>
            )}
            <Button ref={addButton} size="small" type="tertiary" state="enabled" label="Add Tag" decoIcon="Plus" onClickButton={() => startEditing('add')} />
          </Cluster>
        )}
        {shown.length > 0 ? (
          <TableContainer>
            {shown.map((i) => (
              <TableRow key={i.id}>
                <TableCell>{i.title}</TableCell>
                <TableCell width="120px">{nameOf(i.tagId)}</TableCell>
              </TableRow>
            ))}
          </TableContainer>
        ) : (
          <EmptyBox size="small" icon="Tag" text={`No items tagged '${tag?.name}'`} secondText="Items you tag appear here." />
        )}
      </Stack>
      <Popover open={menuOpen} anchorEl={menuAnchor} onClose={() => setMenuOpen(false)} returnFocus>
        <Menu navigable aria-label="Tag actions" width={180}>
          <MenuItem size="small" iconName="Pencil" label="Rename" onClick={rename} />
          {/* Delete is last, and danger. */}
          <MenuItem size="small" color="danger" iconName="Trash2" label="Delete" onClick={askToDelete} />
        </Menu>
      </Popover>
      <Modal
        isOpen={confirming}
        size="small"
        title="Delete Tag"
        onClose={keepTag}
        actions={
          <>
            <Button size="small" type="tertiary" state={deleting ? 'disabled' : 'enabled'} label="Cancel" onClickButton={keepTag} />
            <Button size="small" type="primary" color="danger" state="enabled" label="Delete" loading={deleting} onClickButton={confirmDelete} />
          </>
        }
      >
        <Paragraph measure="none">{`This deletes the tag '${tag?.name ?? ''}'.`}</Paragraph>
        <Paragraph tone="secondary" size="body2" measure="none">
          {taggedCount === 1 ? 'Its 1 item stays in All, with no tag.' : `Its ${taggedCount} items stay in All, with no tag.`}
        </Paragraph>
      </Modal>
    </Center>
  );
}
```

## Native

On Apple use a horizontal `ScrollView` of toggle `Button`s, with a `.contextMenu` on each tag: Rename, then Delete in the `.destructive` role, which asks in a `confirmationDialog`. On Android use `FilterChip`s in a `LazyRow`.

Seen in: Commentify.
