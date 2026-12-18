'use client';
import PageShell from '../../components/pageShell';
import SiteHeader from '../../components/siteHeader';
import SiteSection from '../../components/siteSection';
import SiteFooter from '../../components/siteFooter';
import Hero from '../../components/hero';
import SectionIntro from '../../components/sectionIntro';
import LinkRows from '../../components/linkRows';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import Image from '../../components/image';
import Tag from '../../components/tag';
import Quote from '../../components/quote';
import Line from '../../components/line';
import Accordion from '../../components/accordion';
import Closing from '../../components/closing';
import Button from '../../components/button';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import { Cluster, Grid, Stack } from '../../components/layout';

// Stand-ins for a picture of each product, tall (4:5) or wide (5:4). A real page passes screenshots.
const tall = (fill: string, ink: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500'%3E%3Crect width='400' height='500' fill='%23${fill}'/%3E%3Crect x='110' y='90' width='180' height='320' rx='24' fill='%23ffffff'/%3E%3Crect x='136' y='130' width='100' height='12' rx='6' fill='%23${ink}'/%3E%3Crect x='136' y='166' width='128' height='10' rx='5' fill='%23dfe7ef'/%3E%3C/svg%3E`;
const wide = (fill: string, ink: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 500 400'%3E%3Crect width='500' height='400' fill='%23${fill}'/%3E%3Crect x='70' y='90' width='360' height='220' rx='16' fill='%23ffffff'/%3E%3Crect x='96' y='120' width='140' height='12' rx='6' fill='%23${ink}'/%3E%3Crect x='96' y='156' width='300' height='10' rx='5' fill='%23dfe7ef'/%3E%3C/svg%3E`;

const products = [
  { name: 'Acme Notes', kind: 'Notes app', line: 'Write a thing down once and find it again.', href: '#notes', src: tall('efe9df', 'aab8c6'), ratio: 4 / 5 },
  { name: 'Acme Tasks', kind: 'Task app', line: 'A short list for today, and a long one for later.', href: '#tasks', src: wide('e6efe9', '2f6b4f'), ratio: 5 / 4 },
  { name: 'Acme Calendar', kind: 'Calendar', line: "Your week and your team's, side by side.", href: '#calendar', src: wide('eef2f6', 'aab8c6'), ratio: 5 / 4 },
  { name: 'Acme Forms', kind: 'Forms', line: 'Ask a question and get the answers in one table.', href: '#forms', src: tall('e6efe9', '2f6b4f'), ratio: 4 / 5 },
];

// Made-up customers. A real page shows the customer's own words, with their yes.
const quotes = [
  { name: 'Mia Park', role: 'Head of Support', company: 'Harbor Studio', words: 'We stopped holding a status meeting. Everyone reads the channel on Monday and knows where each task stands.' },
  { name: 'Leo Grant', role: 'Engineering Manager', company: 'Tindrel Labs', words: 'A new engineer searched our notes on day one and found why we chose the queue we use.' },
  { name: 'Ana Silva', role: 'Founder', company: 'Cedar Works', words: 'I ask the agent a question and it links the message it used. I can check the answer in one click.' },
];

const questions = [
  { id: 'members', title: 'Who can join a workspace?', content: 'Anyone you invite by email. A workspace on Free holds 3 members, and Pro has no limit.' },
  { id: 'cancel', title: 'What happens when I cancel?', content: 'The workspace stays on its plan until the end of the period you paid for. Then it moves to Free. Nothing is deleted.' },
  { id: 'data', title: 'Where does my data live?', content: 'In one region you pick when you sign up. You can export all of it at any time.' },
];

const columns = [
  { title: 'Product', links: [{ label: 'Notes', href: '#notes' }, { label: 'Tasks', href: '#tasks' }, { label: 'Pricing', href: '#pricing' }] },
  { title: 'Company', links: [{ label: 'About', href: '#about' }, { label: 'Blog', href: '#blog' }, { label: 'Contact', href: '#contact' }] },
  { title: 'Legal', links: [{ label: 'Terms', href: '#terms' }, { label: 'Privacy', href: '#privacy' }] },
];

export default function SiteHomePagePanels() {
  return (
    <>
      {/* Clear over the hero panel at the top, glass once the page scrolls under it. It takes the tone of the section under it, and its links roll on hover and focus. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={[{ label: 'Products', href: '#panels-products' }, { label: 'Customers', href: '#panels-customers' }, { label: 'Questions', href: '#panels-questions' }]}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        surface="clear-until-scrolled"
        followTone
        linkMotion="roll"
        mainId="panels-main"
      />
      <PageShell sections id="panels-main" tabIndex={-1}>
        {/* The first section sits under the bar, so the bar shows the panel and its soft glow. Nothing turns or fades here. */}
        <SiteSection frame="panel" underHeader spacing="none" glow="soft">
          <Hero
            layout="left"
            height="window"
            titleSize="display"
            pill={{ label: 'New: Acme Forms', href: '#forms' }}
            title={['Tools for', 'calm teams']}
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
            foot={
              // A plain link, so it lines up with the credit when it wraps under it on a phone.
              <Cluster justify="between">
                <Paragraph tone="secondary" size="body2" measure="none">Made by Dana Lee and the Acme team</Paragraph>
                <Paragraph size="body2" measure="none">
                  <Link href="#panels-about">Scroll to About</Link>
                </Paragraph>
              </Cluster>
            }
          />
        </SiteSection>
        {/* The one section that turns dark as it comes up, with the bar. Its blocks blur away under the bar as they leave. */}
        <SiteSection id="panels-about" toneTurn fadeUnderHeader>
          <SectionIntro layout="beside" name="About Acme" statement="Four small apps that keep a team's work in one place.">
            <LinkRows
              aria-label="More about Acme"
              items={[
                { label: 'How the apps work together', href: '#together' },
                { label: 'Pricing', href: '#pricing' },
                { label: 'Read the changelog', href: '#changelog' },
              ]}
            />
          </SectionIntro>
        </SiteSection>
        <SiteSection>
          <Stack gap="xxlarge">
            <SectionIntro id="panels-why" name="Why Acme" statement="Work gets lost between the talk and the task." />
            {/* One accent card, and it is the only link in the row. */}
            <CardGrid columns={4}>
              <Card number={1} wordsAt="foot" title="Talk is spread out" body="Decisions sit in chat, mail and docs, and no one finds them later." />
              <Card number={2} wordsAt="foot" title="Tasks lose their reason" body="A task says what to do, but not why it was asked." />
              <Card number={3} wordsAt="foot" title="New people start from zero" body="They read old threads for a week to catch up." />
              <Card number={4} wordsAt="foot" accent title="See how Acme keeps them together" body="A short tour of one plan, from the first note to the last task." href="#tour" />
            </CardGrid>
          </Stack>
        </SiteSection>
        <SiteSection id="panels-products">
          <Stack gap="xxlarge">
            <SectionIntro id="panels-products-title" name="Products" statement="Each app does one thing well." />
            {/* Tall and wide tiles take turns, so the rows look staggered. Each tile is one link. */}
            <Grid columns={2} align="start">
              {products.map((p) => (
                <Card
                  key={p.name}
                  look="open"
                  href={p.href}
                  picture={<Image src={p.src} alt="" width={p.ratio > 1 ? 500 : 400} height={p.ratio > 1 ? 400 : 500} />}
                  pictureRatio={p.ratio}
                  title={p.name}
                  tag={<Tag variant="contained" size="small" label={p.kind} />}
                  body={p.line}
                />
              ))}
            </Grid>
          </Stack>
        </SiteSection>
        <SiteSection id="panels-customers">
          <Stack gap="xxlarge">
            <SectionIntro id="panels-customers-title" name="What customers say" statement="Three teams that moved their work into Acme." />
            <Grid columns={3} gap="xlarge" align="start">
              {quotes.map((q) => (
                <Stack key={q.name} gap="large">
                  <Line />
                  <Quote words={q.words} name={q.name} detail={[q.role, q.company]} />
                </Stack>
              ))}
            </Grid>
          </Stack>
        </SiteSection>
        <SiteSection id="panels-questions">
          <SectionIntro id="panels-questions-title" layout="beside" name="Common questions" statement="What people ask before they sign up.">
            <Accordion
              id="panels-questions-list"
              look="boxed"
              icon="plus"
              grow
              multiple={false}
              headingLevel={3}
              items={questions.map((q) => ({ id: q.id, title: q.title, content: <Paragraph tone="secondary" measure="none">{q.content}</Paragraph> }))}
            />
          </SectionIntro>
        </SiteSection>
      </PageShell>
      {/* The closing words open the footer, and the large name ends the page. */}
      <SiteFooter
        closing={
          <Closing
            layout="centered"
            title="Bring your team to Acme"
            lede="Start on Free with 3 members, and add people when you need them."
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
          />
        }
        brand={{ href: '#top', name: 'Acme' }}
        columns={columns}
        legal="© 2026 Acme. All rights reserved."
        linkMotion="roll"
        largeName
      />
    </>
  );
}
