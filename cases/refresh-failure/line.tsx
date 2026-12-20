'use client';
import { useEffect, useRef, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Alert from '../../components/alert';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import VisuallyHidden from '../../components/visuallyHidden';
import { Center, Cluster, Stack } from '../../components/layout';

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
