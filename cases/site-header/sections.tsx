'use client';
import { useState } from 'react';
import { Monitor, Moon, Search, Sun, type LucideIcon } from 'lucide-react';
import SiteHeader from '../../components/siteHeader';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import IconButton from '../../components/iconButton';
import Tooltip from '../../components/tooltip';
import Popover from '../../components/popover';
import Menu from '../../components/menu';
import MenuItem from '../../components/menuItem';
import PageShell from '../../components/pageShell';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';

type Mode = 'light' | 'dark' | 'system';

// Four sections, one short word each. Each holds many pages.
const sections = [
  { id: 'start', label: 'Start', page: 'Start here' },
  { id: 'guides', label: 'Guides', page: 'Guides' },
  { id: 'reference', label: 'API', page: 'API reference' },
  { id: 'updates', label: 'News', page: 'News' },
];

const modes: { value: Mode; label: string; icon: LucideIcon }[] = [
  { value: 'light', label: 'Light', icon: Sun },
  { value: 'dark', label: 'Dark', icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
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
    <>
      {/* The brand, then search and the theme menu as `phoneAction`, so they stay in the bar at every width. The section Tabs are `nav`, a second row of the bar. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme Docs' }}
        links={[]}
        phoneAction={
          <>
            <Tooltip title="Search">
              <IconButton color="iconOnly" state="enabled" size="medium" icon={Search} ariaLabel="Search" />
            </Tooltip>
            <Tooltip title={`Theme: ${current.label}`}>
              <IconButton
                color="iconOnly"
                state={open ? 'selected' : 'enabled'}
                size="medium"
                icon={current.icon}
                ariaLabel={`Theme: ${current.label}`}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={(e: { currentTarget: HTMLElement }) => {
                  setAnchor(e.currentTarget);
                  setOpen((o) => !o);
                }}
              />
            </Tooltip>
          </>
        }
        nav={
          <TabsContainer fill>
            {sections.map((s) => (
              <Tab key={s.id} label={s.label} href={`/${s.id}`} router={router} isSelected={s.id === section.id} onClickTab={() => setSectionId(s.id)} />
            ))}
          </TabsContainer>
        }
        mainId="site-header-sections-main"
      />
      <PageShell id="site-header-sections-main" tabIndex={-1}>
        <Stack gap="large">
          <Heading level={1} size="h5">{section.page}</Heading>
          <Paragraph tone="secondary" measure="none">The pages in {section.label} are listed beside this page on a wide screen, and in the menu on a phone.</Paragraph>
        </Stack>
      </PageShell>
      <Popover open={open} anchorEl={anchor} onClose={() => setOpen(false)} returnFocus>
        <Menu navigable aria-label="Theme" width={180}>
          {modes.map((m) => (
            <MenuItem
              key={m.value}
              size="small"
              icon={m.icon}
              label={m.label}
              isSelected={m.value === mode}
              role="menuitemradio"
              onClick={() => { setMode(m.value); setOpen(false); }}
            />
          ))}
        </Menu>
      </Popover>
    </>
  );
}
