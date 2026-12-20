# Refresh that failed

A list is on screen, and a refresh of it fails. The rows the person was reading are still good, only older.

For: an app

## Do

- Keep the rows that were on screen. A refresh that failed takes nothing away.
- Show a warning `Alert` above the rows: 'Could not refresh. Showing comments from 2:40 PM.' Make it `variant="inline"` with `autoDismiss={false}` and no close button, so it stays until a refresh works.
- Make it a warning, not an error, because the old rows are still good to read. An error is for a load, or for an update with nothing old to show.
- Say in the line how old the rows are. Use the time of the last refresh that worked, written as the page writes its times.
- Pass 'Try Again' as the Alert's `action`. It is `loading` while it works and keeps its label, as the case 'Load failure' says.
- Keep the 'Refresh' `IconButton` on the page with one name, such as 'Refresh comments'. It shows `loading` while it works and stays focusable.
- Run one refresh at a time. While 'Try Again' works, 'Refresh' is disabled, and the other way round.
- Keep the line and its time when a try fails again. Nothing changes on screen, so say 'Could not refresh again.' in a hidden `role="status"` part.
- Take the line away when a refresh works, and show the new rows. Show no toast.
- Move focus to the 'Refresh' `IconButton` when 'Try Again' worked, because the line and its Button are gone. Leave focus where it is when 'Refresh' was pressed.
- Tell a screen reader what the refresh brought, in the same hidden status: 'Comments refreshed. 2 new comments.'
- Follow the case 'Load failure' when there are no rows to keep, such as on the first load.

## Don't

- Do not empty the list when a refresh fails.
- Do not swap in the state of the case 'Load failure'. That state is for a list with nothing to show.
- Do not show a toast for a refresh that failed, or for one that worked.
- Do not hide how old the rows are.
- Do not change the name of 'Refresh' while it works, such as to 'Refreshing'.
- Do not show the error's own message, such as 'Failed to fetch'.

