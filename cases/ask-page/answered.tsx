'use client';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, Bot, ListChecks, MessageSquare, Plug } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import AppShell from '../../components/appShell';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import TitleBar from '../../components/titleBar';
import Button from '../../components/button';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import Line from '../../components/line';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import Tag from '../../components/tag';
import Paragraph from '../../components/paragraph';
import SourceCard from '../../components/sourceCard';
import Composer from '../../components/composer';
import { Cluster, Grid, Stack } from '../../components/layout';

// A real app reads these from the session.
const me = 'Dana Lee';
const agentName = 'Acme Agent';
const workspaces = ['Acme Design', 'Acme Engineering', 'Acme Marketing'];
const all = `All ${workspaces.length} Workspaces`;

const question = { from: me, at: new Date('2026-11-16T14:40:00Z'), text: 'Who owns the press kit for the launch?' };
const answeredAt = new Date('2026-11-16T14:41:00Z');
const answer = 'Mia Park owns the press kit. Ben Carter handed it to her in #launch on Nov 12, 2026, and the launch plan lists her as its owner. It is due Nov 19, 2026.';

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

type Row = { id: string; from: string; at: Date; text: string };
type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

// The places. A real app lets each link go to its page.
const sidebar = (
  <Navigation aria-label="Main">
    {[
      ['Home', 'House', '/'],
      ['Ask', 'MessageCircle', '/ask'],
      ['Docs', 'BookOpen', '/docs'],
    ].map(([label, icon, href]) => (
      <MenuItem
        key={href}
        size="small"
        label={label}
        iconName={icon}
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
  const [later, setLater] = useState<Row[]>([]);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const openButton = useRef<Focusable>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const toastIds = useRef<string[]>([]);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();
  const label = scope ?? all;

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

  function send() {
    // A real app sends the next question to the agent here and shows it at once. The answer follows, with its sources.
    setLater((rows) => [...rows, { id: `m${rows.length + 1}`, from: me, at: new Date('2026-11-16T14:45:00Z'), text: text.trim() }]);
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
              actionIcon="ChevronDown"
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
                    <Button ref={openButton} size="small" type="tertiary" state="enabled" label="Open in Docs" decoIcon="FileText" href="/docs/press-kit-owner" />
                  ) : (
                    <Button size="small" type="secondary" state="enabled" label="Save to Docs" decoIcon="BookmarkPlus" loading={saving} onClickButton={saveToDocs} />
                  )}
                </Cluster>
              </Stack>
            }
          >
            <Paragraph measure="none">{answer}</Paragraph>
          </Message>
          {later.map((m) => (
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
        <Stack gap="small">
          {/* Where the agent looks, said above the box it is asked in. */}
          <Paragraph size="body2" tone="secondary" measure="none">
            {scope ? `${agentName} looks in the docs, chats and tasks of ${scope}.` : `${agentName} looks in the docs, chats and tasks of all ${workspaces.length} of your workspaces.`}
          </Paragraph>
          <Composer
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
