'use client';
import { useEffect, useRef, useState } from 'react';
import { Figma, FileText } from 'lucide-react';
import Toaster, { toast, dismissToast } from '../../components/toaster';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import Line from '../../components/line';
import Icon from '../../components/icon';
import Tag from '../../components/tag';
import TimeStamp from '../../components/timeStamp';
import Button from '../../components/button';
import { Center, Cluster, Stack } from '../../components/layout';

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
