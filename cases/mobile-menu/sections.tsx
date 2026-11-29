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

type Page = { id: string; label: string };
type Section = { id: string; label: string; pages: Page[] };

// Four sections, one short word each. A real site reads these from its navigation.
const sections: Section[] = [
  { id: 'start', label: 'Start', pages: [{ id: 'install', label: 'Install' }, { id: 'first-steps', label: 'First steps' }] },
  { id: 'guides', label: 'Guides', pages: [{ id: 'sharing', label: 'Share a folder' }, { id: 'roles', label: 'Roles and access' }, { id: 'billing', label: 'Billing' }] },
  { id: 'reference', label: 'API', pages: [{ id: 'api', label: 'Endpoints' }, { id: 'limits', label: 'Limits' }] },
  { id: 'updates', label: 'News', pages: [{ id: 'changelog', label: 'Changelog' }] },
];

const drawerId = 'mobile-menu-sections-drawer';

export default function MobileMenuSections() {
  const [open, setOpen] = useState(false);
  const [pageId, setPageId] = useState('sharing');
  const currentSection = sections.find((s) => s.pages.some((p) => p.id === pageId)) ?? sections[0];
  // The tabs show the section of the current page each time the menu opens.
  const [sectionId, setSectionId] = useState(currentSection.id);
  const shown = sections.find((s) => s.id === sectionId) ?? sections[0];
  const page = currentSection.pages.find((p) => p.id === pageId) ?? currentSection.pages[0];

  function openMenu() {
    setSectionId(currentSection.id);
    setOpen(true);
  }

  return (
    <PageShell>
      <Stack gap="large">
        <Cluster gap="small">
          {/* A real site shows this IconButton only below md, where the links are not in the bar. */}
          <IconButton
            color="iconOnly"
            state="enabled"
            size="medium"
            iconName="Menu"
            ariaLabel="Menu"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={drawerId}
            onClick={openMenu}
          />
          <Paragraph size="body1" measure="none">Acme Docs</Paragraph>
        </Cluster>
        <Heading level={1} size="h5">{page.label}</Heading>
        <Paragraph tone="secondary" measure="none">This page is in {currentSection.label}. Open Menu to move to another section.</Paragraph>
      </Stack>
      {/* Section tabs at the top, the section's pages under them, the current page marked. A choice closes the Drawer. */}
      <Drawer id={drawerId} isOpen={open} onClose={() => setOpen(false)} aria-label="Menu" side="start" size="small" closeFrom="md">
        <Stack gap="large">
          <TabsContainer fill>
            {sections.map((s) => (
              <Tab key={s.id} label={s.label} size="small" isSelected={s.id === shown.id} onClickTab={() => setSectionId(s.id)} />
            ))}
          </TabsContainer>
          <Navigation aria-label={`${shown.label} pages`}>
            {shown.pages.map((p) => (
              <MenuItem
                key={p.id}
                size="small"
                label={p.label}
                href={`/${shown.id}/${p.id}`}
                isSelected={p.id === pageId}
                aria-current={p.id === pageId ? 'page' : undefined}
                onClick={(event: { preventDefault: () => void }) => {
                  // A real app lets the link go to its page. The example keeps the choice in state.
                  event.preventDefault();
                  setPageId(p.id);
                  setOpen(false);
                }}
              />
            ))}
          </Navigation>
        </Stack>
      </Drawer>
    </PageShell>
  );
}
