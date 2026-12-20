# Site home page

The home page of a product site says what the product is, shows it, and asks for one thing.

For: a marketing site

## Do

- Put one `SiteHeader` above the page, then a `PageShell` with `sections`, then one `SiteFooter`.
- Put each section of the page in its own `SiteSection`.
- Give the page one h1: the `Hero` title. Start every other section with a `SectionIntro` or a `Closing`, so each has an h2.
- Ask for one main action, in the same words in the header, the hero and the closing: 'Sign Up'.
- Give the page at most one part that moves content by itself, such as `CardStrip` or a timed demo. Glow, tone turn, fade and roll are decoration or follow the scroll. With reduced motion, glow, fade and roll stop, and a tone turn changes at once.
- Use `toneTurn` and `fadeUnderHeader` on a later section, not on the first one under the header.
- With `followTone` on the header and a dark first section (`tone="inverse"`), give that section `underHeader`. Without it the bar sits over the page above the section, so at the top it reads the page tone.
- Keep one frame for the page: panels with open sections, open sections only, or `frame="rails"` on every section.
- Use made-up names and pictures in an example. A real page shows its own product.

## Don't

- Do not name a real product or customer in an example page.
- Do not add a second part that moves by itself with no 'Pause'.
- Do not put a second h1 or a second `SiteHeader` on the page.
- Do not turn or fade the first section under the header.

## Option: Panels on a page that turns

Use when: One product told in a few calm sections, with a dark turn in the middle.

Uses: `Accordion`, `Button`, `Card`, `CardGrid`, `Closing`, `Cluster`, `Grid`, `Hero`, `Image`, `Line`, `Link`, `LinkRows`, `PageShell`, `Paragraph`, `Quote`, `SectionIntro`, `SiteFooter`, `SiteHeader`, `SiteSection`, `Stack`, `Tag`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import SiteSection from 'oneslash-design-system/components/siteSection';
import SiteFooter from 'oneslash-design-system/components/siteFooter';
import Hero from 'oneslash-design-system/components/hero';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import LinkRows from 'oneslash-design-system/components/linkRows';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import Image from 'oneslash-design-system/components/image';
import Tag from 'oneslash-design-system/components/tag';
import Quote from 'oneslash-design-system/components/quote';
import Line from 'oneslash-design-system/components/line';
import Accordion from 'oneslash-design-system/components/accordion';
import Closing from 'oneslash-design-system/components/closing';
import Button from 'oneslash-design-system/components/button';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import { Cluster, Grid, Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: The app first, then it at work

Use when: A product people try in minutes, and the page shows it working.

Uses: `Accordion`, `Button`, `Card`, `CardGrid`, `CardStrip`, `Closing`, `Cluster`, `CopyField`, `Figure`, `Grid`, `Hero`, `Image`, `Link`, `LogoRow`, `Message`, `PageShell`, `Paragraph`, `PlanGrid`, `SectionIntro`, `SiteFooter`, `SiteHeader`, `SiteSection`, `SourceCard`, `Stack`, `StepList`, `Surface`, `Tag`, `TimeStamp`, `UserImage`, `formatMoney`, `useReducedMotion`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, Bot, Calendar, FileText, Flag, ListChecks, MessageSquare, Sparkles, User } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import SiteSection from 'oneslash-design-system/components/siteSection';
import SiteFooter from 'oneslash-design-system/components/siteFooter';
import Hero from 'oneslash-design-system/components/hero';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import LogoRow from 'oneslash-design-system/components/logoRow';
import CardStrip from 'oneslash-design-system/components/cardStrip';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import CopyField from 'oneslash-design-system/components/copyField';
import PlanGrid from 'oneslash-design-system/components/planGrid';
import Accordion from 'oneslash-design-system/components/accordion';
import Closing from 'oneslash-design-system/components/closing';
import Surface from 'oneslash-design-system/components/surface';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import StepList from 'oneslash-design-system/components/stepList';
import SourceCard from 'oneslash-design-system/components/sourceCard';
import Button from 'oneslash-design-system/components/button';
import Tag from 'oneslash-design-system/components/tag';
import Figure from 'oneslash-design-system/components/figure';
import Image from 'oneslash-design-system/components/image';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import useReducedMotion from 'oneslash-design-system/components/useReducedMotion';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Cluster, Grid, Stack } from 'oneslash-design-system/components/layout';

