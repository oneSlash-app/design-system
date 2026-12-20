'use client';
import { useState, type KeyboardEvent } from 'react';
import { FileText, Hash, Search, SquareCheck } from 'lucide-react';
import Modal from '../../components/modal';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TextField from '../../components/textField';
import Button from '../../components/button';
import EmptyBox from '../../components/emptyBox';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import useHotkey from '../../components/useHotkey';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app reads these from the server. The most recent place comes first.
type Place = { id: string; title: string; kind: 'channel' | 'task' | 'doc'; workspace: string };
const places: Place[] = [
  { id: 'launch-plan', title: 'launch-plan', kind: 'channel', workspace: 'Acme Design' },
  { id: 'press-kit', title: 'Update the press kit', kind: 'task', workspace: 'Acme Design' },
  { id: 'pricing-notes', title: 'Pricing notes', kind: 'doc', workspace: 'Acme Marketing' },
  { id: 'launch-checklist', title: 'Launch checklist', kind: 'doc', workspace: 'Acme Design' },
  { id: 'design-review', title: 'design-review', kind: 'channel', workspace: 'Acme Design' },
  { id: 'hiring-plan', title: 'Hiring plan', kind: 'doc', workspace: 'Acme Engineering' },
];
const icons = { channel: Hash, task: SquareCheck, doc: FileText };

// At most this many rows show, so the list never needs to scroll; typing more letters narrows it.
const MAX_RESULTS = 6;
const listId = 'quick-switcher-results';
const optionId = (p: Place) => `quick-switcher-option-${p.id}`;

// Places with a word that starts with what was typed. With nothing typed it shows the most recent.
function matches(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return places.slice(0, MAX_RESULTS);
  return places.filter((p) => p.title.toLowerCase().split(/[\s-]+/).some((w) => w.startsWith(q))).slice(0, MAX_RESULTS);
}

export default function QuickSwitcherModal() {
  // Opens with the switcher showing, as if the person just pressed Cmd+K.
  const [open, setOpen] = useState(true);
  const [query, setQuery] = useState('la');
  const [active, setActive] = useState(0);
  const [here, setHere] = useState<Place>(places[0]);
  // Bumped by 'Clear Search'. It remounts the search field with `autoFocus`, so focus goes back to the field
  // instead of being lost with the Button that the list replaces.
  const [fieldKey, setFieldKey] = useState(0);

  const results = matches(query);
  const listOpen = results.length > 0;

  function openSwitcher() {
    setQuery('');
    setActive(0);
    setOpen(true);
  }

  // The shortcut works from anywhere on the page except a text field. Cmd+K inside the switcher's own field does nothing.
  useHotkey('k', () => {
    if (!open) openSwitcher();
  });

  function change(value: string) {
    setQuery(value);
    setActive(0);
  }

  // A real app goes to the place here. Closing hands focus back to what had it before the switcher opened.
  function go(place: Place) {
    setHere(place);
    setOpen(false);
  }

  function clearSearch() {
    setQuery('');
    setActive(0);
    setFieldKey((k) => k + 1);
  }

  // Focus stays in the field; the arrows move the highlight and Enter opens it. Escape is the Modal's.
  function keyDown(e: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    // An input method (Korean, Japanese, Chinese) uses Enter and the arrows while it composes: leave them to it.
    if (e.nativeEvent.isComposing || e.keyCode === 229) return;
    if (!listOpen) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(results[active]);
    }
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">{here.title}</Heading>
          {/* A shortcut alone is not found by most people, so a Button opens it too. */}
          <Button
            size="small"
            type="secondary"
            state="enabled"
            label="Go to"
            decoIcon={Search}
            aria-haspopup="dialog"
            aria-keyshortcuts="Meta+K Control+K"
            onClickButton={openSwitcher}
          />
        </Cluster>
        <Paragraph tone="secondary" size="body2" measure="none">
          {here.workspace}. Press Cmd+K, or Ctrl+K on Windows, to go to a channel, task or document.
        </Paragraph>
      </Stack>
      <Modal isOpen={open} size="small" title="Go to" initialFocus="body" onClose={() => setOpen(false)}>
        <Stack gap="medium">
          <TextField
            key={fieldKey}
            id="quick-switcher-query"
            type="search"
            // The Modal focuses the field when it opens. `autoFocus` only after 'Clear Search', which remounts the field.
            autoFocus={fieldKey > 0}
            aria-label="Go to"
            placeholder="Search channels, tasks and documents"
            value={query}
            onChange={(e) => change(e.target.value)}
            onKeyDown={keyDown}
            // Focus stays in the field; the field points at the list and at the highlighted row.
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={listOpen}
            aria-controls={listOpen ? listId : undefined}
            aria-activedescendant={listOpen ? optionId(results[active]) : undefined}
          />
          {listOpen ? (
            <Menu role="listbox" id={listId} aria-label="Places" width="100%">
              {results.map((p, i) => (
                <MenuItem
                  key={p.id}
                  id={optionId(p)}
                  role="option"
                  tabIndex={-1}
                  isActive={i === active}
                  aria-selected={i === active}
                  size="small"
                  icon={icons[p.kind]}
                  label={p.title}
                  secondLabel={p.workspace}
                  onClick={() => go(p)}
                />
              ))}
            </Menu>
          ) : (
            // The case 'Empty search' says what to show: the words searched for, and a way to clear them.
            <EmptyBox
              size="small"
              icon={Search}
              text={`No places match "${query.trim()}"`}
              secondText="Check the spelling, or search for fewer words."
              action={<Button size="medium" type="secondary" state="enabled" label="Clear Search" onClickButton={clearSearch} />}
            />
          )}
        </Stack>
      </Modal>
    </Center>
  );
}
