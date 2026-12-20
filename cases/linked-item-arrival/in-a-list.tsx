'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ListFilter, Search, X } from 'lucide-react';
import ItemList from '../../components/itemList';
import { SettingsLayout } from '../../components/settingsSection';
import Heading from '../../components/heading';
import VisuallyHidden from '../../components/visuallyHidden';
import Paragraph from '../../components/paragraph';
import Alert from '../../components/alert';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import TextField from '../../components/textField';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import EmptyBox from '../../components/emptyBox';
import Surface from '../../components/surface';
import PageShell from '../../components/pageShell';
import { Cluster, Stack } from '../../components/layout';

type Status = 'Open' | 'Resolved';
type Thread = { id: string; title: string; from: string; status: Status; body: string[] };
// What an arrival took off, so 'Undo' can put it back. A filter the arrival left alone is not in it.
type Cleared = { status?: Status; query?: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server.
const threads: Thread[] = [
  { id: 'design-review', title: 'Design review', from: 'Omar Reyes', status: 'Open', body: ['The new home page screens are ready to look at.', 'Tell me what to change by Thursday.'] },
  { id: 'budget-review', title: 'Budget review', from: 'Ben Carter', status: 'Resolved', body: ['Every team stayed inside its plan this year.', 'I closed this thread on Nov 12, 2026.'] },
  { id: 'launch-plan', title: 'Launch plan', from: 'Mia Park', status: 'Open', body: ['The plan covers the announcement, the pricing page and the support hand-off.'] },
  { id: 'pricing-review', title: 'Pricing review', from: 'Ana Silva', status: 'Open', body: ['Two of the three plans change price in January.'] },
  { id: 'hiring-plan', title: 'Hiring plan', from: 'Leo Grant', status: 'Resolved', body: ['All four roles for the first half of next year are filled.'] },
];

const statuses: Status[] = ['Open', 'Resolved'];

const has = (t: Thread, words: string) => `${t.title} ${t.from}`.toLowerCase().includes(words.toLowerCase());

export default function LinkedItemArrivalInAList() {
  // Opens with two filters on, as a person may have left the list: open threads that match "review".
  const [status, setStatus] = useState<Status | null>('Open');
  const [query, setQuery] = useState('review');
  const [openId, setOpenId] = useState('design-review');
  // On a phone the list is the screen until a thread is open.
  const [showDetail, setShowDetail] = useState(false);
  // The filters the last arrival cleared. While it is set, the line with 'Undo' shows.
  const [cleared, setCleared] = useState<Cleared | null>(null);
  // The link pointed at a thread that is gone.
  const [gone, setGone] = useState(false);

  const [searchAnchor, setSearchAnchor] = useState<HTMLElement | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [filterAnchor, setFilterAnchor] = useState<HTMLElement | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);

  const openHeading = useRef<HTMLHeadingElement>(null);
  const searchButton = useRef<Focusable>(null);
  const filterButton = useRef<Focusable>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const words = query.trim();
  const shown = threads.filter((t) => (status === null || t.status === status) && (words === '' || has(t, words)));
  const filtering = words !== '' || status !== null;
  const matching = [words !== '' ? `"${words}"` : null, status !== null ? status.toLowerCase() : null].filter(Boolean).join(', ');
  const countLine = filtering ? `${shown.length} of ${threads.length} threads match ${matching}.` : `${threads.length} threads`;
  const open = threads.find((t) => t.id === openId);

  // The next action on the list ends both lines: 'Undo' is for the arrival that just happened.
  function endLines() {
    setCleared(null);
    setGone(false);
  }

  // A real app runs this once when the page loads, with the id from the address, such as /threads/budget-review.
  function arrive(id: string) {
    const thread = threads.find((t) => t.id === id);
    if (!thread) {
      // The thread is gone: one line says so. The list, its filters and the open thread stay as they are.
      setCleared(null);
      setGone(true);
      return;
    }
    // Only a filter that hides the thread is cleared. One that the thread passes stays on.
    const took: Cleared = {};
    if (status !== null && thread.status !== status) took.status = status;
    if (words !== '' && !has(thread, words)) took.query = query;
    if (took.status) setStatus(null);
    if (took.query !== undefined) setQuery('');
    setGone(false);
    setOpenId(thread.id);
    setShowDetail(true);
    // Focus goes to the thing the link pointed at: the heading of the open thread.
    focusNext.current = () => openHeading.current?.focus();
    // The page says what it cleared. With no filter in the way, nothing is cleared and no line shows.
    setCleared(took.status || took.query !== undefined ? took : null);
  }

  // The filters come back. The thread may leave the list, and it stays open beside it.
  // The line is gone, so focus goes to the Button of a filter that came back. Its name says the filter.
  function undo(took: Cleared) {
    if (took.status) setStatus(took.status);
    if (took.query !== undefined) setQuery(took.query);
    setCleared(null);
    focusNext.current = () => (took.query !== undefined ? searchButton : filterButton).current?.focus();
  }

  // The Button clears the words and the filter. Focus goes to the search button, because the field is in the closed Popover.
  function clearFilter() {
    endLines();
    setQuery('');
    setStatus(null);
    searchButton.current?.focus();
  }

  function chooseStatus(next: Status | null) {
    endLines();
    setFilterOpen(false);
    setStatus(next);
  }

  // A real app passes the router from its framework and reads the open thread from its address. Here both set it.
  const router = {
    push: (url: string) => setOpenId(url.split('/').pop() ?? threads[0].id),
    replace: (url: string) => setOpenId(url.split('/').pop() ?? threads[0].id),
  };

  // The list is the `nav` itself, so on a phone it is the whole screen.
  const list = shown.length > 0 ? (
    <ItemList
      id="linked-item-arrival-in-a-list"
      aria-label="Threads"
      items={shown.map((t) => ({ id: t.id, label: t.title, secondLabel: `${t.from}, ${t.status.toLowerCase()}` }))}
      selectedId={openId}
      onSelect={(id, how) => {
        endLines();
        if (how === 'keyboard') router.replace(`/threads/${id}`);
        else router.push(`/threads/${id}`);
        setShowDetail(true);
      }}
    />
  ) : (
    <EmptyBox
      size="small"
      icon={Search}
      text={words !== '' ? `No ${status ? `${status.toLowerCase()} ` : ''}threads match "${words}"` : `No ${status?.toLowerCase()} threads`}
      secondText={words !== '' ? 'Check the spelling, or search for fewer words.' : 'Choose another status, or clear the filter.'}
      action={<Button size="small" type="secondary" state="enabled" label={status !== null ? 'Clear Filter' : 'Clear Search'} onClickButton={clearFilter} />}
    />
  );

  return (
    <PageShell>
      <Stack gap="xlarge">
        {/* These two Buttons stand in for a link that someone sent. A real app has no such Buttons: it reads the address. */}
        <Cluster gap="small">
          <Button size="small" type="secondary" state="enabled" label="Open the Link to Budget Review" onClickButton={() => arrive('budget-review')} />
          <Button size="small" type="secondary" state="enabled" label="Open the Link to a Deleted Thread" onClickButton={() => arrive('offsite')} />
        </Cluster>
        <Stack gap="large">
          <Stack gap="small">
            <Cluster justify="between">
              <Heading level={1} size="h5">Threads</Heading>
              {/* Search and the filter, as the cases 'Collapsible search' and 'Filter menu' say. */}
              <Cluster gap="small">
                <Tooltip title={words !== '' ? `Search: ${words}` : 'Search'}>
                  <IconButton
                    ref={searchButton}
                    color={words !== '' ? 'secondary' : 'iconOnly'}
                    state={searchOpen ? 'selected' : 'enabled'}
                    size="small"
                    icon={Search}
                    ariaLabel={words !== '' ? `Search: ${words}` : 'Search'}
                    aria-haspopup="dialog"
                    aria-expanded={searchOpen}
                    onClick={(e: { currentTarget: HTMLElement }) => {
                      setSearchAnchor(e.currentTarget);
                      setSearchOpen((o) => !o);
                    }}
                  />
                </Tooltip>
                <Tooltip title={status ?? 'Filter by status'}>
                  <IconButton
                    ref={filterButton}
                    color={status ? 'secondary' : 'iconOnly'}
                    state={filterOpen ? 'selected' : 'enabled'}
                    size="small"
                    icon={ListFilter}
                    ariaLabel={status ? `Filter by status: ${status}` : 'Filter by status'}
                    aria-haspopup="menu"
                    aria-expanded={filterOpen}
                    onClick={(e: { currentTarget: HTMLElement }) => {
                      setFilterAnchor(e.currentTarget);
                      setFilterOpen((o) => !o);
                    }}
                  />
                </Tooltip>
              </Cluster>
            </Cluster>
            {/* What the list holds, and what the search and the filter leave. */}
            <Paragraph role="status" tone="secondary" size="body2" measure="none">{countLine}</Paragraph>
          </Stack>
          {/* Focus is on the thread, so a live region says the line. It is on the page before its text is set. */}
          <VisuallyHidden role="status">{cleared ? 'Filters cleared to show this thread.' : ''}</VisuallyHidden>
          {/* The line stays until the next action on the list or until the person leaves. It has no timer. */}
          {cleared && (
            <Surface tone="panel" padding="small" align="start">
              <Cluster justify="between">
                <Paragraph size="body2" measure="none">Filters cleared to show this thread.</Paragraph>
                <Button size="small" type="secondary" state="enabled" label="Undo" aria-label="Undo clearing the filters" onClickButton={() => undo(cleared)} />
              </Cluster>
            </Surface>
          )}
          {/* A thread that is gone: one line, and the list as it is. */}
          {gone && <Alert type="info" variant="inline" message="This thread was deleted." autoDismiss={false} />}
          <SettingsLayout
            navWidth="wide"
            nav={list}
            showContent={showDetail}
            back={<Button size="small" type="tertiary" state="enabled" decoIcon={ChevronLeft} label="Back to Threads" onClickButton={() => setShowDetail(false)} />}
          >
            {open && (
              <>
                <Stack gap="small">
                  <Heading ref={openHeading} tabIndex={-1} level={2} size="h6">{open.title}</Heading>
                  <Paragraph tone="secondary" size="body2" measure="none">{open.from}, {open.status.toLowerCase()}</Paragraph>
                </Stack>
                <Stack gap="medium">
                  {open.body.map((paragraph) => (
                    <Paragraph key={paragraph} measure="none">{paragraph}</Paragraph>
                  ))}
                </Stack>
              </>
            )}
          </SettingsLayout>
        </Stack>
      </Stack>

      <Popover open={searchOpen} anchorEl={searchAnchor} onClose={() => setSearchOpen(false)} returnFocus aria-label="Search">
        <Menu width={288}>
          <TextField
            id="linked-item-arrival-in-a-list-search"
            type="search"
            size="small"
            autoFocus
            aria-label="Search threads"
            placeholder="Search threads"
            value={query}
            onChange={(e) => {
              endLines();
              setQuery(e.target.value);
            }}
            onKeyDown={(e) => {
              // Escape clears the search and closes. Enter closes and keeps it.
              if (e.key === 'Escape') {
                e.preventDefault();
                endLines();
                setQuery('');
                setSearchOpen(false);
              } else if (e.key === 'Enter') {
                e.preventDefault();
                setSearchOpen(false);
              }
            }}
          />
        </Menu>
      </Popover>
      <Popover open={filterOpen} anchorEl={filterAnchor} onClose={() => setFilterOpen(false)} returnFocus>
        <Menu navigable aria-label="Filter by status" width={200}>
          {statuses.map((s) => (
            <MenuItem key={s} size="small" label={s} isSelected={s === status} role="menuitemradio" onClick={() => chooseStatus(s)} />
          ))}
          {status && <Line />}
          {status && <MenuItem size="small" icon={X} label="Clear Filter" onClick={() => chooseStatus(null)} />}
        </Menu>
      </Popover>
    </PageShell>
  );
}
