'use client';
import { Bell, GitBranch, ShieldCheck, Terminal, Timer } from 'lucide-react';
import PageShell from '../../components/pageShell';
import SiteHeader from '../../components/siteHeader';
import SiteSection from '../../components/siteSection';
import SiteFooter from '../../components/siteFooter';
import Hero from '../../components/hero';
import SectionIntro from '../../components/sectionIntro';
import LogoRow from '../../components/logoRow';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import MediaRow, { MediaRows } from '../../components/mediaRow';
import PlanGrid from '../../components/planGrid';
import Closing from '../../components/closing';
import Button from '../../components/button';
import Tag from '../../components/tag';
import Image from '../../components/image';
import { formatMoney } from '../../components/formatNumber';
import { Stack } from '../../components/layout';

// Made-up marks for made-up tools, all in one color and one size.
const shapes = [
  "%3Ccircle cx='12' cy='12' r='9'/%3E",
  "%3Crect x='4' y='4' width='16' height='16' rx='3'/%3E",
  "%3Cpath d='M12 3 22 21H2Z'/%3E",
  "%3Cpath d='M12 2 22 12 12 22 2 12Z'/%3E",
  "%3Cpath d='M12 2 21 8V16L12 22 3 16V8Z'/%3E",
  "%3Cpath d='M3 4h18v6H3zM3 14h18v6H3z'/%3E",
];
const mark = (i: number) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%236b7a8c'%3E${shapes[i]}%3C/svg%3E`;
const tools = ['Velloway', 'Paperline', 'Harbor Mail', 'Fernway', 'Quillbase', 'Tallow'];

// Stand-ins for pictures of the product. A real page passes screenshots.
const picture = (shapes: string, fill: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 480 320'%3E%3Crect width='480' height='320' fill='%23${fill}'/%3E${shapes}%3C/svg%3E`;
const box = (x: number, y: number, w: number, h: number, fill: string) =>
  `%3Crect x='${x}' y='${y}' width='${w}' height='${h}' rx='10' fill='%23${fill}'/%3E`;

const plans = [
  { id: 'free', name: 'Free', price: formatMoney(0), period: 'per month', includes: ['1 project', '3 builds a day', 'Community help'] },
  { id: 'pro', name: 'Pro', price: formatMoney(12), period: 'per member per month', includes: ['Unlimited projects', 'Unlimited builds', 'Build logs for 90 days', 'Email help'] },
];

export default function SiteHomePageRails() {
  return (
    <>
      <SiteHeader
        brand={{ href: '#top', name: 'Acme Build' }}
        links={[{ label: 'Docs', href: '#docs' }, { label: 'Pricing', href: '#rails-pricing' }]}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        mainId="rails-main"
      />
      {/* Every section has the rails frame, so one hairline runs down each side of the page and across each section's top. */}
      <PageShell sections id="rails-main" tabIndex={-1}>
        <SiteSection frame="rails" glow="soft">
          <Hero
            layout="centered"
            title="Build and ship from one place"
            lede="Acme Build runs your tests, builds your app and ships it, with one log for each step."
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
            note="Free for one project. No card needed."
          />
        </SiteSection>
        <SiteSection frame="rails">
          <Stack gap="xlarge">
            <SectionIntro id="rails-works-with" layout="centered" name="Works with" />
            <LogoRow layout="ruled" items={tools.map((name, i) => ({ name, logo: <Image src={mark(i)} alt="" width={28} height={28} /> }))} />
          </Stack>
        </SiteSection>
        {/* Two ruled grids, three across then two across, make a plain bento of boxes split by hairlines. */}
        <SiteSection frame="rails">
          <Stack gap="xxlarge">
            <SectionIntro id="rails-features" name="Features" statement="The parts of a build you look at every day." />
            <CardGrid columns={3} ruled>
              <Card look="open" icon={Terminal} title="One log per step" body="Each step of a build has its own log, so you find the error fast." />
              <Card look="open" icon={GitBranch} title="A build for each branch" body="Every branch gets its own build and its own link to try it." />
              <Card look="open" icon={Timer} title="Fast by default" body="Steps that did not change are kept from the last build." />
            </CardGrid>
            <CardGrid columns={2} ruled>
              <Card look="open" icon={ShieldCheck} title="Keys stay secret" body="A key is never shown in a log, and only the steps that need it can read it." />
              <Card look="open" icon={Bell} title="Hear when it breaks" body="A message goes to the person who changed the code, and to no one else." />
            </CardGrid>
          </Stack>
        </SiteSection>
        <SiteSection frame="rails">
          <MediaRows alternate>
            <MediaRow
              title="See every build at once"
              body="One list shows what is running, what passed and what failed, with the newest first."
              media={<Image src={picture(box(40, 40, 400, 44, 'ffffff') + box(40, 104, 400, 44, 'ffffff') + box(40, 168, 400, 44, 'e9d6d6'), 'eef2f6')} alt="A list of three builds, the last one failed" width={480} height={320} />}
            />
            <MediaRow
              title="Ship with one press"
              body="When a build passes, press Ship. Acme Build sends it out and keeps the one before, in case you need it back."
              media={<Image src={picture(box(140, 120, 200, 80, '2f6b4f'), 'e6efe9')} alt="A Ship button on a passed build" width={480} height={320} />}
            />
          </MediaRows>
        </SiteSection>
        <SiteSection frame="rails" id="rails-pricing">
          <Stack gap="xxlarge">
            <SectionIntro id="rails-pricing-title" name="Pricing" statement="Free for one project. Pro for the rest." />
            <PlanGrid
              layout="boxes"
              plans={plans.map((p) => ({
                id: p.id,
                name: p.name,
                price: p.price,
                period: p.period,
                features: p.includes,
                highlight: p.id === 'pro',
                tag: p.id === 'pro' ? <Tag variant="contained" size="small" label="Most popular" /> : undefined,
                action: (
                  <Button size="medium" type={p.id === 'pro' ? 'primary' : 'secondary'} state="enabled" label={`Sign Up for ${p.name}`} href={`#sign-up-${p.id}`} fullWidth />
                ),
              }))}
            />
          </Stack>
        </SiteSection>
        <SiteSection frame="rails" glow="soft">
          <Closing
            layout="centered"
            title="Ship your next build with Acme Build"
            lede="Connect a project and run its first build in a few minutes."
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
          />
        </SiteSection>
      </PageShell>
      {/* One row of links, then the legal line. */}
      <SiteFooter
        brand={{ href: '#top', name: 'Acme Build' }}
        links={[{ label: 'Docs', href: '#docs' }, { label: 'Pricing', href: '#pricing' }, { label: 'Status', href: '#status' }, { label: 'Privacy', href: '#privacy' }]}
        legal="© 2026 Acme Build. All rights reserved."
      />
    </>
  );
}
