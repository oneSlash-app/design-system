# Site footer

A person reaches the end of a site's page and looks for the pages that are not in the header, and who runs the site.

For: a marketing site, an app

## Do

- Use `SiteFooter` at the end of the page, after `PageShell`. It is a `<footer>` with a `<nav aria-label="Footer">`.
- Pass the brand, so the person can go home, and the links. Use `links` for a few and `columns` for many.
- Give each column a short `title`, such as 'Product', 'Company' and 'Legal'. A phone shows two columns across and a wide window up to four.
- Put the legal line last, in `legal`: the year and the name, and the license if there is one, such as '© 2026 Acme. Released under the MIT License.'
- Mark a link to another site with `external`. It opens in a new tab and the icon and the hidden words '(opens in a new tab)' say so.
- Keep the footer to links and the legal line. It holds every page the header leaves out, in plain words.
- Put a newsletter sign-up above the footer, as the case 'Newsletter sign-up' says. The footer holds only its link.
- Pass `Closing` as `closing` to end the page inside the footer. Use the same action labels as the header and the hero.
- Use `linkMotion="roll"` and `largeLogo` together or not at all. They are one look.

## Don't

- Do not put a heading or a Button in the footer, except the page's closing words and one Button in `closing`.
- Do not open an external link in a new tab without saying so.
- Do not repeat a long sentence of the page in the footer.
- Do not hide a link on a phone. The columns sit two across.
- Do not put the legal line before the links.

## Option: A row of links

Use when: The site has a few links to show.

Uses: `Center`, `Heading`, `Paragraph`, `SiteFooter`, `Stack`

```tsx
'use client';
import SiteFooter from 'oneslash-design-system/components/siteFooter';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Center, Stack } from 'oneslash-design-system/components/layout';

const links = [
  { label: 'Pricing', href: '#pricing' },
  { label: 'Changelog', href: '#changelog' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'GitHub', href: 'https://github.com/acme/acme', external: true },
];

export default function SiteFooterSimple() {
  return (
    <>
      {/* A real page puts its content in PageShell, then SiteFooter. Center keeps the footer in view here. */}
      <Center width="page">
        <Stack gap="large">
          <Heading level={1} size="h5">Changelog</Heading>
          <Paragraph tone="secondary" measure="none">Version 2.4 adds shared folders. Ben Carter wrote the notes.</Paragraph>
        </Stack>
      </Center>
      {/* A few links in one row that wraps, then the legal line last. */}
      <SiteFooter
        brand={{ href: '#top', name: 'Acme' }}
        links={links}
        legal="© 2026 Acme. Released under the MIT License."
      />
    </>
  );
}
```

## Option: Links in groups

Use when: The site has many links that fall into groups, such as product, company and legal.

Uses: `Center`, `Heading`, `Paragraph`, `SiteFooter`, `Stack`

```tsx
'use client';
import SiteFooter from 'oneslash-design-system/components/siteFooter';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Center, Stack } from 'oneslash-design-system/components/layout';

const columns = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Changelog', href: '#changelog' },
      { label: 'Docs', href: '#docs' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Blog', href: '#blog' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    title: 'Follow',
    links: [
      { label: 'GitHub', href: 'https://github.com/acme/acme', external: true },
      // The page with the sign-up form of the case 'Newsletter sign-up'. The footer holds the link, not the form.
      { label: 'Newsletter', href: '#newsletter' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms', href: '#terms' },
      { label: 'Privacy', href: '#privacy' },
    ],
  },
];

export default function SiteFooterColumns() {
  return (
    <>
      {/* A real page puts its content in PageShell, then SiteFooter. Center keeps the footer in view here. */}
      <Center width="page">
        <Stack gap="large">
          <Heading level={1} size="h5">About Acme</Heading>
          <Paragraph tone="secondary" measure="none">Acme helps small teams share files and decide together.</Paragraph>
        </Stack>
      </Center>
      {/* Groups of links, two across on a phone and four across from md. The legal line is last. */}
      <SiteFooter
        brand={{ href: '#top', name: 'Acme' }}
        columns={columns}
        legal="© 2026 Acme. All rights reserved."
      />
    </>
  );
}
```

## Option: The page closes in the footer

Use when: The closing words and the footer read as one last block, with a large logo.

Uses: `Button`, `Center`, `Closing`, `Heading`, `Paragraph`, `SiteFooter`, `Stack`

```tsx
'use client';
import SiteFooter from 'oneslash-design-system/components/siteFooter';
import Closing from 'oneslash-design-system/components/closing';
import Button from 'oneslash-design-system/components/button';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Center, Stack } from 'oneslash-design-system/components/layout';

const columns = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Docs', href: '#docs' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Blog', href: '#blog' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms', href: '#terms' },
      { label: 'Privacy', href: '#privacy' },
    ],
  },
];

export default function SiteFooterClosing() {
  return (
    <>
      {/* A real page puts its content in PageShell, then SiteFooter. Center keeps the footer in view here. */}
      <Center width="page">
        <Stack gap="large">
          <Heading level={1} size="h5">About Acme</Heading>
          <Paragraph tone="secondary" measure="none">Acme helps small teams share files and decide together.</Paragraph>
        </Stack>
      </Center>
      {/* The closing words come first, then the brand and links. The large logo ends the page. */}
      <SiteFooter
        closing={
          <Closing
            layout="centered"
            title="Bring your team and its agent together"
            lead="Start on Free with 3 members, and add people when you need them."
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
          />
        }
        brand={{ href: '#top', name: 'Acme' }}
        columns={columns}
        legal="© 2026 Acme. All rights reserved."
        linkMotion="roll"
        largeLogo
      />
    </>
  );
}
```

## Option: Brand beside the links

Use when: The brand needs a line of its own, such as what the site is, next to many link columns.

Uses: `Center`, `Heading`, `Paragraph`, `SiteFooter`, `Stack`, `Tag`

```tsx
'use client';
import SiteFooter from 'oneslash-design-system/components/siteFooter';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Tag from 'oneslash-design-system/components/tag';
import { Center, Stack } from 'oneslash-design-system/components/layout';

const columns = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Changelog', href: '#changelog' },
      { label: 'Docs', href: '#docs' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Blog', href: '#blog' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    title: 'Follow',
    links: [
      { label: 'GitHub', href: 'https://github.com/acme/acme', external: true },
      { label: 'Newsletter', href: '#newsletter' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms', href: '#terms' },
      { label: 'Privacy', href: '#privacy' },
    ],
  },
];

export default function SiteFooterBrandBeside() {
  return (
    <>
      {/* A real page puts its content in PageShell, then SiteFooter. Center keeps the footer in view here. */}
      <Center width="page">
        <Stack gap="large">
          <Heading level={1} size="h5">About Acme</Heading>
          <Paragraph tone="secondary" measure="none">Acme helps small teams share files and decide together.</Paragraph>
        </Stack>
      </Center>
      {/* From md the brand, the badge and the legal line stand in a column beside the link columns. */}
      <SiteFooter
        brand={{ href: '#top', name: 'Acme' }}
        badge={<Tag variant="dot" size="small" color="success" label="All systems normal" />}
        columns={columns}
        legal="© 2026 Acme. All rights reserved."
        brandBeside
      />
    </>
  );
}
```

## Native

On Apple and Android an app has no footer. Put the links in a settings or an About screen, as a `List` of rows.
