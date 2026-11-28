# Reply feedback

The agent has replied, and the person can say whether the reply helped.

**Not built yet:** Scindo on the web shows thumbs down only, with no thumbs up and no Copy, and the button goes away once pressed. Its thanks reads 'Noted, we'll improve.' Its reasons are Buttons, Skip is a cross, and Regenerate sits in the hover toolbar. Scindo's Apple app has no feedback buttons and no Regenerate.

## Do

- Put a row of small `IconButton`s with Tooltips in the agent reply's `footer`: thumbs up, thumbs down, Copy, then Regenerate.
- Name them for the reply: 'Mark reply as helpful', 'Mark reply as not helpful', 'Copy reply' and 'Regenerate reply'.
- Add what tells the replies apart to the names when several replies are on screen, such as the question each one answers.
- Mark the pressed thumb with `state="selected"` and `aria-pressed`. Pressing it again clears it, and pressing the other thumb moves the mark.
- Show 'Thanks. This helps the agent improve.' after the buttons for 2 seconds. It is the only confirmation, since the result shows in place.
- Confirm in place, unlike the case 'Feedback form', which sends from a Modal and confirms with a toast.
- Announce the thanks politely: the app wraps it in a polite live region.
- Swap Copy's icon to `Check` for 2 seconds once the reply is copied.
- Show Regenerate on the latest reply only. It turns the row into the agent's progress row with 'Stop', as the case 'Agent at work' shows.
- Leave the old reply's time off the progress row while the new reply is written.
- Move focus to 'Stop' when Regenerate turns the row into a progress row.
- Keep the reply and its buttons when Regenerate fails. Show an inline error `Alert` above the buttons, as the rule 'A form error shows next to the problem' says.
- Keep the reply as it was when the person presses 'Stop', and say 'Stopped. Nothing was changed.' under it.
- Move focus back to Regenerate when the new reply is ready or the run has stopped.
- Show 'What was wrong?' after thumbs down, with four reason `Tag`s with `toggle={false}` and a tertiary small 'Skip' Button.
- Group the reasons under the question and name the group 'What was wrong?', so a screen reader hears them together.
- Close the reasons when the person picks one or presses 'Skip', show the thanks, and move focus back to thumbs down.
- Give the list that holds the rows `role="log"`.

## Don't

- Do not show a toast for feedback. The thanks shows where the person pressed.
- Do not ask for a reason after thumbs up.
- Do not make the person pick a reason. 'Skip' closes the row.
- Do not show feedback buttons on a person's message.
- Do not show Regenerate on an older reply.

## Option: Thumbs

Use when: The team wants a signal and will not read reasons.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Stack`, `StepList`, `Tag`, `TimeStamp`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import StepList, { type StepListStep } from 'oneslash-design-system/components/stepList';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'What changed in the new plans?' };
const firstRepliedAt = new Date('2025-01-15T11:41:00Z');

// Each Regenerate writes the next version of the reply.
const replies = [
  'Pro goes from $12 to $15 a month. There is a new Team plan at $25 per seat, and the Free plan stays the same.',
  'Two things changed. Pro now costs $15 a month instead of $12, and the new Team plan costs $25 per seat.',
];

// Each step in plain words: what the agent is doing now, and what it did once the step is done.
const plan = [
  { doing: 'Reading the thread', done: 'Read the thread' },
  { doing: 'Writing a new reply', done: 'Wrote a new reply' },
];

type Thumb = 'up' | 'down' | null;
type Phase = 'reply' | 'running' | 'stopping';

function stepsUpTo(current: number): StepListStep[] {
  return plan.slice(0, current + 1).map((s, i) => (i < current ? { label: s.done, status: 'done' } : { label: s.doing, status: 'running' }));
}

function secondsLine(seconds: number) {
  return `Working for ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
}

