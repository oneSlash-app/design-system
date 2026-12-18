'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import SiteSection from '../../components/siteSection';
import PageHeader from '../../components/pageHeader';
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

// A stand-in for a project's picture in its own shape, w by h. A real site passes a screen of the project at its own size.
const picture = ({ w, h }: { w: number; h: number }, fill: string, ink: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'%3E%3Crect width='${w}' height='${h}' fill='%23${fill}'/%3E%3Crect x='${w * 0.15}' y='${h * 0.15}' width='${w * 0.7}' height='${h * 0.7}' rx='24' fill='%23ffffff'/%3E%3Crect x='${w * 0.2}' y='${h * 0.22}' width='${w * 0.3}' height='18' rx='9' fill='%23${ink}'/%3E%3Crect x='${w * 0.2}' y='${h * 0.22 + 44}' width='${w * 0.5}' height='14' rx='7' fill='%23dfe7ef'/%3E%3C/svg%3E`;

// The site owner's fixed set, 'All' first. Five choices, so a row of tabs, as the case 'Category filter on an index' says.
const categories = [
  { value: 'all', label: 'All' },
  { value: 'agents', label: 'Agents' },
  { value: 'products', label: 'Products' },
  { value: 'systems', label: 'Systems' },
  { value: 'studies', label: 'Studies' },
];

// Dana Lee's made-up projects, newest first. A locked one opens on a password page.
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

const inCategory = (value: string) => (value === 'all' ? projects : projects.filter((p) => p.category === value));

export default function WorkIndexMasonry() {
  // A real site keeps the choice in the address, such as '?category=agents'. The example has no router, so it holds it in state.
  const [category, setCategory] = useState('all');
  return (
    <PageShell sections>
      {/* A SiteSection is as wide as the page, so three cards across have room */}
      <SiteSection>
        <Stack gap="giant">
          <PageHeader level={1} title="Work" lede="Agents, products and design systems by Dana Lee, a product designer at Acme." />
          <Stack gap="xlarge">
            <Stack gap="medium">
              <Heading id="work-index-masonry-heading" level={2} size="h5">Projects</Heading>
              <TabsContainer aria-labelledby="work-index-masonry-heading">
                {categories.map((c) => (
                  <Tab key={c.value} id={`work-index-masonry-tab-${c.value}`} controls={`work-index-masonry-panel-${c.value}`} size="small" label={c.label} isSelected={c.value === category} onClickTab={() => setCategory(c.value)} />
                ))}
              </TabsContainer>
              <Paragraph role="status" tone="secondary" size="body2" measure="none">Showing {inCategory(category).length} of {projects.length}</Paragraph>
            </Stack>
            {categories.map((c) => (
              <TabPanel key={c.value} id={`work-index-masonry-panel-${c.value}`} labelledBy={`work-index-masonry-tab-${c.value}`} selected={c.value === category}>
                {/* Three columns from lg, two on a phone. Each picture keeps its own shape, so a card is as tall as its picture,
                    and the cards stack up tight in their columns. Tab and a screen reader still go in list order, across the top row first.
                    Each card is one link named by its title, so the picture passes alt="". */}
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
        </Stack>
      </SiteSection>
    </PageShell>
  );
}
