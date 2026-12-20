# Arrival at a linked item

A person follows a link to one thing inside a page, such as a thread in a list that has filters on, or one message in a long thread.

For: an app

## Do

- Open the linked item as the case 'List and detail' says. Its row is the current one, and on a phone its detail shows with 'Back to Threads'.
- Clear only a filter that would hide the item. A filter or a search that the item passes stays on.
- Say what was cleared in one line above the list, 'Filters cleared to show this thread.', with an 'Undo' Button.
- Show no line when no filter hid the item. Nothing was cleared.
- Keep the line until the next action on the list or until the person leaves, as the case 'Undo' says.
- Move focus to the heading of the open item on arrival, with `tabIndex={-1}`. Say the line in a `role="status"` part that is on the page before its text is set.
- Name the Button 'Undo clearing the filters', and keep it directly above the list. It puts the filters back. The item may then leave the list, and it stays open.
- Move focus after 'Undo' to the Button of a filter that came back, beside the page heading. Its name says the filter, such as 'Filter by status: Open'.
- Scroll a linked message into view with the ref of its `Message`, and place it in the middle of the screen.
- Mark the message with `tone="highlight"` for 2 seconds, then take the mark off. Keep the timer in a ref and clear it on unmount.
- Move focus to the first control inside the message, such as its 'Copy link' button, with `preventScroll`. `Message` is not a tab stop, so the row itself cannot take focus.
- Give a message with no control of its own a 'Copy link' `IconButton` in `actions`, so every message a link can point at has something to take focus.
- Follow the rule 'Motion stops for a reader who asks, and anything that starts by itself can be paused'. Read `useReducedMotion`, and do not animate the scroll when it is true.
- Show one line in an info `Alert` when the item is gone: 'This message was deleted.', or 'This thread was deleted.' Leave the list or the thread as it is.
- Follow the case 'No access' when the person may not see the item. Say it is there and who can open it.

## Don't

- Do not clear filters silently. The person would come back to a list they did not set.
- Do not clear a filter that the item passes.
- Do not put 'Undo' in a toast, and do not take the line away on a timer.
- Do not leave the mark on for good. It shows where the link pointed, and after that it reads as a selection.
- Do not mark the message and leave focus at the top of the page. A keyboard would have to walk the whole thread.
- Do not animate the scroll under reduced motion.
- Do not show the case 'Page not found' for an item that was deleted from a list or a thread that is still there.

## Option: An item in a list

Use when: The link opens one item in a list that may be filtered.

Uses: `Alert`, `Button`, `Cluster`, `EmptyBox`, `Heading`, `IconButton`, `ItemList`, `Line`, `Menu`, `MenuItem`, `PageShell`, `Paragraph`, `Popover`, `SettingsLayout`, `Stack`, `Surface`, `TextField`, `Tooltip`, `VisuallyHidden`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ListFilter, Search, X } from 'lucide-react';
import ItemList from 'oneslash-design-system/components/itemList';
import { SettingsLayout } from 'oneslash-design-system/components/settingsSection';
import Heading from 'oneslash-design-system/components/heading';
import VisuallyHidden from 'oneslash-design-system/components/visuallyHidden';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import TextField from 'oneslash-design-system/components/textField';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Surface from 'oneslash-design-system/components/surface';
import PageShell from 'oneslash-design-system/components/pageShell';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: A message in a thread

