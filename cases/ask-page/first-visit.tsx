'use client';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, ChevronDown, House, MessageCircle } from 'lucide-react';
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
import Paragraph from '../../components/paragraph';
import Composer from '../../components/composer';
import EmptyBox from '../../components/emptyBox';
import Tag from '../../components/tag';
import { Cluster, Stack } from '../../components/layout';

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
