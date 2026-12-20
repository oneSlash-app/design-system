# Ask page

A page where a person asks the agent about their work across one or more workspaces, and reads the answers with their sources.

For: an app, an agent

## Do

- Follow the cases 'Conversation starters', 'Scope picker', 'Reply sources' and 'Message composer'.
- Put the page in `AppShell`, with a `TitleBar` 'Ask' and the scope Button as its `actions`: 'All 3 Workspaces'.
- Show the empty page as `EmptyBox size="large"` with the text 'No questions yet' and a `secondText` that says what to do. Pass up to four starter `Tag`s as its `action`.
- Write each starter as a whole question in plain words. A starter fills the `Composer` and focuses it, and the person sends it.
- Say where the agent looks above the `Composer`: 'Acme Agent looks in the docs, chats and tasks of all 3 of your workspaces.' Change it with the scope.
- Name the `Composer` for who reads it: 'Ask Acme Agent'.
- Show the question as the person's `Message`, and the answer as the agent's, with its sources as cards under it, as the case 'Reply sources' says.
- Render an agent's markdown with `Markdown`, never as raw text with its marks.
- Offer 'Save to Docs' under an answer when the product keeps answers as docs. While it saves it is `loading`. Then a toast says 'Answer saved to Docs.', a link 'Open in Docs' takes its place, and focus goes to the link.
- Keep the conversation when the person leaves the page, and show it again when they come back.
- Show the agent's progress row where the answer will appear while it works, with a Stop Button, as the rule 'An agent shows its progress' says. Once the run has ended, Stop gives way to 'Stopped. Nothing was changed.' and focus goes back to the `Composer`.
- Say so in one plain sentence when the agent found nothing in the scope. Name the scope and show no sources: 'I found nothing about this in the docs, chats and tasks of Acme Design.'
- Say which limit stopped the agent, and who can change it or when to try again, as the rule 'An agent refuses clearly' says.

## Don't

- Do not offer more than four starters.
- Do not put a blank to fill in a starter, such as '[project]'. The person edits the question in the Composer.
- Do not show an answer with no sources when the agent read something, as the rule 'An agent shows its sources' says.
- Do not hide where the agent looks behind the scope menu alone. Say it in words.

## Option: Nothing asked yet

Use when: The person has not asked anything yet.

Uses: `AppShell`, `Button`, `Cluster`, `Composer`, `EmptyBox`, `Line`, `Menu`, `MenuItem`, `Message`, `Navigation`, `Paragraph`, `Popover`, `Stack`, `Tag`, `TimeStamp`, `TitleBar`, `UserImage`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronDown, House, MessageCircle } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Button from 'oneslash-design-system/components/button';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import Line from 'oneslash-design-system/components/line';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Composer from 'oneslash-design-system/components/composer';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import Tag from 'oneslash-design-system/components/tag';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the session.
const me = 'Dana Lee';
const agentName = 'Acme Agent';
const workspaces = ['Acme Design', 'Acme Engineering', 'Acme Marketing'];
const all = `All ${workspaces.length} Workspaces`;

// Four things to ask at most, in plain words. Each one fills the Composer, where the person can change it.
const starters = [
  'What changed in my workspaces this week?',
  'What is still open on the launch?',
  'Who is working on the pricing page?',
  'What did we decide about the press kit?',
];

type Row = { id: string; from: string; at: Date; text: string };

// The places. A real app lets each link go to its page.
const sidebar = (
  <Navigation aria-label="Main">
    {[
      { label: 'Home', icon: House, href: '/' },
      { label: 'Ask', icon: MessageCircle, href: '/ask' },
      { label: 'Docs', icon: BookOpen, href: '/docs' },
    ].map(({ label, icon, href }) => (
      <MenuItem
        key={href}
        size="small"
        label={label}
        icon={icon}
        href={href}
        isSelected={href === '/ask'}
        aria-current={href === '/ask' ? 'page' : undefined}
        onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
      />
    ))}
  </Navigation>
);