// A stand-in for a picture of the product. A real page passes a screenshot.
const appPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'%3E%3Crect width='640' height='480' fill='%23eef2f6'/%3E%3Crect width='170' height='480' fill='%23dfe7ef'/%3E%3Crect x='20' y='28' width='90' height='12' rx='6' fill='%23aab8c6'/%3E%3Crect x='20' y='72' width='120' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='200' y='80' width='300' height='44' rx='10' fill='%23ffffff'/%3E%3Crect x='260' y='148' width='340' height='44' rx='10' fill='%232f6b4f'/%3E%3Crect x='200' y='216' width='260' height='44' rx='10' fill='%23ffffff'/%3E%3C/svg%3E";

// Made-up marks for made-up tools, all in one color and one size.
const shapes = [
  "%3Ccircle cx='12' cy='12' r='9'/%3E",
  "%3Crect x='4' y='4' width='16' height='16' rx='3'/%3E",
  "%3Cpath d='M12 3 22 21H2Z'/%3E",
  "%3Cpath d='M12 2 22 12 12 22 2 12Z'/%3E",
  "%3Cpath d='M12 2 21 8V16L12 22 3 16V8Z'/%3E",
];
const mark = (i: number) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='%236b7a8c'%3E${shapes[i]}%3C/svg%3E`;
const tools = ['Velloway', 'Paperline', 'Harbor Mail', 'Fernway', 'Quillbase'];

const strip = [
  { icon: ListChecks, title: 'One plan for every team', body: 'Every team sees the same plan, and what changed since yesterday.' },
  { icon: User, title: 'Every task has one owner', body: 'The name and the date sit under each task.' },
  { icon: FileText, title: 'Notes beside the work', body: 'Meeting notes link to the tasks they talk about.' },
  { icon: Flag, title: 'See where each plan stands', body: 'A tag on each plan shows if it is on track, late or done.' },
  { icon: Sparkles, title: 'An agent that knows the plan', body: 'Ask what is late and get an answer with links.' },
  { icon: Calendar, title: 'The week at a glance', body: 'Every Friday, a short note of what moved and what is still open.' },
] as const;

// A copy of the case 'Product demo', option prompts: the same limits and timings (a test keeps them the same).
// Each question is at most 28 characters and each reply at most 220, so a reply is typed out within 5 seconds.
export const prompts = [
  {
    question: 'When does pricing go live?',
    step: 'Read the launch plan',
    reply: 'The new pricing page goes live on Nov 20, 2026. Ben moved it two days to finish the plan table.',
    sources: [
      { icon: BookOpen, title: 'Launch plan', meta: 'Docs · Nov 14, 2026' },
      { icon: MessageSquare, title: 'Pricing page date', meta: '#launch · Nov 15, 2026' },
    ],
  },
  {
    question: 'Who owns the launch email?',
    step: 'Read the task list',
    reply: 'Mia Chen owns the launch email. She sends the draft to Dana on Nov 18, and it goes out with the pricing page.',
    sources: [
      { icon: BookOpen, title: 'Launch tasks', meta: 'Docs · Nov 12, 2026' },
      { icon: MessageSquare, title: 'Email draft', meta: '#launch · Nov 16, 2026' },
    ],
  },
];
const agentName = 'Acme Agent';
const askedAt = new Date('2026-11-16T14:30:00Z');
const repliedAt = new Date('2026-11-16T14:31:00Z');
const thinkingAt = 700;
const toolAt = 1700;
const replyAt = 2600;
const typeEvery = 18;
const typeChars = 2;
type Phase = 'asked' | 'thinking' | 'tool' | 'typing' | 'done';

const plans = [
  { id: 'free', name: 'Free', price: formatMoney(0), period: 'per month', includes: ['3 members', '50 AI agent responses a month', '1 GB of storage'] },
  { id: 'pro', name: 'Pro', price: formatMoney(8), period: 'per member per month', includes: ['Unlimited members', '1,000 AI agent responses a month', '50 GB of storage'] },
  { id: 'business', name: 'Business', price: formatMoney(16), period: 'per member per month', includes: ['Unlimited members', '10,000 AI agent responses a month', 'Priority support'] },
];

const questions = [
  { id: 'members', title: 'Who can join a workspace?', content: 'Anyone you invite by email. A workspace on Free holds 3 members, and Pro and Business have no limit.' },
  { id: 'agent', title: 'What does the agent read?', content: 'Only what your workspace shares. It links each source it used, so you can check the answer.' },
  { id: 'cancel', title: 'What happens when I cancel?', content: 'The workspace stays on its plan until the end of the period you paid for. Then it moves to Free.' },
];

export default function SiteHomePageProductFirst() {
  // The demo shows the first answer whole and plays only when a question is pressed. With reduced motion it shows the answer at once.
  const reducedMotion = useReducedMotion();
  const [at, setAt] = useState(0);
  const [phase, setPhase] = useState<Phase>('done');
  const [typed, setTyped] = useState(prompts[0].reply.length);
  const steps = useRef<ReturnType<typeof setTimeout>[]>([]);
  const typing = useRef<ReturnType<typeof setInterval>>();

  function stopTimers() {
    steps.current.forEach(clearTimeout);
    steps.current = [];
    clearInterval(typing.current);
  }

  useEffect(() => stopTimers, []);

  function ask(i: number) {
    stopTimers();
    const { reply } = prompts[i];
    setAt(i);
    if (reducedMotion) {
      setPhase('done');
      setTyped(reply.length);
      return;
    }
    setPhase('asked');
    setTyped(0);
    const later = (ms: number, run: () => void) => steps.current.push(setTimeout(run, ms));
    later(thinkingAt, () => setPhase('thinking'));
    later(toolAt, () => setPhase('tool'));
    later(replyAt, () => {
      setPhase('typing');
      let count = 0;
      typing.current = setInterval(() => {
        count = Math.min(count + typeChars, reply.length);
        setTyped(count);
        if (count === reply.length) {
          clearInterval(typing.current);
          setPhase('done');
        }
      }, typeEvery);
    });
  }

  const prompt = prompts[at];
  const replying = phase === 'typing' || phase === 'done';

  return (
    <>
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={[{ label: 'Features', href: '#product-first-features' }, { label: 'Pricing', href: '#product-first-pricing' }]}
        actions={<Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in" />}
        phoneAction={<Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
        surface="glass"
        mainId="product-first-main"
      />
      <PageShell sections id="product-first-main" tabIndex={-1}>
        {/* The app comes right after the words, under the turning rings. */}
        <SiteSection glow="rings">
          <Hero
            layout="centered"
            title="Your team and its agent, together"
            lede="Plan the work in threads, keep notes the whole team can search, and ask the agent when you need an answer."
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
            note="Start on Free with 3 members. No card needed."
            media={
              <Figure crop={4 / 3}>
                <Image src={appPicture} alt="The Acme workspace: a list of channels beside a conversation with the agent" width={640} height={480} />
              </Figure>
            }
          />
        </SiteSection>
        <SiteSection>
          <Stack gap="xlarge">
            <SectionIntro id="product-first-works-with" name="Works with" />
            <LogoRow layout="wrap" items={tools.map((name, i) => ({ name, logo: <Image src={mark(i)} alt="" width={28} height={28} /> }))} />
          </Stack>
        </SiteSection>
        <SiteSection>
          <SectionIntro id="product-first-problem" name="The problem" statement="Work gets lost between the talk and the task." quiet="Acme keeps them in one place." />
        </SiteSection>
        {/* The one part of the page that moves by itself. Its 'Pause' Button comes first, and it holds on hover and focus. */}
        <SiteSection id="product-first-features">
          <Stack gap="xxlarge">
            <SectionIntro id="product-first-features-title" name="Features" statement="What Acme does for a team." />
            <CardStrip aria-label="What Acme does">
              {strip.map((c) => (
                <Card key={c.title} icon={c.icon} title={c.title} body={c.body} />
              ))}
            </CardStrip>
          </Stack>
        </SiteSection>
        {/* The demo plays only when a question is pressed, and for less than 5 seconds. So it needs no 'Pause'. */}
        <SiteSection>
          <Stack gap="xxlarge">
            <SectionIntro id="product-first-demo" name="Ask the agent" statement="Pick a question and see how Acme Agent answers it, with its sources." />
            <Stack gap="large">
              {/* The tag wraps with the questions, so on a phone it lines up with them. */}
              <Cluster>
                {prompts.map((p, i) => (
                  <Button key={p.question} size="large" type="tertiary" state="enabled" decoIcon={MessageSquare} label={p.question} onClickButton={() => ask(i)} />
                ))}
                <Tag variant="textOnly" size="small" label="Example" />
              </Cluster>
              <Surface padding="medium">
                <Stack gap="small">
                  <Message
                    aria-label="Dana Lee"
                    avatar={<UserImage userHandle="Dana Lee" decorative />}
                    name="Dana Lee"
                    meta={<TimeStamp createdAt={askedAt} dateFormat="absolute" data="time" />}
                  >
                    <Paragraph measure="none">{prompt.question}</Paragraph>
                  </Message>
                  {phase !== 'asked' && (
                    <Message
                      aria-label={`${agentName}, agent`}
                      avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
                      name={agentName}
                      meta={
                        <>
                          <Tag variant="contained" size="small" label="Agent" />
                          <TimeStamp createdAt={repliedAt} dateFormat="absolute" data="time" />
                        </>
                      }
                      footer={
                        phase === 'done' ? (
                          <Grid columns={2} gap="medium">
                            {prompt.sources.map((s) => (
                              <SourceCard key={s.title} icon={s.icon} title={s.title} meta={s.meta} />
                            ))}
                          </Grid>
                        ) : undefined
                      }
                    >
                      {phase === 'thinking' ? (
                        <Paragraph size="caption" tone="secondary" measure="none">Thinking</Paragraph>
                      ) : (
                        <Stack gap="medium">
                          <StepList aria-label="Acme Agent's steps" steps={[{ label: prompt.step, status: replying ? 'done' : 'running' }]} />
                          {replying && <Paragraph measure="none">{prompt.reply.slice(0, typed)}</Paragraph>}
                        </Stack>
                      )}
                    </Message>
                  )}
                </Stack>
              </Surface>
            </Stack>
          </Stack>
        </SiteSection>
        <SiteSection>
          <Stack gap="xlarge">
            <SectionIntro id="product-first-setup" name="For your agent" statement="Your own agent can search and read your Acme workspace." />
            <CopyField id="product-first-setup-field" label="Server address" value="https://acme.example/mcp" mono />
            <CardGrid columns={3}>
              <Card number={1} title="Copy the address" body="Copy the server address above. Anyone may see it." />
              <Card number={2} title="Add it to your agent" body="Open the settings of your agent, choose Add server and paste the address." />
              <Card number={3} title="Log in to Acme" body="Your agent asks you to log in when it connects. Choose Allow." />
            </CardGrid>
            <Paragraph measure="none">
              <Link href="#docs-agents">Setup Guide</Link>
            </Paragraph>
          </Stack>
        </SiteSection>
        <SiteSection id="product-first-pricing">
          <Stack gap="xxlarge">
            <SectionIntro id="product-first-pricing-title" name="Pricing" statement="Pick the plan that fits your team." />
            <PlanGrid
              layout="columns"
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
          <Stack gap="xxlarge">
            <SectionIntro id="product-first-questions" name="Common questions" statement="What people ask before they sign up." />
            <Accordion
              id="product-first-questions-list"
              headingLevel={3}
              items={questions.map((q) => ({ id: q.id, title: q.title, content: <Paragraph tone="secondary" measure="none">{q.content}</Paragraph> }))}
            />
          </Stack>
        </SiteSection>
      </PageShell>
      <SiteFooter
        closing={
          <Closing
            layout="centered"
            title="Bring your team and its agent together"
            lede="Start on Free with 3 members, and add people when you need them."
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />}
          />
        }
        brand={{ href: '#top', name: 'Acme' }}
        links={[{ label: 'Pricing', href: '#pricing' }, { label: 'Docs', href: '#docs' }, { label: 'Privacy', href: '#privacy' }, { label: 'Terms', href: '#terms' }]}
        legal="© 2026 Acme. All rights reserved."
      />
    </>
  );
}
```

