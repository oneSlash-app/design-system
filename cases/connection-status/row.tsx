'use client';
import { useEffect, useRef, useState } from 'react';
import { Figma, FileText, Slack } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import TableContainer from '../../components/tableContainer';
import TableRow from '../../components/tableRow';
import TableCell from '../../components/tableCell';
import BrandIcon from '../../components/brandIcon';
import Icon from '../../components/icon';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Progress from '../../components/progress';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';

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
  const toastIds = useRef<string[]>([]);
  // Each row's Disconnect by source id, so focus can move there when Reconnect or Try Again goes away.
  const disconnectButtons = useRef<Record<string, Focusable>>({});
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
      setSources((list) => list.map((x) => (x.id === s.id ? { ...x, status: 'Connected', syncedMinutesAgo: 0, line: undefined } : x)));
      toastIds.current.push(toast({ type: 'success', message: `${s.name} is connected and syncing again.` }));
      // The Button that had focus is gone, so focus goes to the row's Disconnect.
      focusNext.current = () => disconnectButtons.current[s.id]?.focus();
    }, 1200));
  }

  return (
    <Center width="page">
      {/* A real app mounts one Toaster near its root. */}
      <Toaster />
      <Stack gap="large">
        <Stack gap="small">
          <Heading level={1} size="h5">Integrations</Heading>
          <Paragraph tone="secondary" size="body2" measure="none">Connect the tools your team already uses.</Paragraph>
        </Stack>
        {/* A named table scrolls inside its own region on a phone, never the page. */}
        <TableContainer aria-label="Connected sources" minWidth="640px">
          {sources.map((s) => {
            const busy = working === s.id;
            const minutes = s.syncedMinutesAgo;
            return (
              <TableRow key={s.id}>
                <TableCell width="56px">{renderLogo(s)}</TableCell>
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