export default function AskPageFirstVisit() {
  const [navOpen, setNavOpen] = useState(false);
  // null means every workspace.
  const [scope, setScope] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [thread, setThread] = useState<Row[]>([]);
  const [text, setText] = useState('');
  // Set when a starter fills the field; the effect below focuses it with the caret at the end.
  const [filled, setFilled] = useState(0);
  const field = useRef<HTMLTextAreaElement>(null);
  const label = scope ?? all;

  useEffect(() => {
    if (!filled || !field.current) return;
    const end = field.current.value.length;
    field.current.focus();
    field.current.setSelectionRange(end, end);
  }, [filled]);

  function choose(next: string | null) {
    setScope(next);
    setOpen(false);
  }

  // Fills the field and does not send: the person can change it first.
  function fillWith(starter: string) {
    setText(starter);
    setFilled((n) => n + 1);
  }

  function send() {
    // A real app sends the question to the agent here and shows it at once. The agent's progress row follows,
    // with Stop, then the answer with its sources. The 'answered' example shows both.
    setThread((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date('2026-11-16T14:40:00Z'), text: text.trim() }]);
    setText('');
  }

  return (
    <AppShell title="Ask" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Stack gap="large">
        <TitleBar
          title="Ask"
          actions={
            // The label is the scope. The chevron says it opens a menu.
            <Button
              size="small"
              type="tertiary"
              state={open ? 'selected' : 'enabled'}
              label={label}
              actionIcon={ChevronDown}
              aria-label={`${label}, change where ${agentName} looks`}
              aria-haspopup="menu"
              aria-expanded={open}
              onClickButton={(e: { currentTarget: HTMLElement }) => {
                setAnchor(e.currentTarget);
                setOpen((o) => !o);
              }}
            />
          }
        />
        {thread.length === 0 ? (
          <EmptyBox
            size="large"
            icon={MessageCircle}
            text="No questions yet"
            secondText={`Ask ${agentName} anything about your work. It shows where each answer came from.`}
            action={
              <Cluster gap="small">
                {starters.map((s) => (
                  <Tag key={s} variant="contained" size="small" label={s} toggle={false} onClick={() => fillWith(s)} />
                ))}
              </Cluster>
            }
          />
        ) : (
          // A real app gives the list that holds the rows role="log".
          <Stack gap="small">
            {thread.map((m) => (
              <Message
                key={m.id}
                aria-label={m.from}
                avatar={<UserImage userHandle={m.from} decorative />}
                name={m.from}
                meta={<TimeStamp createdAt={m.at} dateFormat="absolute" data="time" />}
              >
                <Paragraph measure="none">{m.text}</Paragraph>
              </Message>
            ))}
          </Stack>
        )}
        <Stack gap="small">
          {/* Where the agent looks, said above the box it is asked in. */}
          <Paragraph size="body2" tone="secondary" measure="none">
            {scope ? `${agentName} looks in the docs, chats and tasks of ${scope}.` : `${agentName} looks in the docs, chats and tasks of all ${workspaces.length} of your workspaces.`}
          </Paragraph>
          <Composer
            ref={field}
            id="ask-page-first-visit-question"
            aria-label={`Ask ${agentName}`}
            placeholder={`Ask ${agentName}`}
            value={text}
            onChange={setText}
            onSubmit={send}
          />
        </Stack>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label={`Where ${agentName} looks`} width={220}>
          <MenuItem size="small" label={all} isSelected={scope === null} role="menuitemradio" onClick={() => choose(null)} />
          <Line />
          {workspaces.map((w) => (
            <MenuItem key={w} size="small" label={w} isSelected={scope === w} role="menuitemradio" onClick={() => choose(w)} />
          ))}
        </Menu>
      </Popover>
    </AppShell>
  );
}
```

## Option: Answered

Use when: A question has its answer and sources, and the person can ask the next one.

Uses: `AppShell`, `Button`, `Cluster`, `Composer`, `Grid`, `Line`, `Markdown`, `Menu`, `MenuItem`, `Message`, `Navigation`, `Paragraph`, `Popover`, `SourceCard`, `Stack`, `StepList`, `Tag`, `TimeStamp`, `TitleBar`, `Toaster`, `UserImage`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { BookmarkPlus, BookOpen, Bot, ChevronDown, FileText, House, ListChecks, MessageCircle, MessageSquare, Plug } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import AppShell from 'oneslash-design-system/components/appShell';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import TitleBar from 'oneslash-design-system/components/titleBar';
import Button from 'oneslash-design-system/components/button';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import Line from 'oneslash-design-system/components/line';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Tag from 'oneslash-design-system/components/tag';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Markdown from 'oneslash-design-system/components/markdown';
import SourceCard from 'oneslash-design-system/components/sourceCard';
import Composer from 'oneslash-design-system/components/composer';
import StepList from 'oneslash-design-system/components/stepList';
import { Cluster, Grid, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the session.
const me = 'Dana Lee';
const agentName = 'Acme Agent';
const workspaces = ['Acme Design', 'Acme Engineering', 'Acme Marketing'];
const all = `All ${workspaces.length} Workspaces`;

const question = { from: me, at: new Date('2026-11-16T14:40:00Z'), text: 'Who owns the press kit for the launch?' };
const answeredAt = new Date('2026-11-16T14:41:00Z');
// The agent writes markdown. Markdown sets it in ODS parts, so no mark shows as raw text.
const answer = [
  '**Mia Park** owns the press kit. Here is how it came to her:',
  '',
  '1. Ben Carter handed it to her in #launch on Nov 12, 2026.',
  '2. The [launch plan](https://acme.example/docs/launch-plan) lists her as its owner.',
  '3. It is due Nov 19, 2026.',
].join('\n');

type Kind = 'chat' | 'docs' | 'tasks';
const kinds = {
  chat: { label: 'Chat', icon: MessageSquare },
  docs: { label: 'Docs', icon: BookOpen },
  tasks: { label: 'Tasks', icon: ListChecks },
};

// Each card links to the thing it read.
const sources: { kind: Kind; title: string; where: string; href: string }[] = [
  { kind: 'chat', title: 'Press kit hand-off', where: 'Acme Marketing · #launch · Nov 12', href: '/chat/launch/m-2210' },
  { kind: 'docs', title: 'Launch plan', where: 'Acme Marketing', href: '/docs/launch-plan' },
  { kind: 'tasks', title: 'Write the press kit', where: 'Acme Design · Due Nov 19', href: '/tasks/press-kit' },
];

// 'From Chat · Docs · Tasks': each kind once, in the order it first appears.
const kindsTag = `From ${sources.map((s) => kinds[s.kind].label).filter((l, i, list) => list.indexOf(l) === i).join(' · ')}`;

// The next question and the agent's run on it. 'nothing' is the end of a run that found nothing in the scope.
type Phase = 'running' | 'stopping' | 'stopped' | 'nothing';
type Turn = { id: string; text: string; scope: string | null; phase: Phase; seconds: number };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// The places. A real app lets each link go to its page.
const sidebar = (
  <Navigation aria-label="Main">
    {[
      { label: 'Home', icon: House, href: '/' },
      { label: 'Ask', icon: MessageCircle, href: '/ask' },
      { label: 'Docs', icon: BookOpen, href: '/docs' },
    ].map(({ label, icon, href }) => (
      <MenuItem
        key={href}
        size="small"
        label={label}
        icon={icon}
        href={href}
        isSelected={href === '/ask'}
        aria-current={href === '/ask' ? 'page' : undefined}
        onClick={(event: { preventDefault: () => void }) => event.preventDefault()}
      />
    ))}
  </Navigation>
);

export default function AskPageAnswered() {
  const [navOpen, setNavOpen] = useState(false);
  // null means every workspace.
  const [scope, setScope] = useState<string | null>(null);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const openButton = useRef<Focusable>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const run = useRef<ReturnType<typeof setTimeout>>();
  const tick = useRef<ReturnType<typeof setInterval>>();
  const field = useRef<HTMLTextAreaElement>(null);
  const toastIds = useRef<string[]>([]);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  const label = scope ?? all;

  // On unmount it stops the request and closes every toast it opened.
  useEffect(() => () => {
    clearTimeout(timer.current);
    clearTimeout(run.current);
    clearInterval(tick.current);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  function choose(next: string | null) {
    setScope(next);
    setOpen(false);
  }

  // The answer goes to Docs, away from this page, so a toast says where it went.
  // 'Save to Docs' gives way to a link to the new doc, and focus goes to it.
  function saveToDocs() {
    if (saving || saved) return;
    setSaving(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => {
      setSaving(false);
      setSaved(true);
      toastIds.current.push(toast({ type: 'success', message: 'Answer saved to Docs.' }));
      focusNext.current = () => openButton.current?.focus({ preventScroll: true });
    }, 1200);
  }

  const running = turns.some((t) => t.phase === 'running' || t.phase === 'stopping');

  // Changes the last turn, the one the agent is working on.
  function setLast(change: Partial<Turn>) {
    setTurns((list) => list.map((t, i) => (i === list.length - 1 ? { ...t, ...change } : t)));
  }

  function endRun() {
    clearTimeout(run.current);
    clearInterval(tick.current);
  }

  // The question shows at once, and the agent's progress row takes the place of its answer while it works.
  // This run finds nothing in the scope, so its answer says so in one plain sentence and shows no sources.
  function send() {
    if (running) return;
    setTurns((list) => [...list, { id: `t${list.length + 1}`, text: text.trim(), scope, phase: 'running', seconds: 0 }]);
    setText('');
    tick.current = setInterval(() => setTurns((list) => list.map((t, i) => (i === list.length - 1 ? { ...t, seconds: t.seconds + 1 } : t))), 1000);
    // Stands in for the agent's run.
    run.current = setTimeout(() => {
      endRun();
      setLast({ phase: 'nothing' });
    }, 3000);
  }

  // Stop asks the server to end the run. The row says it stopped only once the run has ended,
  // then focus goes back to the question box, since Stop is gone.
  function stop() {
    clearTimeout(run.current);
    setLast({ phase: 'stopping' });
    run.current = setTimeout(() => {
      endRun();
      setLast({ phase: 'stopped' });
      focusNext.current = () => field.current?.focus({ preventScroll: true });
    }, 1200);
  }

  return (
    <AppShell title="Ask" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Stack gap="large">
        <TitleBar
          title="Ask"
          actions={
            // The label is the scope. The chevron says it opens a menu.
            <Button
              size="small"
              type="tertiary"
              state={open ? 'selected' : 'enabled'}
              label={label}
              actionIcon={ChevronDown}
              aria-label={`${label}, change where ${agentName} looks`}
              aria-haspopup="menu"
              aria-expanded={open}
              onClickButton={(e: { currentTarget: HTMLElement }) => {
                setAnchor(e.currentTarget);
                setOpen((o) => !o);
              }}
            />
          }
        />
        {/* A real app keeps the conversation when the person leaves, and gives the list that holds the rows role="log". */}
        <Stack gap="small">
          <Message
            aria-label={question.from}
            avatar={<UserImage userHandle={question.from} decorative />}
            name={question.from}
            meta={<TimeStamp createdAt={question.at} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">{question.text}</Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={
              <>
                <Tag variant="contained" size="small" label="Agent" />
                <TimeStamp createdAt={answeredAt} dateFormat="absolute" data="time" />
                <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
              </>
            }
            // The sources sit directly under the answer they support.
            footer={
              <Stack gap="medium">
                <Cluster>
                  <Tag variant="contained" size="small" color="success" icon={Plug} label={kindsTag} />
                </Cluster>
                <Grid columns={2} gap="medium">
                  {sources.map((s) => (
                    <SourceCard key={s.href} icon={kinds[s.kind].icon} title={s.title} meta={`${kinds[s.kind].label} · ${s.where}`} href={s.href} />
                  ))}
                </Grid>
                <Cluster>
                  {saved ? (
                    <Button ref={openButton} size="small" type="tertiary" state="enabled" label="Open in Docs" decoIcon={FileText} href="/docs/press-kit-owner" />
                  ) : (
                    <Button size="small" type="secondary" state="enabled" label="Save to Docs" decoIcon={BookmarkPlus} loading={saving} onClickButton={saveToDocs} />
                  )}
                </Cluster>
              </Stack>
            }
          >
            <Markdown id="ask-page-answered-answer" text={answer} headingLevel={3} />
          </Message>
          {turns.map((t) => {
            const place = t.scope ?? `all ${workspaces.length} of your workspaces`;
            const working = t.phase === 'running' || t.phase === 'stopping';
            return (
              <Stack key={t.id} gap="small">
                <Message
                  aria-label={me}
                  avatar={<UserImage userHandle={me} decorative />}
                  name={me}
                  meta={<TimeStamp createdAt={new Date('2026-11-16T14:45:00Z')} dateFormat="absolute" data="time" />}
                >
                  <Paragraph measure="none">{t.text}</Paragraph>
                </Message>
                <Message
                  aria-label={`${agentName}, agent`}
                  avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
                  name={agentName}
                  meta={
                    <>
                      <Tag variant="contained" size="small" label="Agent" />
                      <TimeStamp createdAt={new Date('2026-11-16T14:45:00Z')} dateFormat="absolute" data="time" />
                      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
                    </>
                  }
                  // The only Stop, on the row for the whole run. It shows loading while the run is stopping.
                  footer={working ? (
                    <Cluster>
                      <Button size="small" type="secondary" state="enabled" label="Stop" loading={t.phase === 'stopping'} onClickButton={stop} />
                    </Cluster>
                  ) : undefined}
                >
                  {working ? (
                    // A real app wraps this part in a polite live region, since StepList has none.
                    <Stack gap="medium">
                      <Paragraph size="caption" tone="secondary" measure="none">{`Working for ${t.seconds} ${t.seconds === 1 ? 'second' : 'seconds'}`}</Paragraph>
                      <StepList
                        aria-label={`${agentName}'s steps`}
                        steps={[
                          { label: 'Read your question', status: 'done' },
                          { label: `Looking in the docs, chats and tasks of ${place}`, status: 'running' },
                        ]}
                      />
                    </Stack>
                  ) : t.phase === 'stopped' ? (
                    <Paragraph measure="none">Stopped. Nothing was changed.</Paragraph>
                  ) : (
                    // It read nothing it could use, so the answer has no sources section.
                    <Paragraph measure="none">{`I found nothing about this in the docs, chats and tasks of ${place}. Try other words, or change where I look.`}</Paragraph>
                  )}
                </Message>
              </Stack>
            );
          })}
        </Stack>
        <Stack gap="small">
          {/* Where the agent looks, said above the box it is asked in. */}
          <Paragraph size="body2" tone="secondary" measure="none">
            {scope ? `${agentName} looks in the docs, chats and tasks of ${scope}.` : `${agentName} looks in the docs, chats and tasks of all ${workspaces.length} of your workspaces.`}
          </Paragraph>
          <Composer
            ref={field}
            id="ask-page-answered-question"
            aria-label={`Ask ${agentName}`}
            placeholder={`Ask ${agentName}`}
            value={text}
            onChange={setText}
            onSubmit={send}
          />
        </Stack>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label={`Where ${agentName} looks`} width={220}>
          <MenuItem size="small" label={all} isSelected={scope === null} role="menuitemradio" onClick={() => choose(null)} />
          <Line />
          {workspaces.map((w) => (
            <MenuItem key={w} size="small" label={w} isSelected={scope === w} role="menuitemradio" onClick={() => choose(w)} />
          ))}
        </Menu>
      </Popover>
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
    </AppShell>
  );
}
```

## Native

On Apple use a `NavigationStack` with the scope as a toolbar `Menu`, the starters as buttons in a `ContentUnavailableView`, and a text field in a bottom bar. On Android use a `Scaffold` with a dropdown menu in the top bar and suggestion chips over the text field.
