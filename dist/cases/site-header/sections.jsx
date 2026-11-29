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
// Four sections, one short word each. Each holds many pages.
var sections = [
    { id: 'start', label: 'Start', page: 'Start here' },
    { id: 'guides', label: 'Guides', page: 'Guides' },
    { id: 'reference', label: 'API', page: 'API reference' },
    { id: 'updates', label: 'News', page: 'News' },
];
var modes = [
    { value: 'light', label: 'Light', icon: 'Sun' },
    { value: 'dark', label: 'Dark', icon: 'Moon' },
    { value: 'system', label: 'System', icon: 'Monitor' },
];
export default function SiteHeaderSections() {
    var _a, _b;
    var _c = useState('guides'), sectionId = _c[0], setSectionId = _c[1];
    var _d = useState('system'), mode = _d[0], setMode = _d[1];
    var _e = useState(null), anchor = _e[0], setAnchor = _e[1];
    var _f = useState(false), open = _f[0], setOpen = _f[1];
    var section = (_a = sections.find(function (s) { return s.id === sectionId; })) !== null && _a !== void 0 ? _a : sections[0];
    var current = (_b = modes.find(function (m) { return m.value === mode; })) !== null && _b !== void 0 ? _b : modes[2];
    // A real app passes the router from its framework, such as Next's useRouter(). Here it sets the open section.
    var router = { push: function (url) { var _a; return setSectionId((_a = url.split('/').pop()) !== null && _a !== void 0 ? _a : 'start'); } };
    return (<PageShell>
      <Stack gap="large">
        {/* The brand at the start, then search and the theme menu at the end. The sections sit in their own row, so none is hidden on a phone. */}
        <Cluster justify="between">
          <Link href="#top" size="subtitle1">Acme Docs</Link>
          <Cluster gap="small">
            <Tooltip title="Search">
              <IconButton color="iconOnly" state="enabled" size="medium" iconName="Search" ariaLabel="Search"/>
            </Tooltip>
            <Tooltip title="Theme">
              <IconButton color="iconOnly" state={open ? 'selected' : 'enabled'} size="medium" iconName={current.icon} ariaLabel={"Theme: ".concat(current.value)} aria-haspopup="menu" aria-expanded={open} onClick={function (e) {
            setAnchor(e.currentTarget);
            setOpen(function (o) { return !o; });
        }}/>
            </Tooltip>
          </Cluster>
        </Cluster>
        <TabsContainer fill>
          {sections.map(function (s) { return (<Tab key={s.id} label={s.label} href={"/".concat(s.id)} router={router} isSelected={s.id === section.id} onClickTab={function () { return setSectionId(s.id); }}/>); })}
        </TabsContainer>
        <Heading level={1} size="h5">{section.page}</Heading>
        <Paragraph tone="secondary" measure="none">The pages in {section.label} are listed in the sidebar.</Paragraph>
      </Stack>
      <Popover open={open} anchorEl={anchor} onClose={function () { return setOpen(false); }} returnFocus>
        <Menu navigable aria-label="Theme" width={180}>
          {modes.map(function (m) { return (<MenuItem key={m.value} size="small" iconName={m.icon} label={m.label} isSelected={m.value === mode} role="menuitemradio" onClick={function () { setMode(m.value); setOpen(false); }}/>); })}
        </Menu>
      </Popover>
    </PageShell>);
}
