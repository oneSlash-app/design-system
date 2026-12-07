# Status of a connected source

A person connected other tools to the product, and wants to know if each one still works, is busy, or needs them.

For: an app

## Do

- Build on the case 'Integrations': the same rows, logos and names, with the status under the name.
- Show the status as the case 'Status in a row' says: a `Tag` with `variant="dot"` and a word. Use 'Connected', 'Syncing', 'Needs reconnect' or 'Not responding'.
- Keep the grey dot for 'Connected' and 'Syncing'. Color the dot only when a person must act: `warning` for 'Needs reconnect', `error` for 'Not responding'.
- Put a `TimeStamp` beside the status that says when the source last synced: 'Synced 2 minutes ago'.
- Say in the line what is wrong and what fixes it: 'Access ran out on Nov 14, 2026. Reconnect to keep files in sync.'
- Give a source that needs reconnecting a primary 'Reconnect' on its row, named for it: 'Reconnect Figma'. It is `loading` while it runs and keeps its label.
- Give a source that is not responding a secondary 'Try Again', named for it: 'Try again to reach Notion'.
- Show a first import as 'Syncing' with a `Progress` that counts: '12 of 40 files'.
- Show a rate limit as 'Syncing', with a line that says when it goes on: 'GitHub asked Acme to slow down. Syncing again at 2:45 PM.'
- List only the sources that need a person on a dashboard card, with the same words. Say how many there are in the title.
- Say so in one line when every source works: 'All 5 sources are working.'
- Move focus to the row's 'Disconnect' after 'Reconnect' or 'Try Again' works. On the card, the fixed source leaves the list, so focus goes to the next source's Button, or to the card's title when none is left.
- Say in a toast when a source on the dashboard card works again, since it leaves the list there. Name the source in the toast. On a row, the new status is enough.
- Give the list `TableContainer stackOnPhone`. On a phone each row stacks, with its Button last, so nothing scrolls sideways.
- Follow the case 'Copy that is behind its source' for one document that was made from a source.

## Don't

- Do not blink or pulse the dot. Motion does not say what is wrong.
- Do not show a dot with no word, even on a small card.
- Do not show a rate limit as an error. Nothing is broken and the person cannot fix it.
- Do not hide the time of the last sync. It tells the person how old the data is.
- Do not list every source on a dashboard card. Show only the ones that need a person.

## Option: Status on each account

Use when: On the integrations page, where each connected account has its own row.

Uses: `BrandIcon`, `Button`, `Center`, `Cluster`, `Heading`, `Icon`, `Paragraph`, `Progress`, `Stack`, `TableCell`, `TableContainer`, `TableRow`, `Tag`, `TimeStamp`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Figma, FileText, Slack } from 'lucide-react';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TableContainer from 'oneslash-design-system/components/tableContainer';
import TableRow from 'oneslash-design-system/components/tableRow';
import TableCell from 'oneslash-design-system/components/tableCell';
import BrandIcon from 'oneslash-design-system/components/brandIcon';
import Icon from 'oneslash-design-system/components/icon';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Progress from 'oneslash-design-system/components/progress';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;
type Status = 'Connected' | 'Syncing' | 'Needs reconnect' | 'Not responding';

type Source = {
  id: string;
  name: string;
  status: Status;
  /** Minutes since the last sync. Unset before the first import ends. */
  syncedMinutesAgo?: number;
  /** What is wrong or what is going on, and what fixes it. */
  line?: string;
  /** A first import: how many files have arrived, of how many. */
  imported?: { done: number; total: number };
  brand?: 'google' | 'github';
};

// A real app reads these from the server.
const firstSources: Source[] = [
  { id: 'slack', name: 'Slack', status: 'Connected', syncedMinutesAgo: 2 },
  { id: 'github', name: 'GitHub', status: 'Syncing', syncedMinutesAgo: 12, line: 'GitHub asked Acme to slow down. Syncing again at 2:45 PM.', brand: 'github' },
  { id: 'drive', name: 'Google Drive', status: 'Syncing', line: 'First import. Files show up as they arrive.', imported: { done: 12, total: 40 }, brand: 'google' },
  { id: 'figma', name: 'Figma', status: 'Needs reconnect', syncedMinutesAgo: 2 * 24 * 60, line: 'Access ran out on Nov 14, 2026. Reconnect to keep files in sync.' },
  { id: 'notion', name: 'Notion', status: 'Not responding', syncedMinutesAgo: 35, line: 'Notion has not answered since 2:10 PM. Acme tries again every 10 minutes.' },
];

// The case 'Status in a row': a grey dot for a usual state, a color only when a person must act.
const dotColor: Record<Status, 'default' | 'warning' | 'error'> = {
  Connected: 'default',
  Syncing: 'default',
  'Needs reconnect': 'warning',
  'Not responding': 'error',
};

