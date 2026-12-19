'use client';
import { useEffect, useRef, useState } from 'react';
import { Link as LinkIcon } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Alert from '../../components/alert';
import Button from '../../components/button';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import useReducedMotion from '../../components/useReducedMotion';
import { Center, Cluster, Stack } from '../../components/layout';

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
