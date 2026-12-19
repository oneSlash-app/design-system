# Generated summary

A long thread or record has a summary that an agent wrote, and a person opens it to catch up.

For: an app, an agent

## Do

- Use `TabsContainer` with a `Tab` 'Comments' and a `Tab` 'Summary', and a `TabPanel` for each. Give each `Tab` an `id` and `controls`, as the case 'Tabbed panels' says. 'Comments' comes first.
- Show the summary as a `Message` from the agent, with the marks the rule 'An agent says what it is' asks for: `UserImage` with an `icon`, the name 'Acme Agent', an 'Agent' `Tag` and the model name.
- Say the summary's age and what it misses in one line above it: 'Summarized 2 hours ago. 3 comments are newer.'
- Put a small 'Update' Button beside that line while comments are newer. Show no Button when nothing is newer.
- Make 'Update' `loading` while the summary is made. It keeps its label and stays focusable.
- Show a `Skeleton` in place of the text while it works, and change the line to 'Updating the summary.' Give the line `role="status"`, so a screen reader hears each change.
- Show the new summary when it is ready. The line then reads 'Summarized just now.' and 'Update' is gone, so move focus to the panel's heading, which has `tabIndex={-1}`.
- Keep the old summary and its age when an update fails, and say so in a warning `Alert` above it, as the case 'Refresh that failed' says: 'Could not update. Showing the summary from 2 hours ago.'
- Pass 'Try Again' as that Alert's `action`. It is `loading` while it runs and keeps its label. 'Update' stays where it is and keeps focus, and only one of the two runs at a time.
- Keep the `Alert` and the old summary when a try fails again, and say 'Could not update again.' in the hidden `role="status"` part.
- Move focus to the panel's heading when 'Try Again' worked, because the `Alert` and 'Update' are gone. Say 'Summary updated.' in a hidden `role="status"` part.
- Show 'The summary could not be made.' in an error `Alert` with 'Try Again' only for a first summary, when there is no old one to show. The case 'Load failure' says the same.
- Follow the rule 'An agent shows its sources'. Put a `SourceCard` under each claim that names a decision. Its title is who wrote the comment, and its `meta` says when: 'Nov 16, 2026, 10:12 AM'.
- Keep the cards under their claims, not in the footer. The Tag under the summary names the kind, so `meta` holds only the time. A claim that names no decision gets no card.
- Make each card a link, with `href` set to the comment's address.
- Open the comment from its card as the case 'Arrival at a linked item' says. Select 'Comments', scroll to the comment, mark it for 2 seconds and move focus to its first control.
- Name the kind of source in a `Tag` under the summary, 'From Comments', as the case 'Reply sources' does.
- Wait for a press before you make or update a summary on a plan that pays per use.

## Don't

- Do not make a summary without being asked on a plan that pays per use.
- Do not show an old summary with no age.
- Do not show a summary with no mark that an agent wrote it.
- Do not name a decision without a link to the comment it came from.
- Do not replace the old summary with the error when an update fails, and do not show that failure as an error. The old summary is still good to read.
- Do not show a disabled 'Update' or an 'Up to date' Button as a status.
- Do not change the label of 'Update' while it works, such as to 'Updating...'.

## Example: Summary in a tab

Uses: `Alert`, `Button`, `Center`, `Cluster`, `Heading`, `IconButton`, `List`, `Message`, `Paragraph`, `Skeleton`, `SourceCard`, `Stack`, `Tab`, `TabPanel`, `TabsContainer`, `Tag`, `TimeStamp`, `Toaster`, `Tooltip`, `UserImage`, `VisuallyHidden`, `dismissToast`, `toast`, `useReducedMotion`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot, Link as LinkIcon, MessageSquare, Plug } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import TabsContainer from 'oneslash-design-system/components/tabsContainer';
import Tab from 'oneslash-design-system/components/tab';
import TabPanel from 'oneslash-design-system/components/tabPanel';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Skeleton from 'oneslash-design-system/components/skeleton';
import SourceCard from 'oneslash-design-system/components/sourceCard';
import VisuallyHidden from 'oneslash-design-system/components/visuallyHidden';
import useReducedMotion from 'oneslash-design-system/components/useReducedMotion';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

