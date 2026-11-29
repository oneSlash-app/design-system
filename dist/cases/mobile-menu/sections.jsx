'use client';
import { useState } from 'react';
import Drawer from '../../components/drawer';
import IconButton from '../../components/iconButton';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import PageShell from '../../components/pageShell';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Cluster, Stack } from '../../components/layout';
// Four sections, one short word each. A real site reads these from its navigation.
var sections = [
    { id: 'start', label: 'Start', pages: [{ id: 'install', label: 'Install' }, { id: 'first-steps', label: 'First steps' }] },
    { id: 'guides', label: 'Guides', pages: [{ id: 'sharing', label: 'Share a folder' }, { id: 'roles', label: 'Roles and access' }, { id: 'billing', label: 'Billing' }] },
    { id: 'reference', label: 'API', pages: [{ id: 'api', label: 'Endpoints' }, { id: 'limits', label: 'Limits' }] },
    { id: 'updates', label: 'News', pages: [{ id: 'changelog', label: 'Changelog' }] },
];
var drawerId = 'mobile-menu-sections-drawer';
export default function MobileMenuSections() {
    var _a, _b, _c;
    var _d = useState(false), open = _d[0], setOpen = _d[1];
    var _e = useState('sharing'), pageId = _e[0], setPageId = _e[1];
    var currentSection = (_a = sections.find(function (s) { return s.pages.some(function (p) { return p.id === pageId; }); })) !== null && _a !== void 0 ? _a : sections[0];
    // The tabs show the section of the current page each time the menu opens.
    var _f = useState(currentSection.id), sectionId = _f[0], setSectionId = _f[1];
    var shown = (_b = sections.find(function (s) { return s.id === sectionId; })) !== null && _b !== void 0 ? _b : sections[0];
    var page = (_c = currentSection.pages.find(function (p) { return p.id === pageId; })) !== null && _c !== void 0 ? _c : currentSection.pages[0];
    function openMenu() {
        setSectionId(currentSection.id);
        setOpen(true);
    }
    return (<PageShell>
      <Stack gap="large">
        <Cluster gap="small">
          {/* A real site shows this IconButton only below md, where the links are not in the bar. */}
          <IconButton color="iconOnly" state="enabled" size="medium" iconName="Menu" ariaLabel="Menu" aria-haspopup="dialog" aria-expanded={open} aria-controls={drawerId} onClick={openMenu}/>
          <Paragraph size="body1" measure="none">Acme Docs</Paragraph>
        </Cluster>
        <Heading level={1} size="h5">{page.label}</Heading>
        <Paragraph tone="secondary" measure="none">This page is in {currentSection.label}. Open Menu to move to another section.</Paragraph>
      </Stack>
      {/* Section tabs at the top, the section's pages under them, the current page marked. A choice closes the Drawer. */}
      <Drawer id={drawerId} isOpen={open} onClose={function () { return setOpen(false); }} aria-label="Menu" side="start" size="small" closeFrom="md">
        <Stack gap="large">
          <TabsContainer fill>
            {sections.map(function (s) { return (<Tab key={s.id} label={s.label} size="small" isSelected={s.id === shown.id} onClickTab={function () { return setSectionId(s.id); }}/>); })}
          </TabsContainer>
          <Navigation aria-label={"".concat(shown.label, " pages")}>
            {shown.pages.map(function (p) { return (<MenuItem key={p.id} size="small" label={p.label} href={"/".concat(shown.id, "/").concat(p.id)} isSelected={p.id === pageId} aria-current={p.id === pageId ? 'page' : undefined} onClick={function (event) {
                // A real app lets the link go to its page. The example keeps the choice in state.
                event.preventDefault();
                setPageId(p.id);
                setOpen(false);
            }}/>); })}
          </Navigation>
        </Stack>
      </Drawer>
    </PageShell>);
}
