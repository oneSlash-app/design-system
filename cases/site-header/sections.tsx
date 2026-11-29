'use client';
import { useState } from 'react';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import PageShell from '../../components/pageShell';
import Heading from '../../components/heading';
import Link from '../../components/link';
import Paragraph from '../../components/paragraph';
import { Cluster, Stack } from '../../components/layout';

type Mode = 'light' | 'dark' | 'system';

// Four sections, one short word each. Each holds many pages.
const sections = [
  { id: 'start', label: 'Start', page: 'Start here' },
  { id: 'guides', label: 'Guides', page: 'Guides' },
  { id: 'reference', label: 'API', page: 'API reference' },
  { id: 'updates', label: 'News', page: 'News' },
];

const modes: { value: Mode; label: string; icon: string }[] = [
  { value: 'light', label: 'Light', icon: 'Sun' },
  { value: 'dark', label: 'Dark', icon: 'Moon' },
  { value: 'system', label: 'System', icon: 'Monitor' },
];

export default function SiteHeaderSections() {
  const [sectionId, setSectionId] = useState('guides');
  const [mode, setMode] = useState<Mode>('system');
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const section = sections.find((s) => s.id === sectionId) ?? sections[0];
  const current = modes.find((m) => m.value === mode) ?? modes[2];
  // A real app passes the router from its framework, such as Next's useRouter(). Here it sets the open section.
  const router = { push: (url: string) => setSectionId(url.split('/').pop() ?? 'start') };

  return (
    <PageShell>
      <Stack gap="large">
        {/* The brand at the start, then search and the theme menu at the end. The sections sit in their own row, so none is hidden on a phone. */}
        <Cluster justify="between">
          <Link href="#top" size="subtitle1">Acme Docs</Link>
          <Cluster gap="small">
            <Tooltip title="Search">
              <IconButton color="iconOnly" state="enabled" size="medium" iconName="Search" ariaLabel="Search" />
            </Tooltip>
            <Tooltip title="Theme">
              <IconButton
                color="iconOnly"
                state={open ? 'selected' : 'enabled'}
                size="medium"
                iconName={current.icon as 'Sun'}
                ariaLabel={`Theme: ${current.value}`}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={(e: { currentTarget: HTMLElement }) => {
                  setAnchor(e.currentTarget);
                  setOpen((o) => !o);
                }}
              />
            </Tooltip>
          </Cluster>
        </Cluster>
        <TabsContainer fill>
          {sections.map((s) => (
            <Tab key={s.id} label={s.label} href={`/${s.id}`} router={router} isSelected={s.id === section.id} onClickTab={() => setSectionId(s.id)} />
          ))}
        </TabsContainer>
        <Heading level={1} size="h5">{section.page}</Heading>
        <Paragraph tone="secondary" measure="none">The pages in {section.label} are listed in the sidebar.</Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Theme" width={180}>
          {modes.map((m) => (
            <MenuItem
              key={m.value}
              size="small"
              iconName={m.icon}
              label={m.label}
              isSelected={m.value === mode}
              role="menuitemradio"
              onClick={() => { setMode(m.value); setOpen(false); }}
            />
          ))}
        </Menu>
      </Popover>
    </PageShell>
  );
}