Use when: The link points at one message.

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `Toaster`, `Tooltip`, `UserImage`, `dismissToast`, `toast`, `useReducedMotion`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Link as LinkIcon } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import useReducedMotion from 'oneslash-design-system/components/useReducedMotion';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Row = { id: string; from: string; at: string; text: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server. Rows from one sender are 5 minutes apart or more, so none is compact.
const thread: Row[] = [
  { id: 'm1', from: 'Dana Lee', at: '2026-11-16T13:05:00Z', text: 'I am closing the budget review this week. Please post your numbers here.' },
  { id: 'm2', from: 'Omar Reyes', at: '2026-11-16T13:09:00Z', text: 'Design spent 96 percent of its plan. The last invoice from the type foundry is still open.' },
  { id: 'm3', from: 'Mia Park', at: '2026-11-16T13:14:00Z', text: 'Support is at 91 percent. We did not fill the second weekend shift.' },
  { id: 'm4', from: 'Dana Lee', at: '2026-11-16T13:20:00Z', text: 'Thanks. Omar, when does the foundry invoice land?' },
  { id: 'm5', from: 'Omar Reyes', at: '2026-11-16T13:26:00Z', text: 'They said Nov 20, 2026. It is $1,200.00, so we end at 98 percent.' },
  { id: 'm6', from: 'Ben Carter', at: '2026-11-16T13:31:00Z', text: 'Finance is at 88 percent. The audit cost less than we planned.' },
  { id: 'm7', from: 'Mia Park', at: '2026-11-16T13:40:00Z', text: 'Can the money Support did not spend move to next year?' },
  { id: 'm8', from: 'Dana Lee', at: '2026-11-16T13:46:00Z', text: 'No. Each plan starts from zero in January. Ask for the shift in the new plan.' },
  { id: 'm9', from: 'Ben Carter', at: '2026-11-16T13:58:00Z', text: 'Sales came in at 99 percent. Travel was higher in October and lower in November.' },
  { id: 'm10', from: 'Omar Reyes', at: '2026-11-16T14:07:00Z', text: 'Do we report the percent of the plan, or the amount left?' },
  { id: 'm11', from: 'Dana Lee', at: '2026-11-16T14:15:00Z', text: 'Both. The percent goes in the summary and the amount in the table.' },
  { id: 'm12', from: 'Mia Park', at: '2026-11-16T14:28:00Z', text: 'Marketing has not posted yet. Ben, do you have their numbers?' },
  { id: 'm13', from: 'Ben Carter', at: '2026-11-16T14:40:00Z', text: 'Marketing went over its plan by 4 percent. The launch event cost $3,100.00 more than the quote.' },
  { id: 'm14', from: 'Dana Lee', at: '2026-11-16T14:46:00Z', text: 'That needs a note in the summary. Who signed off on the new quote?' },
  { id: 'm15', from: 'Ben Carter', at: '2026-11-16T14:52:00Z', text: 'Leo Grant did, on Oct 28, 2026. I will add the note today.' },
  { id: 'm16', from: 'Omar Reyes', at: '2026-11-16T15:05:00Z', text: 'I will check the table once the note is in.' },
];

export default function LinkedItemArrivalInAThread() {
  // The message the link pointed at. It is marked for 2 seconds, never for good.
  const [marked, setMarked] = useState<string | null>(null);
  // The link pointed at a message that is gone.
  const [gone, setGone] = useState(false);
  const reducedMotion = useReducedMotion();
  const markTimer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  // The clipboard answers later; by then the example may be gone.
  const mounted = useRef(true);
  // Each row and its first control, by message id.
  const rows = useRef<Record<string, HTMLElement | null>>({});
  const linkButtons = useRef<Record<string, Focusable>>({});

  // On unmount it stops the timer and closes every toast it opened.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(markTimer.current);
      toastIds.current.forEach((id) => dismissToast(id));
      toastIds.current = [];
    };
  }, []);

  // A real app runs this once when the thread has loaded, with the id from the address, such as ?message=m13.
  function arrive(id: string) {
    const row = rows.current[id];
    if (!row) {
      // The message is gone: one line says so, and the thread stays where it is.
      setGone(true);
      return;
    }
    setGone(false);
    // Under reduced motion the row is simply there: the scroll does not animate.
    row.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    // `Message` is not a tab stop, so focus goes to the first control inside it. The scroll above already
    // brings the row into view, so the focus itself does not scroll.
    linkButtons.current[id]?.focus({ preventScroll: true });
    setMarked(id);
    clearTimeout(markTimer.current);
    markTimer.current = setTimeout(() => setMarked(null), 2000);
  }

  // The result shows in a toast. A clipboard that is missing or refuses says to copy by hand, in an error toast that stays.
  function copyLink(m: Row) {
    const link = `https://example.com/threads/budget-review?message=${m.id}`;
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

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="xlarge">
        {/* These two Buttons stand in for a link that someone sent. A real app has no such Buttons: it reads the address. */}
        <Cluster gap="small">
          <Button size="small" type="secondary" state="enabled" label="Open the Link to Ben's Message" onClickButton={() => arrive('m13')} />
          <Button size="small" type="secondary" state="enabled" label="Open the Link to a Deleted Message" onClickButton={() => arrive('m0')} />
        </Cluster>
        <Stack gap="large">
          <Heading level={1} size="h5">Budget review</Heading>
          {/* A message that is gone: one line, and the thread as it is. */}
          {gone && <Alert type="info" variant="inline" message="This message was deleted." autoDismiss={false} />}
          {/* A real app gives the list that holds the rows role="log". */}
          <Stack gap="small">
            {thread.map((m) => (
              <Message
                key={m.id}
                ref={(el) => { rows.current[m.id] = el; }}
                id={`linked-item-arrival-in-a-thread-${m.id}`}
                aria-label={m.from}
                tone={marked === m.id ? 'highlight' : 'default'}
                avatar={<UserImage userHandle={m.from} decorative />}
                name={m.from}
                meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" hourCycle="12" timeZone="UTC" />}
                actions={
                  <Tooltip title="Copy link">
                    <IconButton
                      ref={(el) => { linkButtons.current[m.id] = el; }}
                      color="iconOnly"
                      state="enabled"
                      size="small"
                      icon={LinkIcon}
                      ariaLabel={`Copy link to the message from ${m.from}`}
                      onClick={() => copyLink(m)}
                    />
                  </Tooltip>
                }
              >
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>
            ))}
          </Stack>
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple open the item from the link with a `NavigationPath`, and scroll to a message with `ScrollViewReader` and `scrollTo(_:anchor:)`. Move VoiceOver to the row with `AccessibilityFocusState`. On Android use `animateScrollToItem` on the `LazyListState`, which follows the animator duration scale.
