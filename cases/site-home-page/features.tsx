'use client';
import PageShell from '../../components/pageShell';
import SiteHeader from '../../components/siteHeader';
import SiteSection from '../../components/siteSection';
import SiteFooter from '../../components/siteFooter';
import Hero from '../../components/hero';
import SectionIntro from '../../components/sectionIntro';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import Surface from '../../components/surface';
import CopyField from '../../components/copyField';
import PlanGrid from '../../components/planGrid';
import Closing from '../../components/closing';
import Button from '../../components/button';
import Tag from '../../components/tag';
import Figure from '../../components/figure';
import Image from '../../components/image';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import { formatMoney } from '../../components/formatNumber';
import { Stack } from '../../components/layout';

// Stand-ins for pictures of the product. A real page passes screenshots.
const picture = (shapes: string, fill: string, w = 480, h = 270) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}'%3E%3Crect width='${w}' height='${h}' fill='%23${fill}'/%3E${shapes}%3C/svg%3E`;
const box = (x: number, y: number, w: number, h: number, fill: string) =>
  `%3Crect x='${x}' y='${y}' width='${w}' height='${h}' rx='10' fill='%23${fill}'/%3E`;

const appPicture = picture(box(0, 0, 170, 480, 'dfe7ef') + box(200, 80, 300, 44, 'ffffff') + box(260, 148, 340, 44, '2f6b4f') + box(200, 216, 260, 44, 'ffffff'), 'eef2f6', 640, 480);

// Two features come with the paid plan, and say so with a 'Pro' tag.
const features = [
  { title: 'Channels', body: 'A channel for each subject, open to the whole team.', src: picture(box(30, 30, 110, 210, 'dfe7ef') + box(160, 40, 200, 34, 'ffffff') + box(220, 92, 220, 34, '2f6b4f'), 'eef2f6'), alt: 'A channel with messages and a list of channels beside it' },
  { title: 'Task threads', body: 'Every task keeps its own replies.', src: picture(box(110, 40, 260, 44, 'ffffff') + box(110, 104, 260, 44, 'ffffff') + box(110, 168, 260, 44, 'ffffff'), 'e6efe9'), alt: 'A list of three tasks' },
  { title: 'Notes', body: 'Notes and decisions the whole team can search.', src: picture(box(140, 30, 200, 210, 'ffffff') + box(164, 60, 110, 12, 'aab8c6'), 'efe9df'), alt: 'A note with a title and a line' },
  { title: 'Agent answers', body: 'Ask a question and see where the answer came from.', pro: true, src: picture(box(40, 36, 240, 40, 'ffffff') + box(180, 96, 260, 56, '2f6b4f') + box(40, 172, 300, 56, 'ffffff'), 'e6efe9'), alt: 'A question, an answer and the note it came from' },
  { title: 'Files', body: 'Keep a file next to the talk about it.', src: picture(box(60, 50, 100, 130, 'ffffff') + box(190, 50, 100, 130, 'ffffff') + box(320, 50, 100, 130, 'dfe7ef'), 'eef2f6'), alt: 'Three files side by side' },
  { title: 'Reports', body: 'See each week what got done and what is late.', pro: true, src: picture(box(80, 150, 50, 80, '2f6b4f') + box(160, 110, 50, 120, '2f6b4f') + box(240, 70, 50, 160, '2f6b4f'), 'efe9df'), alt: 'A bar chart of three weeks' },
];

const plans = [
  { id: 'free', name: 'Free', price: formatMoney(0), period: 'per month', includes: ['3 members', 'Channels, tasks and notes', '1 GB of storage'] },
  { id: 'pro', name: 'Pro', price: formatMoney(8), period: 'per member per month', includes: ['Unlimited members', 'Agent answers', 'Weekly reports', '50 GB of storage'] },
];

const columns = [
  { title: 'Product', links: [{ label: 'Features', href: '#features' }, { label: 'Pricing', href: '#pricing' }, { label: 'Changelog', href: '#changelog' }] },
  { title: 'Company', links: [{ label: 'About', href: '#about' }, { label: 'Contact', href: '#contact' }] },
  { title: 'Legal', links: [{ label: 'Terms', href: '#terms' }, { label: 'Privacy', href: '#privacy' }] },
];

export default function SiteHomePageFeatures() {
  return (
    <>
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={[{ label: 'Features', href: '#features-list' }, { label: 'Pricing', href: '#features-pricing' }]}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        surface="glass"
        mainId="features-main"
      />
      <PageShell sections id="features-main" tabIndex={-1}>
        <SiteSection>
          <Hero
            layout="centered"
            pill={{ label: 'New: weekly reports', href: '#reports' }}
            title="Everything your team does, in one app"
            lede="Channels, tasks, notes and files, with an agent that reads them all."
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
            note="Start on Free with 3 members. No card needed."
            media={
              <Figure crop={4 / 3}>
                <Image src={appPicture} alt="The Acme workspace: a list of channels beside a conversation" width={640} height={480} />
              </Figure>
            }
          />
        </SiteSection>
        <SiteSection id="features-list">
          <Stack gap="xxlarge">
            <SectionIntro id="features-list-title" name="Features" statement="Everything your team needs to stay on the same page." />
            {/* Hairlines between the cards. 'Pro' sits beside the title of a paid feature. */}
            <CardGrid columns={3} ruled>
              {features.map((f) => (
                <Card
                  key={f.title}
                  look="open"
                  picture={<Image src={f.src} alt={f.alt} width={480} height={270} />}
                  pictureRatio={16 / 9}
                  title={f.title}
                  tag={f.pro ? <Tag variant="contained" size="small" label="Pro" /> : undefined}
                  body={f.body}
                />
              ))}
            </CardGrid>
          </Stack>
        </SiteSection>
        <SiteSection>
          {/* The setup sits in one card: the words, the address to copy and a link to the guide. */}
          <Surface padding="xlarge">
            <Stack gap="xlarge">
              <SectionIntro id="features-setup" name="For your agent" statement="Connect your own agent in a minute." />
              <CopyField id="features-setup-field" label="Server address" value="https://acme.example/mcp" mono />
              <Paragraph measure="none">
                <Link href="#docs-agents">Setup Guide</Link>
              </Paragraph>
            </Stack>
          </Surface>
        </SiteSection>
        <SiteSection id="features-pricing">
          <Stack gap="xxlarge">
            <SectionIntro id="features-pricing-title" name="Pricing" statement="Free for small teams. Pro when you need more." />
            <PlanGrid
              layout="boxes"
              highlight="border"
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
        <SiteSection>
          <Closing
            layout="centered"
            title="Bring your team to Acme"
            lede="Start on Free, and move to Pro when you need the agent."
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
            note="No card needed."
          />
        </SiteSection>
      </PageShell>
      <SiteFooter brand={{ href: '#top', name: 'Acme' }} columns={columns} legal="© 2026 Acme. All rights reserved." brandBeside />
    </>
  );
}