## Example: Line above the old rows

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Stack`, `TimeStamp`, `Tooltip`, `UserImage`, `VisuallyHidden`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import VisuallyHidden from 'oneslash-design-system/components/visuallyHidden';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Comment = { id: string; from: string; at: string; text: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server. These are the rows of the last refresh that worked, at 2:40 PM.
const firstComments: Comment[] = [
  { id: 'c1', from: 'Ben Carter', at: '2026-11-16T14:12:00Z', text: 'Finance is at 88 percent of its plan. Who has the numbers for the other teams?' },
  { id: 'c2', from: 'Omar Reyes', at: '2026-11-16T14:26:00Z', text: 'Design spent 96 percent of its plan. One invoice is still open.' },
  { id: 'c3', from: 'Mia Park', at: '2026-11-16T14:38:00Z', text: 'Support is at 91 percent. I will post the table today.' },
];

// What a refresh that works brings in.
const newerComments: Comment[] = [
  { id: 'c4', from: 'Ben Carter', at: '2026-11-16T14:44:00Z', text: 'Marketing went over its plan by 4 percent.' },
  { id: 'c5', from: 'Mia Park', at: '2026-11-16T14:49:00Z', text: 'The table for Support is in the report now.' },
];

// '2:40 PM', on the same clock as the rows. `Alert` takes its message as a string, so the time is written here
// and not with `TimeStamp`. Some browsers put a narrow space before 'PM'.
const clock = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' });
const timeOf = (at: string) => clock.format(new Date(at)).replace(/ /g, ' ');

export default function RefreshFailureLine() {
  const [comments, setComments] = useState(firstComments);
  // When the rows on screen were read. A failed refresh does not change it.
  const [shownFrom, setShownFrom] = useState('2026-11-16T14:40:00Z');
  // Opens on the line, as if a refresh just failed.
  const [failed, setFailed] = useState(true);
  // Which control asked for the refresh that is running. Only that one shows loading.
  const [working, setWorking] = useState<'refresh' | 'try-again' | null>(null);
  // What a screen reader hears when a refresh ends.
  const [said, setSaid] = useState('');
  const requests = useRef(0);
  const request = useRef<ReturnType<typeof setTimeout>>();
  const refreshButton = useRef<Focusable>(null);
  // A focus move that waits for the next render.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // Stops the request if the example goes away before it ends.
  useEffect(() => () => clearTimeout(request.current), []);

  // 'Refresh' and 'Try Again' ask for the same thing. One refresh runs at a time.
  function refresh(from: 'refresh' | 'try-again') {
    if (working) return;
    requests.current += 1;
    // Stands in for the server: every second request works, so both ends can be reached.
    const works = requests.current % 2 === 0;
    const again = failed;
    setWorking(from);
    setSaid('');
    // Stands in for the request to the server.
    request.current = setTimeout(() => {
      setWorking(null);
      if (!works) {
        // The rows and their time stay as they are. The line shows, or stays.
        setFailed(true);
        // The line says it the first time by itself. A second failure changes nothing on screen, so it is said here.
        if (again) setSaid('Could not refresh again.');
        return;
      }
      const fresh = newerComments.filter((n) => !comments.some((c) => c.id === n.id));
      setComments((rows) => [...rows, ...fresh]);
      setShownFrom(requests.current === 2 ? '2026-11-16T14:52:00Z' : '2026-11-16T14:58:00Z');
      setFailed(false);
      // No toast: the new rows are on screen. A screen reader hears it in a hidden status.
      setSaid(fresh.length > 0 ? `Comments refreshed. ${fresh.length} new comments.` : 'Comments refreshed. No new comments.');
      // The line and 'Try Again' are gone, so focus goes to 'Refresh'. After 'Refresh', focus is there already.
      if (from === 'try-again') focusNext.current = () => refreshButton.current?.focus();
    }, 1200);
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Cluster justify="between">
          <Heading level={1} size="h5">Comments</Heading>
          {/* One name the whole time. While it works it shows a spinner, and while 'Try Again' works it waits. */}
          <Tooltip title="Refresh">
            <IconButton
              ref={refreshButton}
              color="iconOnly"
              state={working === 'try-again' ? 'disabled' : 'enabled'}
              size="small"
              icon={RefreshCw}
              ariaLabel="Refresh comments"
              loading={working === 'refresh'}
              onClick={() => refresh('refresh')}
            />
          </Tooltip>
        </Cluster>
        {/* The line stays until a refresh works: no close button and no timer. It says how old the rows are. */}
        {failed && (
          <Alert
            id="refresh-failure-line"
            type="warning"
            variant="inline"
            autoDismiss={false}
            message={`Could not refresh. Showing comments from ${timeOf(shownFrom)}.`}
            action={
              <Button
                size="small"
                type="secondary"
                state={working === 'refresh' ? 'disabled' : 'enabled'}
                label="Try Again"
                loading={working === 'try-again'}
                onClickButton={() => refresh('try-again')}
              />
            }
          />
        )}
        {/* The rows that were on screen stay. A real app gives the list that holds them role="log". */}
        <Stack gap="small">
          {comments.map((c) => (
            <Message
              key={c.id}
              aria-label={c.from}
              avatar={<UserImage userHandle={c.from} decorative />}
              name={c.from}
              meta={<TimeStamp createdAt={c.at} dateFormat="absolute" data="time" hourCycle="12" timeZone="UTC" />}
            >
              <Paragraph measure="none">{c.text}</Paragraph>
            </Message>
          ))}
        </Stack>
        {/* A polite status, on the page before its text is set. */}
        <VisuallyHidden id="refresh-failure-status" role="status">{said}</VisuallyHidden>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use `refreshable` on the `List` for pull to refresh, and keep the rows when it fails, with the line above them. On Android use `PullToRefreshBox`, and show the line above the list.
