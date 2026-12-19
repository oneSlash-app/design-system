# On this page

A person reads a long page and wants to see its sections, jump to one and know which one they are in.

For: a marketing site, an app

## Do

- Unless it is a row, put `OnThisPage` in the `aside` of `PageShell`. It sticks below a `SiteHeader` and shows from `xl`. `PageShell` gives each level 2 and 3 heading with an `id` a scroll margin, so `#sharing` lands below the header.
- Put a few short labels, such as months, in one sticky line with `layout="row"`, as the case 'Changelog' does. A phone shows it too.
- Build `items` from the headings of the page, in page order: the level 2 headings and the level 3 headings under them. Give each heading an `id`.
- Use it when the page has two items or more. With fewer it renders nothing.
- Keep the labels the same as the headings, in the same case.
- Name the nav 'On this page', which is the default, or pass an `aria-label` that fits the page.
- Let a click scroll the heading to just under the header, or the row, and keep its item current until the scroll ends. With reduced motion it jumps.
- Pass `history="replace"` when Back should leave the page, such as a page that closes by going back. Keep the default when a person should be able to go back to where they were reading.
- Pass `keepInView` when images or other content above a section can load late and push it down.
- Keep the aside to the list. A phone does not show it, so the page must read in order without it. The sections are not places: on a phone the person scrolls to them.

## Don't

- Do not take the arrow keys to jump between sections. They scroll the page and move the cursor in a field.
- Do not list a page with one section.
- Do not add the items by hand for a page whose headings change. Build them from the headings.
- Do not mark the current item with color only. The bar moves too.
- Do not put a second contents list in the page.

## Example: List of sections beside the page

Uses: `Heading`, `OnThisPage`, `PageShell`, `Paragraph`, `SiteHeader`, `Stack`

```tsx
'use client';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import PageShell from 'oneslash-design-system/components/pageShell';
import OnThisPage from 'oneslash-design-system/components/onThisPage';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Stack } from 'oneslash-design-system/components/layout';

// The page's level 2 and 3 headings, in page order. A real site builds this from the page.
const sections = [
  { id: 'on-this-page-overview', label: 'Overview', level: 2 as const, text: 'Acme keeps your files in folders that the whole team can open. Everyone sees the same files.' },
  { id: 'on-this-page-sharing', label: 'Sharing', level: 2 as const, text: 'Share a folder with a person or a team. Dana Lee can share any folder she owns.' },
  { id: 'on-this-page-links', label: 'Share by link', level: 3 as const, text: 'A link opens the folder for anyone who has it. Turn the link off to stop it.' },
  { id: 'on-this-page-people', label: 'Share with people', level: 3 as const, text: 'Choose people by name. Ben Carter and Omar Reyes can view or edit.' },
  { id: 'on-this-page-roles', label: 'Roles and access', level: 2 as const, text: 'Owners change who has access. Editors change files. Viewers read them.' },
  { id: 'on-this-page-limits', label: 'Limits', level: 2 as const, text: 'A free team holds up to 5 GB. Paid teams hold as much as they need.' },
];

// Filler for the example, so each section is long enough to scroll.
const more = 'A change shows for everyone at once, so there is one copy of each file to look after. Older versions stay for 30 days, and an owner can bring one back.';

const items = sections.map(({ id, label, level }) => ({ id, label, level }));

export default function OnThisPageAside() {
  return (
    <>
      <SiteHeader
        brand={{ href: '#top', name: 'Acme Docs' }}
        links={[{ label: 'Guides', href: '#guides', current: true }, { label: 'Reference', href: '#reference' }]}
        mainId="on-this-page-main"
      />
      {/* The list sticks below the header from xl. Below xl the page reads in order without it. */}
      <PageShell id="on-this-page-main" tabIndex={-1} aside={<OnThisPage items={items} />}>
        <Stack gap="large">
          <Heading level={1} size="h5">Share a folder</Heading>
          {sections.map((s) => (
            <Stack key={s.id} gap="medium">
              <Heading level={s.level} size={s.level === 2 ? 'h6' : 'subtitle1'} id={s.id}>{s.label}</Heading>
              <Paragraph measure="none">{s.text}</Paragraph>
              <Paragraph tone="secondary" measure="none">{more}</Paragraph>
              <Paragraph tone="secondary" measure="none">{more}</Paragraph>
            </Stack>
          ))}
        </Stack>
      </PageShell>
    </>
  );
}
```

## Native

On Apple use a `ScrollViewReader` with a `Menu` or `List` of sections that scrolls to an id. On Android use a `LazyColumn` with a `scrollToItem` list.