## Option: Many features, some paid

Use when: A product with many features, where some come with a paid plan.

Uses: `Button`, `Card`, `CardGrid`, `Closing`, `CopyField`, `Figure`, `Hero`, `Image`, `Link`, `PageShell`, `Paragraph`, `PlanGrid`, `SectionIntro`, `SiteFooter`, `SiteHeader`, `SiteSection`, `Stack`, `Surface`, `Tag`, `formatMoney`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import SiteSection from 'oneslash-design-system/components/siteSection';
import SiteFooter from 'oneslash-design-system/components/siteFooter';
import Hero from 'oneslash-design-system/components/hero';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import Surface from 'oneslash-design-system/components/surface';
import CopyField from 'oneslash-design-system/components/copyField';
import PlanGrid from 'oneslash-design-system/components/planGrid';
import Closing from 'oneslash-design-system/components/closing';
import Button from 'oneslash-design-system/components/button';
import Tag from 'oneslash-design-system/components/tag';
import Figure from 'oneslash-design-system/components/figure';
import Image from 'oneslash-design-system/components/image';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Link from 'oneslash-design-system/components/link';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Stack } from 'oneslash-design-system/components/layout';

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
```

## Option: A ruled page

Use when: A tool for builders, where hairlines and plain boxes fit the brand.

Uses: `Button`, `Card`, `CardGrid`, `Closing`, `Hero`, `Image`, `LogoRow`, `MediaRow`, `MediaRows`, `PageShell`, `PlanGrid`, `SectionIntro`, `SiteFooter`, `SiteHeader`, `SiteSection`, `Stack`, `Tag`, `formatMoney`

```tsx
'use client';
import { Bell, GitBranch, ShieldCheck, Terminal, Timer } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import SiteSection from 'oneslash-design-system/components/siteSection';
import SiteFooter from 'oneslash-design-system/components/siteFooter';
import Hero from 'oneslash-design-system/components/hero';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import LogoRow from 'oneslash-design-system/components/logoRow';
import Card from 'oneslash-design-system/components/card';
import CardGrid from 'oneslash-design-system/components/cardGrid';
import MediaRow, { MediaRows } from 'oneslash-design-system/components/mediaRow';
import PlanGrid from 'oneslash-design-system/components/planGrid';
import Closing from 'oneslash-design-system/components/closing';
import Button from 'oneslash-design-system/components/button';
import Tag from 'oneslash-design-system/components/tag';
import Image from 'oneslash-design-system/components/image';
import { formatMoney } from 'oneslash-design-system/components/formatNumber';
import { Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple and Android an app has no home page. Its store page does this job: a name, a short line, and screenshots in order.
