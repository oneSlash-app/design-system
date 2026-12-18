# Content home page

The home page of a site that is mostly content, such as docs or one person's work, leads a reader to the page they came for.

For: a marketing site

## Do

- Put one `SiteHeader` above the page, then a `PageShell` with `sections`. Put each section in its own `SiteSection`.
- Give the page one h1: the `Hero` title. Give every other section an h2, with a `SectionIntro` or a `Heading`.
- For `docs`, give the `Hero` a large `mark` and `height="window"`, in a `SiteSection` with `spacing="none"`. The mark decorates, so its picture passes `alt=""`.
- For `docs`, show the ideas behind the thing in `MediaRows alternate`, one `MediaRow` each, with one check line in `proof`.
- For `docs`, list the main places in the docs as the case 'Section index' says for `cards`, then end with a `SiteFooter` with one row of `links`.
- For `portfolio`, put the `Hero` with `layout="left"` in the first section, with `frame="panel"` and `underHeader`. Use `surface="clear-until-scrolled"` on the header. The panel shows under the bar at the top, and the bar turns to glass when the page scrolls under it.
- For `portfolio`, pass the `Hero` a `CardGrid columns={4} layout="masonry"` of open `Card`s as its `media`, one for each kind of work. Use masonry here on purpose: it is the only `CardGrid` layout that keeps two tiles across on a phone. Give each tile `headingLevel={2}`, so no heading level is skipped. Mark a tile behind a password with `locked="Password"`.
- For `portfolio`, put the work under the hero as the case 'Work index' says for `masonry`, with the tabs of the case 'Category filter on an index' for `many`.
- Use made-up names and pictures in an example. A real site shows its own work and its own pages.

## Don't

- Do not put a second h1 or a second `SiteHeader` on the page.
- Do not use a solid bar over a section with `underHeader`. It hides the top of the panel.
- Do not hide a locked project or kind of work. Show it with its lock.
- Do not leave out the footer on a docs site. Readers look there for the pages the header leaves out.

## Option: Docs for something

Use when: The site is the docs or the guide for something, and readers come to find a page.

Uses: `Button`, `Figure`, `Grid`, `Hero`, `Image`, `LinkCard`, `MediaRow`, `MediaRows`, `PageShell`, `SectionIntro`, `SiteFooter`, `SiteHeader`, `SiteSection`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import SiteSection from 'oneslash-design-system/components/siteSection';
import SiteFooter from 'oneslash-design-system/components/siteFooter';
import Hero from 'oneslash-design-system/components/hero';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import MediaRow, { MediaRows } from 'oneslash-design-system/components/mediaRow';
import LinkCard from 'oneslash-design-system/components/linkCard';
import Button from 'oneslash-design-system/components/button';
import Figure from 'oneslash-design-system/components/figure';
import Image from 'oneslash-design-system/components/image';
import { Grid, Stack } from 'oneslash-design-system/components/layout';

// The kit's logo, drawn large over the title. It decorates, so it passes alt="". A real site passes its own mark.
const mark =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='16' fill='%232f6b4f'/%3E%3Cpath d='M40 16 24 48' stroke='%23ffffff' stroke-width='6' stroke-linecap='round'/%3E%3C/svg%3E";