// The agent's marks, as the rule 'An agent says what it is' says. While a new reply is written there is
// no time to show: the old reply's time would be wrong for it.
function agentMeta(at?: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      {at && <TimeStamp createdAt={at} dateFormat="absolute" data="time" />}
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

export default function ReplyFeedbackThumbs() {
  const [thumb, setThumb] = useState<Thumb>(null);
  const [thanks, setThanks] = useState(false);
  const [copied, setCopied] = useState(false);
  const [version, setVersion] = useState(0);
  // Each version of the reply has its own time: a regenerated reply shows when it was written.
  const [repliedAt, setRepliedAt] = useState(firstRepliedAt);
  const [phase, setPhase] = useState<Phase>('reply');
  const [current, setCurrent] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [stopped, setStopped] = useState(false);
  const thanksTimer = useRef<ReturnType<typeof setTimeout>>();
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();
  const tick = useRef<ReturnType<typeof setInterval>>();
  const step = useRef<ReturnType<typeof setTimeout>>();
  const cancel = useRef<ReturnType<typeof setTimeout>>();
  const regenerateButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const stopButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // The clipboard answers later; by then the example may be gone.
  const mounted = useRef(true);

  // On unmount it stops every timer and the run.
  useEffect(() => () => {
    mounted.current = false;
    clearTimeout(thanksTimer.current);
    clearTimeout(copyTimer.current);
    clearInterval(tick.current);
    clearTimeout(step.current);
    clearTimeout(cancel.current);
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const reply = replies[version];

  // Pressing a thumb marks it, pressing it again clears it, and the other thumb moves the mark.
  // A real app sends the mark to the server; the thanks is the only confirmation.
  function mark(next: 'up' | 'down') {
    const value = thumb === next ? null : next;
    setThumb(value);
    clearTimeout(thanksTimer.current);
    setThanks(value !== null);
    if (value !== null) thanksTimer.current = setTimeout(() => setThanks(false), 2000);
  }

  function copy() {
    navigator.clipboard?.writeText(reply).then(() => {
      if (!mounted.current) return;
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    }, () => {});
  }

  function endRun() {
    clearInterval(tick.current);
    clearTimeout(step.current);
    setPhase('reply');
    // 'Stop' is gone and the buttons are back, so focus returns to Regenerate.
    focusNext.current = () => regenerateButton.current?.focus();
  }

  // Stands in for the agent's run: one step every 1.5 seconds.
  function advance(at: number) {
    step.current = setTimeout(() => {
      if (at === plan.length - 1) {
        setVersion((v) => (v + 1) % replies.length);
        setRepliedAt(new Date());
        setThumb(null);
        endRun();
        return;
      }
      setCurrent(at + 1);
      advance(at + 1);
    }, 1500);
  }

  // The reply's row turns into the agent's progress row, as the case 'Agent at work' shows.
  function regenerate() {
    clearTimeout(thanksTimer.current);
    setThanks(false);
    setStopped(false);
    setCurrent(0);
    setSeconds(0);
    setPhase('running');
    tick.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    advance(0);
    // Regenerate had focus and is gone; 'Stop' takes its place.
    focusNext.current = () => stopButton.current?.focus();
  }

  // Stop asks the server to end the run. The reply stays as it was.
  function stop() {
    if (phase !== 'running') return;
    clearTimeout(step.current);
    setPhase('stopping');
    // Stands in for the request to the server.
    cancel.current = setTimeout(() => {
      setStopped(true);
      endRun();
    }, 1200);
  }

  const working = phase !== 'reply';

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Pricing</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={request.from}
            avatar={<UserImage userHandle={request.from} decorative />}
            name={request.from}
            meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={agentMeta(working ? undefined : repliedAt)}
            footer={
              working ? (
                // The only Stop, on the row for the whole run. It shows loading while the run is stopping.
                <Cluster>
                  <Button ref={stopButton} size="small" type="secondary" state="enabled" label="Stop" loading={phase === 'stopping'} onClickButton={stop} />
                </Cluster>
              ) : (
                // One reply is on screen, so 'reply' is enough in the names. With several, each name says which reply.
                <Cluster gap="small">
                  <Tooltip title="Mark as helpful">
                    <IconButton color="iconOnly" state={thumb === 'up' ? 'selected' : 'enabled'} size="small" iconName="ThumbsUp" ariaLabel="Mark reply as helpful" aria-pressed={thumb === 'up'} onClick={() => mark('up')} />
                  </Tooltip>
                  <Tooltip title="Mark as not helpful">
                    <IconButton color="iconOnly" state={thumb === 'down' ? 'selected' : 'enabled'} size="small" iconName="ThumbsDown" ariaLabel="Mark reply as not helpful" aria-pressed={thumb === 'down'} onClick={() => mark('down')} />
                  </Tooltip>
                  <Tooltip title={copied ? 'Copied' : 'Copy'}>
                    <IconButton color="iconOnly" state="enabled" size="small" iconName={copied ? 'Check' : 'Copy'} ariaLabel={copied ? 'Copied' : 'Copy reply'} onClick={copy} />
                  </Tooltip>
                  {/* Only on the latest reply. */}
                  <Tooltip title="Regenerate">
                    <IconButton ref={regenerateButton} color="iconOnly" state="enabled" size="small" iconName="RefreshCw" ariaLabel="Regenerate reply" onClick={regenerate} />
                  </Tooltip>
                  {/* A real app wraps the thanks in a polite live region. */}
                  {thanks && <Paragraph size="caption" tone="secondary" measure="none">Thanks. This helps the agent improve.</Paragraph>}
                </Cluster>
              )
            }
          >
            {working ? (
              // A real app wraps this part in a polite live region, since StepList has none.
              <Stack gap="medium">
                <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>
                <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(current)} />
              </Stack>
            ) : (
              <Stack gap="small">
                <Paragraph measure="none">{reply}</Paragraph>
                {stopped && <Paragraph size="caption" tone="secondary" measure="none">Stopped. Nothing was changed.</Paragraph>}
              </Stack>
            )}
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: With reason

Use when: Someone reads the reasons and acts on them.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `IconButton`, `Message`, `Paragraph`, `Stack`, `StepList`, `Tag`, `TimeStamp`, `Tooltip`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Bot } from 'lucide-react';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import StepList, { type StepListStep } from 'oneslash-design-system/components/stepList';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

const request = { from: 'Dana Lee', at: new Date('2025-01-15T11:40:00Z'), text: 'What changed in the new plans?' };
const firstRepliedAt = new Date('2025-01-15T11:41:00Z');

// Each Regenerate writes the next version of the reply.
const replies = [
  'Pro goes from $12 to $15 a month. There is a new Team plan at $25 per seat, and the Free plan stays the same.',
  'Two things changed. Pro now costs $15 a month instead of $12, and the new Team plan costs $25 per seat.',
];

// Each step in plain words: what the agent is doing now, and what it did once the step is done.
const plan = [
  { doing: 'Reading the thread', done: 'Read the thread' },
  { doing: 'Writing a new reply', done: 'Wrote a new reply' },
];

type Thumb = 'up' | 'down' | null;

// A real app sends the reason with the mark, for the team to read.
const reasons = ['Inaccurate', 'Off topic', 'Too long', 'Other'];
type Phase = 'reply' | 'running' | 'stopping';

function stepsUpTo(current: number): StepListStep[] {
  return plan.slice(0, current + 1).map((s, i) => (i < current ? { label: s.done, status: 'done' } : { label: s.doing, status: 'running' }));
}

function secondsLine(seconds: number) {
  return `Working for ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`;
}

// The agent's marks, as the rule 'An agent says what it is' says. While a new reply is written there is
// no time to show: the old reply's time would be wrong for it.
function agentMeta(at?: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      {at && <TimeStamp createdAt={at} dateFormat="absolute" data="time" />}
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

export default function ReplyFeedbackWithReason() {
  // Opens just after the person pressed thumbs down, so the picture in the docs shows the reasons.
  const [thumb, setThumb] = useState<Thumb>('down');
  const [thanks, setThanks] = useState(false);
  // The reason row, open after thumbs down until a reason or Skip is picked.
  const [asking, setAsking] = useState(true);
  const [copied, setCopied] = useState(false);
  const [version, setVersion] = useState(0);
  // Each version of the reply has its own time: a regenerated reply shows when it was written.
  const [repliedAt, setRepliedAt] = useState(firstRepliedAt);
  const [phase, setPhase] = useState<Phase>('reply');
  const [current, setCurrent] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [stopped, setStopped] = useState(false);
  const thanksTimer = useRef<ReturnType<typeof setTimeout>>();
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();
  const tick = useRef<ReturnType<typeof setInterval>>();
  const step = useRef<ReturnType<typeof setTimeout>>();
  const cancel = useRef<ReturnType<typeof setTimeout>>();
  const regenerateButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const stopButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  const thumbsDownButton = useRef<HTMLButtonElement | HTMLAnchorElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  // The clipboard answers later; by then the example may be gone.
  const mounted = useRef(true);

  // On unmount it stops every timer and the run.
  useEffect(() => () => {
    mounted.current = false;
    clearTimeout(thanksTimer.current);
    clearTimeout(copyTimer.current);
    clearInterval(tick.current);
    clearTimeout(step.current);
    clearTimeout(cancel.current);
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  const reply = replies[version];

  function showThanks() {
    clearTimeout(thanksTimer.current);
    setThanks(true);
    thanksTimer.current = setTimeout(() => setThanks(false), 2000);
  }

  // Pressing a thumb marks it, pressing it again clears it, and the other thumb moves the mark.
  // Thumbs down asks what was wrong; the thanks waits for the answer.
  // A real app sends the mark to the server; the thanks is the only confirmation.
  function mark(next: 'up' | 'down') {
    const value = thumb === next ? null : next;
    setThumb(value);
    setAsking(value === 'down');
    clearTimeout(thanksTimer.current);
    setThanks(false);
    if (value === 'up') showThanks();
  }

  // A reason or Skip closes the row. Focus was on a reason or Skip, so it goes back to thumbs down.
  function finish() {
    setAsking(false);
    showThanks();
    thumbsDownButton.current?.focus();
  }

  function copy() {
    navigator.clipboard?.writeText(reply).then(() => {
      if (!mounted.current) return;
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    }, () => {});
  }

  function endRun() {
    clearInterval(tick.current);
    clearTimeout(step.current);
    setPhase('reply');
    // 'Stop' is gone and the buttons are back, so focus returns to Regenerate.
    focusNext.current = () => regenerateButton.current?.focus();
  }

  // Stands in for the agent's run: one step every 1.5 seconds.
  function advance(at: number) {
    step.current = setTimeout(() => {
      if (at === plan.length - 1) {
        setVersion((v) => (v + 1) % replies.length);
        setRepliedAt(new Date());
        setThumb(null);
        endRun();
        return;
      }
      setCurrent(at + 1);
      advance(at + 1);
    }, 1500);
  }

  // The reply's row turns into the agent's progress row, as the case 'Agent at work' shows.
  function regenerate() {
    clearTimeout(thanksTimer.current);
    setThanks(false);
    setAsking(false);
    setStopped(false);
    setCurrent(0);
    setSeconds(0);
    setPhase('running');
    tick.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    advance(0);
    // Regenerate had focus and is gone; 'Stop' takes its place.
    focusNext.current = () => stopButton.current?.focus();
  }

  // Stop asks the server to end the run. The reply stays as it was.
  function stop() {
    if (phase !== 'running') return;
    clearTimeout(step.current);
    setPhase('stopping');
    // Stands in for the request to the server.
    cancel.current = setTimeout(() => {
      setStopped(true);
      endRun();
    }, 1200);
  }

  const working = phase !== 'reply';

  return (
    <Center width="page">
      <Stack gap="large">
        <Heading level={1} size="h5">Pricing</Heading>
        {/* A real app gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={request.from}
            avatar={<UserImage userHandle={request.from} decorative />}
            name={request.from}
            meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{request.text}</Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={agentMeta(working ? undefined : repliedAt)}
            footer={
              working ? (
                // The only Stop, on the row for the whole run. It shows loading while the run is stopping.
                <Cluster>
                  <Button ref={stopButton} size="small" type="secondary" state="enabled" label="Stop" loading={phase === 'stopping'} onClickButton={stop} />
                </Cluster>
              ) : (
                // One reply is on screen, so 'reply' is enough in the names. With several, each name says which reply.
                <Stack gap="small">
                  <Cluster gap="small">
                    <Tooltip title="Mark as helpful">
                      <IconButton color="iconOnly" state={thumb === 'up' ? 'selected' : 'enabled'} size="small" iconName="ThumbsUp" ariaLabel="Mark reply as helpful" aria-pressed={thumb === 'up'} onClick={() => mark('up')} />
                    </Tooltip>
                    <Tooltip title="Mark as not helpful">
                      <IconButton ref={thumbsDownButton} color="iconOnly" state={thumb === 'down' ? 'selected' : 'enabled'} size="small" iconName="ThumbsDown" ariaLabel="Mark reply as not helpful" aria-pressed={thumb === 'down'} onClick={() => mark('down')} />
                    </Tooltip>
                    <Tooltip title={copied ? 'Copied' : 'Copy'}>
                      <IconButton color="iconOnly" state="enabled" size="small" iconName={copied ? 'Check' : 'Copy'} ariaLabel={copied ? 'Copied' : 'Copy reply'} onClick={copy} />
                    </Tooltip>
                    {/* Only on the latest reply. */}
                    <Tooltip title="Regenerate">
                      <IconButton ref={regenerateButton} color="iconOnly" state="enabled" size="small" iconName="RefreshCw" ariaLabel="Regenerate reply" onClick={regenerate} />
                    </Tooltip>
                    {/* A real app wraps the thanks in a polite live region. */}
                    {thanks && <Paragraph size="caption" tone="secondary" measure="none">Thanks. This helps the agent improve.</Paragraph>}
                  </Cluster>
                  {asking && (
                    <Cluster gap="small">
                      <Paragraph size="caption" tone="secondary" measure="none">What was wrong?</Paragraph>
                      {/* Each reason is an answer, not a filter, so it is not a toggle. A Cluster cannot be named:
                          a real app groups the reasons under the question, named 'What was wrong?'. */}
                      {reasons.map((r) => (
                        <Tag key={r} variant="contained" size="small" toggle={false} label={r} onClick={finish} />
                      ))}
                      <Button size="small" type="tertiary" state="enabled" label="Skip" onClickButton={finish} />
                    </Cluster>
                  )}
                </Stack>
              )
            }
          >
            {working ? (
              // A real app wraps this part in a polite live region, since StepList has none.
              <Stack gap="medium">
                <Paragraph size="caption" tone="secondary" measure="none">{secondsLine(seconds)}</Paragraph>
                <StepList aria-label="Acme Agent's steps" steps={stepsUpTo(current)} />
              </Stack>
            ) : (
              <Stack gap="small">
                <Paragraph measure="none">{reply}</Paragraph>
                {stopped && <Paragraph size="caption" tone="secondary" measure="none">Stopped. Nothing was changed.</Paragraph>}
              </Stack>
            )}
          </Message>
        </Stack>
      </Stack>
    </Center>
  );
}
```

Seen in: Scindo.
