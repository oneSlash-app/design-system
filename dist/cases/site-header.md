# Site header

A site's pages name the site at the top and show the person where to go and what to do next.

For: a marketing site, an app

## Do

- Follow the rule 'On a phone, a sidebar opens as a drawer and a list opens its detail': below `md` the links go into a menu and one main action stays in the bar.
- Use `SiteHeader` for a few pages. Pass the brand, at most five `links`, and mark the page the person is on with `current`.
- Pass what must stay in the bar on a phone as `phoneAction`. On a product site that is the main action, named 'Open App' or 'Sign Up'. It is last at every width. Do not repeat it in `actions`.
- Pass the secondary Buttons, such as 'Log In', as `actions`. They go into the menu on a phone.
- Give `PageShell` `id` and `tabIndex={-1}` to match `mainId`, so the 'Skip to content' link moves focus into the page.
- Give a site with sections one `TabsContainer` of `Tab`s with `href`, four sections or fewer and one short word each. Pass it as `nav` to `SiteHeader` with `links` empty: it is a second row of the bar at every width.
- Pass search and the theme menu as `phoneAction`, so they stay at the end of the bar on a phone. With no `links` and no `actions` there is no menu.
- Keep the section tabs in the bar, so no section is hidden. On a phone, put the pages of the open section in a menu, as the case 'Menu on a phone' shows in 'Sections with their pages'.
- Open the theme menu as the case 'Theme switcher' says, and open search as the case 'Site search' says.
- Show a logged-in visitor one Button, 'Open App', in place of 'Log In' and 'Sign Up'.
- Use `surface="glass"` when the page scrolls under the bar. Use `surface="clear-until-scrolled"` when the bar should have no line at the top of the page and turn to glass once the page scrolls. With `clear-until-scrolled`, keep what is under the top of the page dark or light enough for the links to read.
- Use `linksAlign="center"` with three to five links. With fewer, keep them at the start.

## Don't

- Do not show more than five links in the bar.
- Do not show two primary Buttons in the bar.
- Do not hide a link on a phone without a menu that holds it.
- Do not put a Button that opens a Modal in `actions`. On a phone the menu closes when it is chosen, so the Modal has no Button to give focus back to. Link to a page instead.
- Do not turn a product site's few pages into tabs. Use `links`. Tabs are for sections that each hold many pages.

## Option: Links and one main action

Use when: A product site has a few pages and one main action, such as 'Sign Up'.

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
  { label: 'Features', href: '#features' },
  { label: 'Pricing', href: '#pricing', current: true },
  { label: 'Changelog', href: '#changelog' },
  { label: 'Docs', href: '#docs' },
];

// `loggedIn` is for a visitor who has an account and is logged in: one 'Open App' takes the place of 'Log In' and 'Sign Up'.
export default function SiteHeaderLinks({ loggedIn }: { loggedIn?: boolean } = {}) {
  return (
    <>
      {/* From md the links are a row in the bar. Below md they and 'Log In' are in the Menu; Sign Up stays beside it. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        actions={loggedIn ? undefined : <Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in" />}
        phoneAction={
          loggedIn
            ? <Button size="medium" type="primary" state="enabled" label="Open App" href="#app" />
            : <Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
        }
        mainId="site-header-main"
      />
      {/* The skip link goes here: the id matches mainId, and tabIndex -1 lets focus move in. */}
      <PageShell id="site-header-main" tabIndex={-1}>
        <Stack gap="large">
          <Heading level={1} size="h5">Pricing</Heading>
          <Paragraph tone="secondary" measure="none">Acme is free for up to three people. Add more people when your team grows.</Paragraph>
        </Stack>
      </PageShell>
    </>
  );
}
```

## Option: Sections with their own tabs

Use when: A docs site has sections that each hold many pages.

Uses: `Heading`, `IconButton`, `Menu`, `MenuItem`, `PageShell`, `Paragraph`, `Popover`, `SiteHeader`, `Stack`, `Tab`, `TabsContainer`, `Tooltip`

```tsx
'use client';
import { useState } from 'react';
import { Monitor, Moon, Search, Sun, type LucideIcon } from 'lucide-react';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import TabsContainer from 'oneslash-design-system/components/tabsContainer';
import Tab from 'oneslash-design-system/components/tab';
import IconButton from 'oneslash-design-system/components/iconButton';
import Tooltip from 'oneslash-design-system/components/tooltip';
import Popover from 'oneslash-design-system/components/popover';
import Menu from 'oneslash-design-system/components/menu';
import MenuItem from 'oneslash-design-system/components/menuItem';
import PageShell from 'oneslash-design-system/components/pageShell';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: Glass bar over the page