// Stand-ins for a picture of each idea. A real site passes its own pictures.
const picture = (shapes: string, fill: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'%3E%3Crect width='640' height='480' fill='%23${fill}'/%3E${shapes}%3C/svg%3E`;
const box = (x: number, y: number, w: number, h: number, fill: string) =>
  `%3Crect x='${x}' y='${y}' width='${w}' height='${h}' rx='12' fill='%23${fill}'/%3E`;

// Three ideas the kit is built on. Each row ends with one check line that says what the idea gives you.
const ideas = [
  {
    title: 'Start from a part',
    body: 'Every screen is made from the same small set of parts. A new screen starts from a part that already works.',
    proof: 'A new screen in an afternoon',
    src: picture(box(80, 80, 200, 140, 'ffffff') + box(360, 80, 200, 140, 'ffffff') + box(80, 260, 480, 140, '2f6b4f'), 'e6efe9'),
    alt: 'Three parts placed side by side on a page',
  },
  {
    title: 'Say it in plain words',
    body: 'Labels say what happens, in short words. A person reads them once and knows what to do.',
    proof: 'Fewer questions to support',
    src: picture(box(120, 120, 400, 48, 'ffffff') + box(120, 200, 300, 24, 'aab8c6') + box(120, 300, 160, 56, '2f6b4f'), 'eef2f6'),
    alt: 'A short label over a line of help and one button',
  },
  {
    title: 'One set of colors',
    body: 'Each color has a name, not a value. Pick light or dark, and every part follows.',
    proof: 'One change, every screen',
    src: picture(box(60, 80, 250, 320, 'ffffff') + box(330, 80, 250, 320, '1f2a33'), 'efe9df'),
    alt: 'The same card in a light theme and a dark theme',
  },
];

// The places in the docs, each with a line that says what is there
const places = [
  { id: 'start', title: 'Get started', line: 'Install the kit in a minute.' },
  { id: 'parts', title: 'Parts', line: 'Every part, with its props and an example.' },
  { id: 'cases', title: 'Cases', line: 'What to build for a common job, and why.' },
  { id: 'tokens', title: 'Colors and type', line: 'The names to use for color, size and space.' },
  { id: 'motion', title: 'Motion', line: 'How things move, and how to turn it off.' },
  { id: 'changes', title: 'Release notes', line: 'What changed in each version.' },
];

const links = [
  { label: 'Release Notes', href: '#changes' },
  { label: 'Contact', href: '#contact' },
  { label: 'Privacy', href: '#privacy' },
  { label: 'GitHub', href: 'https://github.com/acme/acme-kit', external: true },
];

export default function ContentHomePageDocs() {
  return (
    <>
      {/* A glass bar: the page blurs behind it as it scrolls. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme Kit' }}
        links={[{ label: 'Get Started', href: '#start' }, { label: 'Parts', href: '#parts' }, { label: 'Cases', href: '#cases' }]}
        surface="glass"
        mainId="docs-main"
      />
      <PageShell sections id="docs-main" tabIndex={-1}>
        {/* The hero fills the window. The large mark sits over the title. */}
        <SiteSection spacing="none">
          <Hero
            height="window"
            mark={<Image src={mark} alt="" width={128} height={128} />}
            title="Acme Kit"
            lede="The parts, colors and rules every Acme app is built from."
            actions={
              <>
                <Button size="large" type="primary" state="enabled" label="Get Started" href="#start" />
                <Button size="large" type="secondary" state="enabled" label="Browse Parts" href="#parts" />
              </>
            }
          />
        </SiteSection>
        <SiteSection>
          <Stack gap="giant">
            <SectionIntro id="docs-ideas" name="How it works" statement={['Built on', 'three ideas.']} />
            {/* The picture switches sides each row. On a phone the words come first, then the picture. */}
            <MediaRows alternate>
              {ideas.map((idea) => (
                <MediaRow
                  key={idea.title}
                  title={idea.title}
                  body={idea.body}
                  proof={idea.proof}
                  media={
                    <Figure crop={4 / 3}>
                      <Image src={idea.src} alt={idea.alt} width={640} height={480} />
                    </Figure>
                  }
                />
              ))}
            </MediaRows>
          </Stack>
        </SiteSection>
        <SiteSection>
          <Stack gap="xxlarge">
            <SectionIntro id="docs-places" name="In the docs" statement={['Find the page', 'you need.']} />
            {/* Three across from md, one on a phone. Every card is one link. */}
            <Grid columns={3}>
              {places.map((p) => (
                <LinkCard key={p.id} href={`#${p.id}`} title={p.title} description={p.line} />
              ))}
            </Grid>
          </Stack>
        </SiteSection>
      </PageShell>
      {/* One row of links, then the legal line. */}
      <SiteFooter brand={{ href: '#top', name: 'Acme Kit' }} links={links} legal="© 2026 Acme. Released under the MIT License." />
    </>
  );
}
```

## Option: One person's work

Use when: One person shows their work, and the work is the page.

Uses: `Card`, `CardGrid`, `Heading`, `Hero`, `Image`, `PageShell`, `Paragraph`, `SiteHeader`, `SiteSection`, `Stack`, `Tab`, `TabPanel`, `TabsContainer`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import SiteSection from 'oneslash-design-system/components/siteSection';
import Hero from 'oneslash-design-system/components/hero';
import Heading from 'oneslash-design-system/components/heading';
import TabsContainer from 'oneslash-design-system/components/tabsContainer';
import Tab from 'oneslash-design-system/components/tab';
import TabPanel from 'oneslash-design-system/components/tabPanel';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import Image from 'oneslash-design-system/components/image';
import { Stack } from 'oneslash-design-system/components/layout';

// The shapes take turns, so the columns end at different heights
const tall = { w: 600, h: 800 };
const portrait = { w: 600, h: 750 };
const square = { w: 640, h: 640 };
const wide = { w: 800, h: 450 };
const landscape = { w: 750, h: 600 };

// A stand-in for a picture in its own shape, w by h. A real site passes a screen of the work at its own size.
const picture = ({ w, h }: { w: number; h: number }, fill: string, ink: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'%3E%3Crect width='${w}' height='${h}' fill='%23${fill}'/%3E%3Crect x='${w * 0.15}' y='${h * 0.15}' width='${w * 0.7}' height='${h * 0.7}' rx='24' fill='%23ffffff'/%3E%3Crect x='${w * 0.2}' y='${h * 0.22}' width='${w * 0.3}' height='18' rx='9' fill='%23${ink}'/%3E%3Crect x='${w * 0.2}' y='${h * 0.22 + 44}' width='${w * 0.5}' height='14' rx='7' fill='%23dfe7ef'/%3E%3C/svg%3E`;

// Dana Lee's made-up projects, newest first. A locked one opens on a password page. The same as in the case 'Work index'.
export const projects = [
  { id: 'invoice-agent', category: 'agents', title: 'Invoice agent', meta: 'Acme, Invoices', locked: true, shape: portrait, src: picture(portrait, 'e6efe9', '2f6b4f') },
  { id: 'schedule-agent', category: 'agents', title: 'Schedule agent', meta: 'Acme, Calendar', locked: false, shape: wide, src: picture(wide, 'eef2f6', 'aab8c6') },
  { id: 'support-inbox', category: 'products', title: 'Support inbox', meta: 'Acme, Help', locked: true, shape: square, src: picture(square, 'f1ece4', 'aab8c6') },
  { id: 'field-work-orders', category: 'products', title: 'Work orders on a phone', meta: 'Acme, Field', locked: false, shape: landscape, src: picture(landscape, 'e6efe9', 'aab8c6') },
  { id: 'billing-page', category: 'products', title: 'Billing page', meta: 'Acme, Billing', locked: false, shape: tall, src: picture(tall, 'eef2f6', '2f6b4f') },
  { id: 'design-tokens', category: 'systems', title: 'Design tokens', meta: 'Acme, Design system', locked: false, shape: wide, src: picture(wide, 'f1ece4', '2f6b4f') },
  { id: 'icon-set', category: 'systems', title: 'Icon set', meta: 'Acme, Design system', locked: false, shape: square, src: picture(square, 'e6efe9', 'aab8c6') },
  { id: 'letterforms', category: 'studies', title: 'Letterforms', meta: 'Own study', locked: false, shape: portrait, src: picture(portrait, 'eef2f6', 'aab8c6') },
  { id: 'paper-clock', category: 'studies', title: 'A clock made of paper', meta: 'Own study', locked: false, shape: landscape, src: picture(landscape, 'f1ece4', 'aab8c6') },
];

// The four kinds of work, as tiles in the hero. Each leads to a page of that kind, and counts its projects. Two are behind a password.
const kinds = [
  { id: 'agents', title: 'Agents', locked: true, src: picture(square, 'e6efe9', '2f6b4f') },
  { id: 'products', title: 'Products', locked: true, src: picture(square, 'eef2f6', 'aab8c6') },
  { id: 'systems', title: 'Systems', locked: false, src: picture(square, 'f1ece4', '2f6b4f') },
  { id: 'studies', title: 'Studies', locked: false, src: picture(square, 'e6efe9', 'aab8c6') },
];
const countIn = (kind: string) => projects.filter((p) => p.category === kind).length;

// The same kinds as filter tabs, 'All' first. Five choices, so a row of tabs, as the case 'Category filter on an index' says.
const categories = [{ value: 'all', label: 'All' }, ...kinds.map((k) => ({ value: k.id, label: k.title }))];

const inCategory = (value: string) => (value === 'all' ? projects : projects.filter((p) => p.category === value));

export default function ContentHomePagePortfolio() {
  // A real site keeps the choice in the address, such as '?category=agents'. The example has no router, so it holds it in state.
  const [category, setCategory] = useState('all');
  return (
    <>
      {/* Clear at the top, so the panel of the first section shows under it, and glass once the page scrolls under it. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Dana Lee' }}
        links={[{ label: 'About', href: '#about' }, { label: 'Contact', href: '#contact' }]}
        surface="clear-until-scrolled"
        mainId="portfolio-main"
      />
      <PageShell sections id="portfolio-main" tabIndex={-1}>
        {/* The first section is a panel that sits under the bar. The words are at the start, the four kinds of work under them. */}
        <SiteSection frame="panel" underHeader>
          <Hero
            layout="left"
            title="Dana Lee"
            lede="I design agents and products at Acme. Here is my work from the last six years."
            media={
              // Four across from lg, two on a phone: masonry keeps two columns on a phone, where the grid layout has one.
              // Each tile is one link, named by its title, so the picture passes alt="".
              <CardGrid columns={4} layout="masonry">
                {kinds.map((k) => (
                  <Card
                    key={k.id}
                    look="open"
                    href={`#${k.id}`}
                    picture={<Image src={k.src} alt="" width={square.w} height={square.h} />}
                    pictureRatio={1}
                    title={k.title}
                    headingLevel={2}
                    meta={`${countIn(k.id)} projects`}
                    locked={k.locked ? 'Password' : undefined}
                  />
                ))}
              </CardGrid>
            }
          />
        </SiteSection>
        <SiteSection>
          <Stack gap="xlarge">
            <Stack gap="medium">
              <Heading id="portfolio-projects-heading" level={2} size="h5">Projects</Heading>
              <TabsContainer aria-labelledby="portfolio-projects-heading">
                {categories.map((c) => (
                  <Tab key={c.value} id={`portfolio-tab-${c.value}`} controls={`portfolio-panel-${c.value}`} size="small" label={c.label} isSelected={c.value === category} onClickTab={() => setCategory(c.value)} />
                ))}
              </TabsContainer>
              <Paragraph role="status" tone="secondary" size="body2" measure="none">Showing {inCategory(category).length} of {projects.length}</Paragraph>
            </Stack>
            {categories.map((c) => (
              <TabPanel key={c.value} id={`portfolio-panel-${c.value}`} labelledBy={`portfolio-tab-${c.value}`} selected={c.value === category}>
                {/* Each picture keeps its own shape, so the cards stack up tight in their columns.
                    Tab and a screen reader still go in list order, across the top row first. */}
                <CardGrid columns={3} layout="masonry">
                  {inCategory(c.value).map((p) => (
                    <Card
                      key={p.id}
                      look="open"
                      href={`#${p.id}`}
                      picture={<Image src={p.src} alt="" width={p.shape.w} height={p.shape.h} />}
                      title={p.title}
                      meta={p.meta}
                      locked={p.locked ? 'Password' : undefined}
                    />
                  ))}
                </CardGrid>
              </TabPanel>
            ))}
          </Stack>
        </SiteSection>
      </PageShell>
    </>
  );
}
```

## Native

On Apple and Android an app has no home page. A docs app opens on a `List` of its sections, and a portfolio app on a grid of the work.