function renderLogo(s: Source) {
  if (s.brand) return <BrandIcon name={s.brand} size={24} />;
  return <Icon icon={s.id === 'slack' ? Slack : s.id === 'figma' ? Figma : FileText} size="medium" color="secondary" />;
}

export default function ConnectionStatusRow() {
  const [sources, setSources] = useState(firstSources);
  const [working, setWorking] = useState<string | null>(null);
  // The minutes above count back from when the page opened.
  const [openedAt] = useState(() => Date.now());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  // Each row's Disconnect by source id, so focus can move there when Reconnect or Try Again goes away.
  const disconnectButtons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops every request.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // 'Reconnect' stands in for the provider's sign-in; 'Try Again' asks the source at once. Both work here.
  function fix(s: Source) {
    if (working) return;
    setWorking(s.id);
    timers.current.push(setTimeout(() => {
      setWorking(null);
      setSources((list) => list.map((x) => (x.id === s.id ? { ...x, status: 'Connected', syncedMinutesAgo: 0, line: undefined } : x)));
      // The row's new status says it works again, so no toast. The Button that had focus is gone,
      // so focus goes to the row's Disconnect.
      focusNext.current = () => disconnectButtons.current[s.id]?.focus();
    }, 1200));
  }

  return (
    <Center width="page">
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Integrations</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Connect the tools your team already uses.</Paragraph>
        </Stack>
        {/* A named table scrolls inside its own region on a phone, never the page. */}
        <TableContainer aria-label="Connected sources" minWidth="640px" stackOnPhone>
          {sources.map((s) => {
            const busy = working === s.id;
            const minutes = s.syncedMinutesAgo;
            return (
              <TableRow key={s.id}>
                <TableCell width="56px" lead>{renderLogo(s)}</TableCell>
                <TableCell>
                  <Stack gap="small">
                    <Heading level={2} size="subtitle1">{s.name}</Heading>
                    <Cluster gap="small">
                      <Tag variant="dot" size="small" color={dotColor[s.status]} label={s.status} />
                      {minutes !== undefined && (
                        <Cluster gap="small">
                          <Paragraph size="caption" tone="secondary" measure="none">Synced</Paragraph>
                          <TimeStamp createdAt={openedAt - minutes * 60 * 1000} dateFormat="relative" data={minutes < 24 * 60 ? 'time' : 'date'} />
                        </Cluster>
                      )}
                    </Cluster>
                    {s.line && <Paragraph tone="secondary" size="body2" measure="none">{s.line}</Paragraph>}
                    {s.imported && (
                      <Progress label="Importing files" kind="share" size="small" value={s.imported.done} max={s.imported.total} valueText={`${s.imported.done} of ${s.imported.total} files`} />
                    )}
                  </Stack>
                </TableCell>
                {/* A fixed last column keeps every row's Buttons in one place. */}
                <TableCell width="220px">
                  <Cluster gap="small" justify="end">
                    {s.status === 'Needs reconnect' && (
                      <Button size="small" type="primary" state={working && !busy ? 'disabled' : 'enabled'} label="Reconnect" aria-label={`Reconnect ${s.name}`} loading={busy} onClickButton={() => fix(s)} />
                    )}
                    {s.status === 'Not responding' && (
                      <Button size="small" type="secondary" state={working && !busy ? 'disabled' : 'enabled'} label="Try Again" aria-label={`Try again to reach ${s.name}`} loading={busy} onClickButton={() => fix(s)} />
                    )}
                    {/* The case 'Integrations' confirms Disconnect in a small Modal. */}
                    <Button
                      ref={(el: Focusable) => { disconnectButtons.current[s.id] = el; }}
                      size="small"
                      type="tertiary"
                      state={working ? 'disabled' : 'enabled'}
                      label="Disconnect"
                      aria-label={`Disconnect ${s.name}`}
                      onClickButton={() => console.info(`Ask to disconnect ${s.name}`)}
                    />
                  </Cluster>
                </TableCell>
              </TableRow>
            );
          })}
        </TableContainer>
      </Stack>
    </Center>
  );
}
```

## Option: Sources that need a person

Use when: On a dashboard, when a broken source explains why some data is missing.

Uses: `Button`, `Center`, `Cluster`, `Heading`, `Icon`, `Line`, `Link`, `Paragraph`, `Stack`, `Tag`, `TimeStamp`, `Toaster`, `dismissToast`, `toast`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { Figma, FileText } from 'lucide-react';
import Toaster, { toast, dismissToast } from 'oneslash-design-system/components/toaster';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import Line from 'oneslash-design-system/components/line';
import Icon from 'oneslash-design-system/components/icon';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Button from 'oneslash-design-system/components/button';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

type Focusable = HTMLButtonElement | HTMLAnchorElement | null;

type Source = {
  id: string;
  name: string;
  status: 'Needs reconnect' | 'Not responding';
  syncedMinutesAgo: number;
  line: string;
};

// A real app reads these from the server: only the sources that need a person. The other 3 work.
const total = 5;
const firstSources: Source[] = [
  { id: 'figma', name: 'Figma', status: 'Needs reconnect', syncedMinutesAgo: 2 * 24 * 60, line: 'Access ran out. Design comments since Nov 14, 2026 are missing.' },
  { id: 'notion', name: 'Notion', status: 'Not responding', syncedMinutesAgo: 35, line: 'Notion has not answered since 2:10 PM. Docs may be out of date.' },
];

export default function ConnectionStatusCard() {
  const [sources, setSources] = useState(firstSources);
  const [working, setWorking] = useState<string | null>(null);
  // The minutes above count back from when the page opened.
  const [openedAt] = useState(() => Date.now());
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const toastIds = useRef<string[]>([]);
  const title = useRef<HTMLHeadingElement>(null);
  // Each source's Button by id, so focus can move to the next one when a fixed source leaves the card.
  const buttons = useRef<Record<string, Focusable>>({});
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  // On unmount it stops every request and closes every toast it opened.
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    toastIds.current.forEach((id) => dismissToast(id));
    toastIds.current = [];
  }, []);

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // 'Reconnect' stands in for the provider's sign-in; 'Try Again' asks the source at once. Both work here.
  function fix(s: Source) {
    if (working) return;
    setWorking(s.id);
    timers.current.push(setTimeout(() => {
      setWorking(null);
      const at = sources.findIndex((x) => x.id === s.id);
      const rest = sources.filter((x) => x.id !== s.id);
      setSources(rest);
      toastIds.current.push(toast({ type: 'success', message: `${s.name} is connected and syncing again.` }));
      // The fixed source leaves the card: focus goes to the next source, the one before on the last row, or the title.
      const neighbor = rest[at] ?? rest[at - 1];
      focusNext.current = () => (neighbor ? buttons.current[neighbor.id] : title.current)?.focus();
    }, 1200));
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="medium">
        <Line />
        <Heading ref={title} tabIndex={-1} level={2} size="h6">
          {sources.length === 0 ? 'Sources' : `${sources.length} ${sources.length === 1 ? 'source needs' : 'sources need'} you`}
        </Heading>
        {sources.length === 0 ? (
          <Paragraph tone="secondary" size="body2" measure="none">{`All ${total} sources are working.`}</Paragraph>
        ) : (
          <Stack gap="large">
            {sources.map((s) => {
              const busy = working === s.id;
              const reconnect = s.status === 'Needs reconnect';
              return (
                <Cluster key={s.id} justify="between" align="start">
                  <Stack gap="small">
                    <Cluster gap="small">
                      <Icon icon={s.id === 'figma' ? Figma : FileText} size="small" color="secondary" />
                      <Heading level={3} size="subtitle2">{s.name}</Heading>
                    </Cluster>
                    <Cluster gap="small">
                      <Tag variant="dot" size="small" color={reconnect ? 'warning' : 'error'} label={s.status} />
                      <Cluster gap="small">
                        <Paragraph size="caption" tone="secondary" measure="none">Synced</Paragraph>
                        <TimeStamp createdAt={openedAt - s.syncedMinutesAgo * 60 * 1000} dateFormat="relative" data={s.syncedMinutesAgo < 24 * 60 ? 'time' : 'date'} />
                      </Cluster>
                    </Cluster>
                    <Paragraph tone="secondary" size="body2" measure="none">{s.line}</Paragraph>
                  </Stack>
                  <Button
                    ref={(el: Focusable) => { buttons.current[s.id] = el; }}
                    size="small"
                    type={reconnect ? 'primary' : 'secondary'}
                    state={working && !busy ? 'disabled' : 'enabled'}
                    label={reconnect ? 'Reconnect' : 'Try Again'}
                    aria-label={reconnect ? `Reconnect ${s.name}` : `Try again to reach ${s.name}`}
                    loading={busy}
                    onClickButton={() => fix(s)}
                  />
                </Cluster>
              );
            })}
          </Stack>
        )}
        {/* A real app links to its integrations page. Link has no click handler to keep the example here, so it uses '#'. */}
        <Cluster>
          <Link href="#" size="body2">See All Sources</Link>
        </Cluster>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple show the status as a `Label` with a small circle and the word under the account's name, with 'Reconnect' as a Button in the row. On Android use a leading dot and the word in a `Text`, and a `LinearProgressIndicator` with the count for a first import.