type Comment = { id: string; from: string; at: string; text: string };
// A claim that names a decision, and the comment it came from.
type Decision = { text: string; comment: string };
type Summary = { at: string; age: string; shownFrom: string; newer: number; overview: string; decisions: Decision[] };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// A real app reads these from the server. The last three are newer than the first summary.
const comments: Comment[] = [
  { id: 'c1', from: 'Dana Lee', at: '2026-11-16T09:05:00Z', text: 'I am closing the budget review this week. Please post your numbers here.' },
  { id: 'c2', from: 'Omar Reyes', at: '2026-11-16T09:20:00Z', text: 'Design spent 96 percent of its plan. One invoice is still open.' },
  { id: 'c3', from: 'Mia Park', at: '2026-11-16T09:48:00Z', text: 'Support is at 91 percent. Can the money we did not spend move to next year?' },
  { id: 'c4', from: 'Dana Lee', at: '2026-11-16T10:12:00Z', text: 'No. Each plan starts from zero in January. Ask for it in the new plan.' },
  { id: 'c5', from: 'Omar Reyes', at: '2026-11-16T11:05:00Z', text: 'Do we report the percent of the plan, or the amount left?' },
  { id: 'c6', from: 'Dana Lee', at: '2026-11-16T11:30:00Z', text: 'Both. The percent goes in the report and the amount in the table.' },
  { id: 'c7', from: 'Ben Carter', at: '2026-11-16T13:10:00Z', text: 'Marketing went over its plan by 4 percent. The launch event cost $3,100.00 more than the quote.' },
  { id: 'c8', from: 'Dana Lee', at: '2026-11-16T13:45:00Z', text: 'That needs a note in the report. Ben, please add it today.' },
  { id: 'c9', from: 'Ben Carter', at: '2026-11-16T14:20:00Z', text: 'I will add the note this afternoon.' },
];

// The summary the agent wrote at 12:40 PM. It is 2:40 PM now, and three comments have come in since.
const firstSummary: Summary = {
  at: '2026-11-16T12:40:00Z',
  age: 'Summarized 2 hours ago. 3 comments are newer.',
  shownFrom: '2 hours ago',
  newer: 3,
  overview: 'The team is closing the budget review. Design and Support have posted their numbers, and both are under plan.',
  decisions: [
    { text: 'Money that was not spent does not move to next year. Each plan starts from zero in January.', comment: 'c4' },
    { text: 'The report shows the percent of the plan, and the table shows the amount left.', comment: 'c6' },
  ],
};

// What the agent writes when it is asked again: it has read the three newer comments.
const nextSummary: Summary = {
  at: '2026-11-16T14:40:00Z',
  age: 'Summarized just now.',
  shownFrom: 'just now',
  newer: 0,
  overview: 'The team is closing the budget review. Design and Support are under plan, and Marketing went over its plan by 4 percent.',
  decisions: [...firstSummary.decisions, { text: 'Ben Carter adds a note about the launch event to the report today.', comment: 'c9' }],
};

// 'Nov 16, 2026, 10:12 AM', on the same clock as the comments. Some browsers put a narrow space before 'AM'.
const format = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
const when = (at: string) => format.format(new Date(at)).replace(/ /g, ' ');

