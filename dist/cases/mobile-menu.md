# Menu on a phone

A site's links and actions do not fit in the bar on a phone, and the person still needs to reach every one.

For: a marketing site, an app

## Do

- Follow the rule 'On a phone, a sidebar opens as a drawer and a list opens its detail'. The menu is a `Drawer` from the start side.
- Open it from an `IconButton` named 'Menu' at the start of the bar, with `aria-expanded` and `aria-controls`.
- Use the menu that `SiteHeader` builds for a few links. The links come first, then the actions. One main action stays in the bar as `phoneAction`.
- Build the menu from a `Drawer` for sections: the pages of the open section as `MenuItem` links in a `Navigation`. Put a `TabsContainer` of section `Tab`s above them when the bar does not show the sections.
- Put the 'Menu' IconButton in a real bar with a skip link, as `SiteHeader` builds.
- Open the menu on the section of the current page, and mark the current page with `isSelected` and `aria-current="page"`.
- Close the menu when a page is chosen. A `Drawer` also closes on Close, Escape and the scrim.
- Close the menu when the window widens past `md`, so the page is never left locked. A `SiteHeader` does it; give your own `Drawer` `closeFrom="md"`.
- Give the Drawer a name with `aria-label`, the same as the button that opens it.

## Don't

- Do not leave a link without a way to reach it on a phone.
- Do not keep the menu open after a page is chosen.
- Do not put a Button that opens a Modal in the menu. On a phone the menu closes when it is chosen, so the Modal has no Button to give focus back to. Link to a page instead.
- Do not name the button only by its icon. Name it 'Menu'.
- Do not use more than four section tabs, or long names. They will not fit on a phone.

## Option: Links and actions in one menu

Use when: A site has a few links and its actions, such as 'Log In'.

Uses: `Button`, `Heading`, `PageShell`, `Paragraph`, `SiteHeader`, `Stack`

```tsx
'use client';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import PageShell from 'oneslash-design-system/components/pageShell';
import Button from 'oneslash-design-system/components/button';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Stack } from 'oneslash-design-system/components/layout';

const links = [
  { label: 'Features', href: '#features', current: true },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Docs', href: '#docs' },
];

export default function MobileMenuLinks() {
  return (
    <>
      {/* Below md the Menu IconButton opens a Drawer: the links first, then 'Log In'. Choosing one closes it. 'Sign Up' stays in the bar. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        actions={<Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in" />}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        mainId="mobile-menu-links-main"
      />
      <PageShell id="mobile-menu-links-main" tabIndex={-1}>
        <Stack gap="large">
          <Heading level={1} size="h5">Features</Heading>
          <Paragraph tone="secondary" measure="none">On a phone, open Menu to reach every page. It closes when you choose one.</Paragraph>
        </Stack>
      </PageShell>
    </>
  );
}
```

## Option: Sections with their pages

Use when: A site has sections that each hold many pages, and the person picks a section first.

Uses: `Cluster`, `Drawer`, `Heading`, `IconButton`, `MenuItem`, `Navigation`, `PageShell`, `Paragraph`, `Stack`, `Tab`, `TabsContainer`

```tsx
'use client';
import { useState } from 'react';
import { Menu } from 'lucide-react';
import Drawer from 'oneslash-design-system/components/drawer';
import IconButton from 'oneslash-design-system/components/iconButton';
import TabsContainer from 'oneslash-design-system/components/tabsContainer';
import Tab from 'oneslash-design-system/components/tab';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import PageShell from 'oneslash-design-system/components/pageShell';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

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
            icon={Menu}
            ariaLabel="Menu"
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
```

## Native

On iPhone use a `TabView` for the main places and a `NavigationStack` for the pages in a section. On Android use a navigation drawer.
