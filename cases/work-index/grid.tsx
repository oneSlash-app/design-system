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

// A stand-in for a project's picture, 4:3. A real site passes a screen of the project.
const picture = (fill: string, ink: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'%3E%3Crect width='800' height='600' fill='%23${fill}'/%3E%3Crect x='120' y='110' width='560' height='380' rx='24' fill='%23ffffff'/%3E%3Crect x='160' y='160' width='220' height='18' rx='9' fill='%23${ink}'/%3E%3Crect x='160' y='210' width='420' height='14' rx='7' fill='%23dfe7ef'/%3E%3Crect x='160' y='244' width='360' height='14' rx='7' fill='%23dfe7ef'/%3E%3C/svg%3E`;

// The site owner's fixed set, 'All' first. Five choices, so a row of tabs, as the case 'Category filter on an index' says.
const categories = [
  { value: 'all', label: 'All' },
  { value: 'agents', label: 'Agents' },
  { value: 'products', label: 'Products' },
  { value: 'systems', label: 'Systems' },
  { value: 'studies', label: 'Studies' },
];

// Dana Lee's made-up projects, newest first. A locked one opens on a password page.
const projects = [
  { id: 'invoice-agent', category: 'agents', title: 'Invoice agent', meta: 'Acme, Invoices', locked: true, src: picture('e6efe9', '2f6b4f') },
  { id: 'schedule-agent', category: 'agents', title: 'Schedule agent', meta: 'Acme, Calendar', locked: false, src: picture('eef2f6', 'aab8c6') },
  { id: 'support-inbox', category: 'products', title: 'Support inbox', meta: 'Acme, Help', locked: true, src: picture('f1ece4', 'aab8c6') },
  { id: 'field-work-orders', category: 'products', title: 'Work orders on a phone', meta: 'Acme, Field', locked: false, src: picture('e6efe9', 'aab8c6') },
  { id: 'billing-page', category: 'products', title: 'Billing page', meta: 'Acme, Billing', locked: false, src: picture('eef2f6', '2f6b4f') },
  { id: 'design-tokens', category: 'systems', title: 'Design tokens', meta: 'Acme, Design system', locked: false, src: picture('f1ece4', '2f6b4f') },
  { id: 'icon-set', category: 'systems', title: 'Icon set', meta: 'Acme, Design system', locked: false, src: picture('e6efe9', 'aab8c6') },
  { id: 'letterforms', category: 'studies', title: 'Letterforms', meta: 'Own study', locked: false, src: picture('eef2f6', 'aab8c6') },
  { id: 'paper-clock', category: 'studies', title: 'A clock made of paper', meta: 'Own study', locked: false, src: picture('f1ece4', 'aab8c6') },
];

const inCategory = (value: string) => (value === 'all' ? projects : projects.filter((p) => p.category === value));

export default function WorkIndexGrid() {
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
              <Heading id="work-index-grid-heading" level={2} size="h5">Projects</Heading>
              <TabsContainer aria-labelledby="work-index-grid-heading">
                {categories.map((c) => (
                  <Tab key={c.value} id={`work-index-grid-tab-${c.value}`} controls={`work-index-grid-panel-${c.value}`} size="small" label={c.label} isSelected={c.value === category} onClickTab={() => setCategory(c.value)} />
                ))}
              </TabsContainer>
              <Paragraph role="status" tone="secondary" size="body2" measure="none">Showing {inCategory(category).length} of {projects.length}</Paragraph>
            </Stack>
            {categories.map((c) => (
              <TabPanel key={c.value} id={`work-index-grid-panel-${c.value}`} labelledBy={`work-index-grid-tab-${c.value}`} selected={c.value === category}>
                {/* Three across from lg, two from sm, one on a phone. Every picture is cropped to 4:3, so the rows line up.
                    Each card is one link named by its title, so the picture passes alt="". */}
                <CardGrid columns={3}>
                  {inCategory(c.value).map((p) => (
                    <Card
                      key={p.id}
                      look="open"
                      href={`#${p.id}`}
                      picture={<Image src={p.src} alt="" width={800} height={600} />}
                      pictureRatio={4 / 3}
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
