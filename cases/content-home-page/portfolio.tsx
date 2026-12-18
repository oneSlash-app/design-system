'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import SiteHeader from '../../components/siteHeader';
import SiteSection from '../../components/siteSection';
import Hero from '../../components/hero';
import Heading from '../../components/heading';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import TabPanel from '../../components/tabPanel';
import Paragraph from '../../components/paragraph';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import Image from '../../components/image';
import { Stack } from '../../components/layout';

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