Use when: The page scrolls under the bar and should stay faintly in view.

Uses: `Button`, `Cluster`, `Heading`, `PageShell`, `Paragraph`, `SiteHeader`, `SiteSection`, `Stack`

```tsx
'use client';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import SiteSection from 'oneslash-design-system/components/siteSection';
import PageShell from 'oneslash-design-system/components/pageShell';
import Button from 'oneslash-design-system/components/button';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

const links = [
  { label: 'Features', href: '#features', current: true },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Changelog', href: '#changelog' },
  { label: 'Docs', href: '#docs' },
];

export default function SiteHeaderGlass() {
  return (
    <>
      {/* The bar is the page color at 80%, with the page blurred behind it. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        surface="glass"
        actions={<Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in" />}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        mainId="glass-main"
      />
      <PageShell id="glass-main" tabIndex={-1}>
        {/* The hero sits under the bar, so the bar has something to show over. */}
        <SiteSection glow="soft" aria-labelledby="glass-hero">
          <Stack gap="xlarge">
            <Heading level={1} size="h4" id="glass-hero">Share files and decide together</Heading>
            <Paragraph tone="secondary" measure="lede">Acme keeps your files, your notes and your team's choices in one place.</Paragraph>
            <Cluster>
              <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
              <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
            </Cluster>
          </Stack>
        </SiteSection>
        {/* More content, so the page scrolls under the bar. */}
        <SiteSection aria-labelledby="glass-more">
          <Stack gap="large">
            <Heading level={2} size="h5" id="glass-more">Everything in one place</Heading>
            <Paragraph tone="secondary" measure="none">Add a file and your team sees it at once. Leave a note on it. Mark the choice when you have made it.</Paragraph>
            <Paragraph tone="secondary" measure="none">Acme works on a phone, a tablet and a laptop. Your files are the same on all of them.</Paragraph>
            <Paragraph tone="secondary" measure="none">Start on Free with 3 members, and add people when you need them.</Paragraph>
          </Stack>
        </SiteSection>
      </PageShell>
    </>
  );
}
```

## Option: Clear until the page scrolls

Use when: The bar should have no line at the top of the page and turn to glass once the page scrolls.

Uses: `Button`, `Cluster`, `Heading`, `PageShell`, `Paragraph`, `SiteHeader`, `SiteSection`, `Stack`

```tsx
'use client';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import SiteSection from 'oneslash-design-system/components/siteSection';
import PageShell from 'oneslash-design-system/components/pageShell';
import Button from 'oneslash-design-system/components/button';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

const links = [
  { label: 'Features', href: '#features', current: true },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Changelog', href: '#changelog' },
  { label: 'Docs', href: '#docs' },
];

export default function SiteHeaderClearUntilScrolled() {
  return (
    <>
      {/* No bar at the top of the page. It turns to glass once the page scrolls. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        surface="clear-until-scrolled"
        linksAlign="center"
        actions={<Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in" />}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        mainId="clear-until-scrolled-main"
      />
      <PageShell id="clear-until-scrolled-main" tabIndex={-1}>
        {/* The hero sits under the bar, so the bar has something to show over. */}
        <SiteSection glow="soft" aria-labelledby="clear-until-scrolled-hero">
          <Stack gap="xlarge">
            <Heading level={1} size="h4" id="clear-until-scrolled-hero">Share files and decide together</Heading>
            <Paragraph tone="secondary" measure="lede">Acme keeps your files, your notes and your team's choices in one place.</Paragraph>
            <Cluster>
              <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
              <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
            </Cluster>
          </Stack>
        </SiteSection>
        {/* More content, so the page scrolls under the bar. */}
        <SiteSection aria-labelledby="clear-until-scrolled-more">
          <Stack gap="large">
            <Heading level={2} size="h5" id="clear-until-scrolled-more">Everything in one place</Heading>
            <Paragraph tone="secondary" measure="none">Add a file and your team sees it at once. Leave a note on it. Mark the choice when you have made it.</Paragraph>
            <Paragraph tone="secondary" measure="none">Acme works on a phone, a tablet and a laptop. Your files are the same on all of them.</Paragraph>
            <Paragraph tone="secondary" measure="none">Start on Free with 3 members, and add people when you need them.</Paragraph>
          </Stack>
        </SiteSection>
      </PageShell>
    </>
  );
}
```

## Native

On Apple a site header has no counterpart: an app uses a `NavigationStack` with a navigation bar. On Android use a top app bar.