export default function RecordSummaryTab() {
  const [tab, setTab] = useState<'comments' | 'summary'>('comments');
  const [summary, setSummary] = useState(firstSummary);
  // Which Button asked for the summary that is being made. Only that one shows loading, and one runs at a time.
  const [working, setWorking] = useState<'update' | 'try-again' | null>(null);
  const [failed, setFailed] = useState(false);
  // What a screen reader hears when an update ends.
  const [said, setSaid] = useState('');
  // The comment a source card pointed at. It is marked for 2 seconds, never for good.
  const [marked, setMarked] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const failedOnce = useRef(false);
  const request = useRef<ReturnType<typeof setTimeout>>();
  const markTimer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  // The clipboard answers later; by then the example may be gone.
  const mounted = useRef(true);
  const heading = useRef<HTMLHeadingElement>(null);
  // Each comment's row and its first control, by comment id.
  const rows = useRef<Record<string, HTMLElement | null>>({});
  const linkButtons = useRef<Record<string, Focusable>>({});
  // A focus move that waits for the next render, when its target is on the page.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // On unmount it stops the timers and closes every toast it opened.
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(request.current);
      clearTimeout(markTimer.current);
      toastIds.current.forEach((id) => dismissToast(id));
      toastIds.current = [];
    };
  }, []);

  // 'Update' and 'Try Again' both ask the agent for a new summary. Nothing asks without a press.
  function update(from: 'update' | 'try-again') {
    if (working) return;
    setWorking(from);
    setSaid('');
    // Stands in for the request to the server.
    request.current = setTimeout(() => {
      setWorking(null);
      // Stands in for a failure, once: the first request fails. The old summary is back under a warning line.
      // 'Update' stays where it is and keeps focus, and the line says what happened.
      if (!failedOnce.current) {
        failedOnce.current = true;
        setFailed(true);
        return;
      }
      setFailed(false);
      setSummary(nextSummary);
      // The line above the summary says its new age. A screen reader also hears it here.
      setSaid('Summary updated.');
      // 'Update', the line and 'Try Again' are gone, so focus goes to the panel's heading.
      focusNext.current = () => heading.current?.focus();
    }, 1200);
  }

  // Each card is a link to the comment's address. A real app does this on arrival at that address; the example
  // does it on the press and stays on the page. It follows the case 'Arrival at a linked item'.
  function openComment(id: string) {
    setTab('comments');
    setMarked(id);
    clearTimeout(markTimer.current);
    markTimer.current = setTimeout(() => setMarked(null), 2000);
    // The panel is hidden until the next render, so the scroll and the focus wait for it.
    focusNext.current = () => {
      // Under reduced motion the row is simply there: the scroll does not animate.
      rows.current[id]?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
      // `Message` is not a tab stop, so focus goes to the first control inside it.
      linkButtons.current[id]?.focus({ preventScroll: true });
    };
  }

  // The result shows in a toast. A clipboard that is missing or refuses says to copy by hand, in an error toast that stays.
  function copyLink(c: Comment) {
    const link = `https://example.com/records/budget-review?comment=${c.id}`;
    const refused = () => {
      if (!mounted.current) return;
      toastIds.current.push(toast({ type: 'error', message: `Copying is blocked here. Select the link and copy it: ${link}` }));
    };
    if (!navigator.clipboard) return refused();
    navigator.clipboard.writeText(link).then(() => {
      if (!mounted.current) return;
      toastIds.current.push(toast({ type: 'success', message: 'Link copied.' }));
    }, refused);
  }

  const author = (id: string) => comments.find((c) => c.id === id) as Comment;

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Heading level={1} size="h5" id="record-summary-title">Budget review</Heading>
        {/* The tablist is named by the record's heading, and each Tab controls its panel. */}
        <TabsContainer aria-labelledby="record-summary-title">
          <Tab id="record-summary-tab-comments" controls="record-summary-panel-comments" size="small" label="Comments" isSelected={tab === 'comments'} onClickTab={() => setTab('comments')} />
          <Tab id="record-summary-tab-summary" controls="record-summary-panel-summary" size="small" label="Summary" isSelected={tab === 'summary'} onClickTab={() => setTab('summary')} />
        </TabsContainer>
        <TabPanel id="record-summary-panel-comments" labelledBy="record-summary-tab-comments" selected={tab === 'comments'}>
          {/* A real app gives the list that holds the rows role="log". */}
          <Stack gap="small">
            {comments.map((c) => (
              <Message
                key={c.id}
                ref={(el) => { rows.current[c.id] = el; }}
                id={`record-summary-${c.id}`}
                aria-label={c.from}
                tone={marked === c.id ? 'highlight' : 'default'}
                avatar={<UserImage userHandle={c.from} decorative />}
                name={c.from}
                meta={<TimeStamp createdAt={c.at} dateFormat="absolute" data="time" hourCycle="12" timeZone="UTC" />}
                actions={
                  <Tooltip title="Copy link">
                    <IconButton
                      ref={(el) => { linkButtons.current[c.id] = el; }}
                      color="iconOnly"
                      state="enabled"
                      size="small"
                      icon={LinkIcon}
                      ariaLabel={`Copy link to the comment from ${c.from}`}
                      onClick={() => copyLink(c)}
                    />
                  </Tooltip>
                }
              >
                <Paragraph measure="none">{c.text}</Paragraph>
              </Message>
            ))}
          </Stack>
        </TabPanel>
        <TabPanel id="record-summary-panel-summary" labelledBy="record-summary-tab-summary" selected={tab === 'summary'}>
          <Stack gap="large">
            <Heading ref={heading} level={2} size="h6" tabIndex={-1}>Summary</Heading>
            {/* A failed update keeps the old summary, so it is a warning that says how old the summary is. It stays until an update works. */}
            {failed && (
              <Alert
                id="record-summary-alert"
                type="warning"
                variant="inline"
                autoDismiss={false}
                message={`Could not update. Showing the summary from ${summary.shownFrom}.`}
                action={
                  <Button
                    size="small"
                    type="secondary"
                    state={working === 'update' ? 'disabled' : 'enabled'}
                    label="Try Again"
                    loading={working === 'try-again'}
                    onClickButton={() => update('try-again')}
                  />
                }
              />
            )}
            <Cluster justify="between">
              {/* The age and what the summary misses. It is a polite status, so a screen reader hears each change. */}
              <Paragraph id="record-summary-age" role="status" size="body2" tone="secondary" measure="none">
                {working ? 'Updating the summary.' : summary.age}
              </Paragraph>
              {/* 'Update' shows only while comments are newer. It stays through a failure, and waits while 'Try Again' works. */}
              {summary.newer > 0 && (
                <Button
                  size="small"
                  type="secondary"
                  state={working === 'try-again' ? 'disabled' : 'enabled'}
                  label="Update"
                  loading={working === 'update'}
                  onClickButton={() => update('update')}
                />
              )}
            </Cluster>
            {/* The agent's marks, as the rule 'An agent says what it is' says. */}
            <Message
              aria-label={`${agentName}, agent`}
              avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
              name={agentName}
              meta={
                <>
                  <Tag variant="contained" size="small" label="Agent" />
                  <TimeStamp createdAt={summary.at} dateFormat="absolute" data="time" hourCycle="12" timeZone="UTC" />
                  <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
                </>
              }
              footer={
                working ? undefined : (
                  <Cluster>
                    <Tag variant="contained" size="small" color="success" icon={Plug} label="From Comments" />
                  </Cluster>
                )
              }
            >
              {working ? (
                // The line above says what is happening, so the Skeleton needs no label of its own.
                <Skeleton variant="text" lines={5} />
              ) : (
                <Stack gap="large">
                  <Paragraph measure="none">{summary.overview}</Paragraph>
                  <Stack gap="medium">
                    <Heading level={3} size="subtitle1">Decisions</Heading>
                    {/* Each claim that names a decision has the comment it came from directly under it. */}
                    <List
                      size="body1"
                      items={summary.decisions.map((d) => (
                        <Stack key={d.comment} gap="small">
                          <Paragraph measure="none">{d.text}</Paragraph>
                          <SourceCard
                            icon={MessageSquare}
                            // Two short lines, so neither is cut on a phone. The icon and the Tag under the summary say the kind.
                            title={author(d.comment).from}
                            meta={when(author(d.comment).at)}
                            action="Open"
                            href={`#record-summary-${d.comment}`}
                            onLinkClick={(e) => {
                              e.preventDefault();
                              openComment(d.comment);
                            }}
                          />
                        </Stack>
                      ))}
                    />
                  </Stack>
                </Stack>
              )}
            </Message>
            {/* A polite status, on the page before its text is set. */}
            <VisuallyHidden id="record-summary-status" role="status">{said}</VisuallyHidden>
          </Stack>
        </TabPanel>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a segmented `Picker` for 'Comments' and 'Summary', and `redacted(reason: .placeholder)` on the text while it works. On Android use a `TabRow`, and a placeholder in the shape of the text while it works.
