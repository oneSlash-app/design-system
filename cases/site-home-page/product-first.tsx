'use client';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, Bot, Calendar, FileText, Flag, ListChecks, MessageSquare, Sparkles, User } from 'lucide-react';
import PageShell from '../../components/pageShell';
import SiteHeader from '../../components/siteHeader';
import SiteSection from '../../components/siteSection';
import SiteFooter from '../../components/siteFooter';
import Hero from '../../components/hero';
import SectionIntro from '../../components/sectionIntro';
import LogoRow from '../../components/logoRow';
import CardStrip from '../../components/cardStrip';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import CopyField from '../../components/copyField';
import PlanGrid from '../../components/planGrid';
import Accordion from '../../components/accordion';
import Closing from '../../components/closing';
import Surface from '../../components/surface';
import Message from '../../components/message';
import UserImage from '../../components/userImage';
import TimeStamp from '../../components/timeStamp';
import StepList from '../../components/stepList';
import SourceCard from '../../components/sourceCard';
import Button from '../../components/button';
import Tag from '../../components/tag';
import Figure from '../../components/figure';
import Image from '../../components/image';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import useReducedMotion from '../../components/useReducedMotion';
import { formatMoney } from '../../components/formatNumber';
import { Cluster, Grid, Stack } from '../../components/layout';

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
