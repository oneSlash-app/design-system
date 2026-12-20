# Product demo on a site

A page on the public site shows the product at work, so a visitor sees what it does before they sign up.

For: a marketing site

## Do

- Follow the rule 'A site promises only what the app does, in the app's words': show only the controls, labels and features the app has.
- Mark the demo as an example. Put a `Tag` 'Example' on every demo built from parts, and say it in the caption of a picture.
- Use made-up people and made-up work in the demo, never a real customer.
- Put a picture in a `Figure` with a caption that says what it shows. Give the `Image` an `alt` that says the same for a screen reader.
- Build a scripted demo from the real parts, such as `Message`, `StepList` and `SourceCard`, in a `Surface`. Then it looks like the app and changes with it.
- When the demo moves by itself, put one Button first, before the scenes and apart from them. It reads 'Pause' while the demo plays and 'Play' while it does not. This label says what a press does next, as 'Show Danger Zone' does. It is not a status, so it may change.
- Keep it the same Button when its label changes, so focus stays on it.
- In a scripted demo, let the visitor pick a scene with a `SegmentedControl`. Picking a scene pauses the demo.
- Start a scripted demo stopped, with 'Play', when the visitor asks for reduced motion. It plays only when they press 'Play'.
- Show each scene for at least 6 seconds, so a visitor can read it.
- Keep the demo out of live regions, so a screen reader is not read each scene as it changes.
- Stop the timers when the demo leaves the page.
- In a demo with questions, keep each question to 28 characters or fewer, so its Button is not cut on a phone. Keep each answer to 220 characters or fewer. Then it plays out within 5 seconds, so it needs no 'Pause'.
- Show the first question's answer whole when the page opens. Nothing plays until the visitor presses a question. With reduced motion the answer shows whole at once.
- In a picture of the app to click through, show only the areas the app has. Put them in `TabbedPanels` with `layout="side"`, and build each panel from the app's parts.
- Follow the rule 'Motion stops for a reader who asks, and anything that starts by itself can be paused' for anything that moves.

## Don't

- Do not pause the demo on hover only. A keyboard or touch visitor cannot hover.
- Do not rotate words in the page's h1.
- Do not show a control, a label or a plan the app does not have.
- Do not add a message box or other field a visitor might try to type into.

## Option: One picture

Use when: One picture of the product says enough.

Uses: `Figure`, `Image`, `PageSection`, `PageShell`, `SectionIntro`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Figure from 'oneslash-design-system/components/figure';
import Image from 'oneslash-design-system/components/image';
import { PageSection } from 'oneslash-design-system/components/layout';

// A stand-in for a screenshot of the app: a thread with a question, the agent's reply and two source cards.
// A real page passes a screenshot of the app as it is today, with made-up people and work in it.
const threadPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 400'%3E%3Crect width='640' height='400' fill='%23eef2f6'/%3E%3Crect width='150' height='400' fill='%23dfe7ef'/%3E%3Crect x='20' y='28' width='80' height='12' rx='6' fill='%23aab8c6'/%3E%3Crect x='20' y='68' width='100' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='20' y='94' width='90' height='10' rx='5' fill='%23c2cfdb'/%3E%3Ccircle cx='190' cy='52' r='12' fill='%23aab8c6'/%3E%3Crect x='212' y='44' width='120' height='10' rx='5' fill='%23aab8c6'/%3E%3Crect x='212' y='64' width='300' height='10' rx='5' fill='%23c2cfdb'/%3E%3Ccircle cx='190' cy='132' r='12' fill='%232f6b4f'/%3E%3Crect x='212' y='124' width='100' height='10' rx='5' fill='%232f6b4f'/%3E%3Crect x='212' y='144' width='360' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='212' y='164' width='280' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='212' y='192' width='170' height='48' rx='10' fill='%23ffffff'/%3E%3Crect x='392' y='192' width='170' height='48' rx='10' fill='%23ffffff'/%3E%3Crect x='170' y='336' width='440' height='40' rx='10' fill='%23ffffff'/%3E%3C/svg%3E";

export default function ProductDemoStill() {
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="product-demo-still" name="Ask the agent in the thread" statement="Acme Agent reads the thread and the docs, then answers with its sources." />
        {/* The caption says what the picture shows and that it is an example. The alt says it for a screen reader. */}
        <Figure crop={16 / 10} caption="Example: Dana asks when the pricing page goes live, and Acme Agent answers with two sources. The names are made up.">
          <Image
            src={threadPicture}
            alt="A thread in Acme. Dana Lee asks when the new pricing page goes live. Acme Agent answers Nov 20, 2026, and links the launch plan and a message in the launch channel."
            width={640}
            height={400}
          />
        </Figure>
      </PageSection>
    </PageShell>
  );
}
```

## Option: Scripted scenes

Use when: The product is about a flow, such as asking an agent and getting an answer.

Uses: `Button`, `Cluster`, `Grid`, `Message`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `SegmentedControl`, `SourceCard`, `Stack`, `StepList`, `Surface`, `Tag`, `TimeStamp`, `UserImage`, `useReducedMotion`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, Bot, MessageSquare } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Surface from 'oneslash-design-system/components/surface';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import SegmentedControl from 'oneslash-design-system/components/segmentedControl';
import StepList from 'oneslash-design-system/components/stepList';
import SourceCard from 'oneslash-design-system/components/sourceCard';
import useReducedMotion from 'oneslash-design-system/components/useReducedMotion';
import { Cluster, Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';

// A made-up thread. Every label in it is one the app has: the agent's marks, its steps and its source cards.
const request = { from: 'Dana Lee', at: new Date('2026-11-16T14:30:00Z'), text: 'When does the new pricing page go live?' };
const repliedAt = new Date('2026-11-16T14:31:00Z');
const reply = 'The new pricing page goes live on Nov 20, 2026. Ben moved it two days to finish the plan table.';

const scenes = [
  { value: 'ask', label: 'Ask' },
  { value: 'work', label: 'Work' },
  { value: 'answer', label: 'Answer' },
];

// Long enough to read each scene.
const sceneTime = 6000;

// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      <TimeStamp createdAt={at} dateFormat="absolute" data="time" />
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

export default function ProductDemoScripted() {
  // The scenes start when the page opens, unless the visitor asks for reduced motion. Then the demo waits for
  // 'Play' and shows the answer. Once the visitor plays, pauses or picks a scene, their choice stands.
  const reducedMotion = useReducedMotion();
  const [chosenPaused, setChosenPaused] = useState<boolean | null>(null);
  const [chosenScene, setChosenScene] = useState<string | null>(null);
  const paused = chosenPaused ?? reducedMotion;
  const scene = chosenScene ?? (paused ? 'answer' : 'ask');
  const setPaused = setChosenPaused;
  const timer = useRef<ReturnType<typeof setInterval>>();

  // Moves to the next scene while the demo plays, and stops when it is paused or leaves the page.
  useEffect(() => {
    if (paused) return undefined;
    timer.current = setInterval(() => {
      setChosenScene(scenes[(scenes.findIndex((x) => x.value === scene) + 1) % scenes.length].value);
    }, sceneTime);
    return () => clearInterval(timer.current);
  }, [paused, scene]);

  const at = scenes.findIndex((x) => x.value === scene);

  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="product-demo-scripted" name="Ask the agent in the thread" statement="Acme Agent reads the thread and the docs, then answers with its sources." />
        {/* No live region: a screen reader is not read each scene as it changes. */}
        <Surface padding="medium">
          <Stack gap="large">
            {/* Play or Pause comes first, so a keyboard reaches it before anything moves. It is one Button whose label
                says what pressing it does, so focus stays on it when the label changes. Picking a scene pauses too. */}
            <Cluster justify="between">
              <Cluster gap="xlarge">
                <Button
                  size="small"
                  type="secondary"
                  state="enabled"
                  label={paused ? 'Play' : 'Pause'}
                  onClickButton={() => setPaused(!paused)}
                />
                <SegmentedControl
                  size="small"
                  width="fit"
                  aria-label="Scene"
                  options={scenes}
                  value={scene}
                  onChange={(value) => {
                    setPaused(true);
                    setChosenScene(value);
                  }}
                />
              </Cluster>
              <Tag variant="textOnly" size="small" label="Example" />
            </Cluster>
            <Stack gap="small">
              <Message
                aria-label={request.from}
                avatar={<UserImage userHandle={request.from} decorative />}
                name={request.from}
                meta={<TimeStamp createdAt={request.at} dateFormat="absolute" data="time" />}
              >
                <Paragraph measure="none">{request.text}</Paragraph>
              </Message>
              {at >= 1 && (
                <Message
                  aria-label={`${agentName}, agent`}
                  avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
                  name={agentName}
                  meta={agentMeta(repliedAt)}
                  footer={
                    at === 2 ? (
                      // Plain cards: a demo on the site opens nothing.
                      <Grid columns={2} gap="medium">
                        <SourceCard icon={BookOpen} title="Launch plan" meta="Docs · Nov 14, 2026" />
                        <SourceCard icon={MessageSquare} title="Pricing page date" meta="#launch · Nov 15, 2026" />
                      </Grid>
                    ) : undefined
                  }
                >
                  {at === 2 ? (
                    <Paragraph measure="none">{reply}</Paragraph>
                  ) : (
                    <Stack gap="medium">
                      <Paragraph size="caption" tone="secondary" measure="none">Working for 4 seconds</Paragraph>
                      <StepList
                        aria-label="Acme Agent's steps"
                        steps={[
                          { label: 'Read the thread in #launch', status: 'done' },
                          { label: 'Read the launch plan', status: 'running' },
                        ]}
                      />
                    </Stack>
                  )}
                </Message>
              )}
            </Stack>
          </Stack>
        </Surface>
      </PageSection>
    </PageShell>
  );
}
```

## Option: Questions that play an answer

Use when: A visitor learns most by asking the product a question and seeing it answer.

Uses: `Button`, `Cluster`, `Grid`, `Message`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `SourceCard`, `Stack`, `StepList`, `Surface`, `Tag`, `TimeStamp`, `UserImage`, `useReducedMotion`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { BookOpen, Bot, MessageSquare } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Surface from 'oneslash-design-system/components/surface';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import StepList from 'oneslash-design-system/components/stepList';
import SourceCard from 'oneslash-design-system/components/sourceCard';
import useReducedMotion from 'oneslash-design-system/components/useReducedMotion';
import { Cluster, Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';
const askedAt = new Date('2026-11-16T14:30:00Z');
const repliedAt = new Date('2026-11-16T14:31:00Z');

// A made-up workspace. Each question is at most 28 characters, so its Button is not cut on a phone.
// Each reply is at most 220 characters, so it is typed out within 5 seconds and needs no 'Pause'.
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
  {
    question: 'What changed in the plans?',
    step: 'Compare the plan tables',
    reply: 'Pro goes from $12 to $15 a member each month. A new Team plan adds shared folders and a monthly report. Free stays the same.',
    sources: [
      { icon: BookOpen, title: 'Plans for 2027', meta: 'Docs · Nov 10, 2026' },
      { icon: MessageSquare, title: 'Plan table review', meta: '#pricing · Nov 13, 2026' },
    ],
  },
];

// oneSlash's timings: thinking, then a tool step, then the reply typed out.
const thinkingAt = 700;
const toolAt = 1700;
const replyAt = 2600;
const typeEvery = 18;
const typeChars = 2;

type Phase = 'asked' | 'thinking' | 'tool' | 'typing' | 'done';

// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(at: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      <TimeStamp createdAt={at} dateFormat="absolute" data="time" />
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

export default function ProductDemoPrompts() {
  // The first answer shows whole. Nothing plays until the visitor presses a question.
  // With reduced motion a pressed question's answer shows whole at once.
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

  // Stop the timers when the demo leaves the page.
  useEffect(() => stopTimers, []);

  // A press while an answer plays stops it and starts the new one.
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
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="product-demo-prompts" name="Ask the agent in the thread" statement="Pick a question and see how Acme Agent answers it, with its sources." />
        <Stack gap="large">
          <Cluster justify="between">
            <Cluster>
              {prompts.map((p, i) => (
                <Button key={p.question} size="large" type="tertiary" state="enabled" decoIcon={MessageSquare} label={p.question} onClickButton={() => ask(i)} />
              ))}
            </Cluster>
            <Tag variant="textOnly" size="small" label="Example" />
          </Cluster>
          {/* No live region: a screen reader is not read each step as it changes. There is no field to type in. */}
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
                  meta={agentMeta(repliedAt)}
                  footer={
                    phase === 'done' ? (
                      // Plain cards: a demo on the site opens nothing.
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
      </PageSection>
    </PageShell>
  );
}
```

## Option: A picture of the app to click through

Use when: The app has a few areas, and a visitor wants to look around them.

Uses: `Cluster`, `Grid`, `Heading`, `List`, `Message`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `SourceCard`, `Stack`, `StepList`, `Surface`, `Switch`, `TabbedPanels`, `Tag`, `TimeStamp`, `UserImage`

```tsx
'use client';
import { useState } from 'react';
import { BookOpen, Bot, FolderOpen, Inbox, MessageSquare, Settings, Sparkles } from 'lucide-react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Surface from 'oneslash-design-system/components/surface';
import TabbedPanels from 'oneslash-design-system/components/tabbedPanels';
import Message from 'oneslash-design-system/components/message';
import UserImage from 'oneslash-design-system/components/userImage';
import Tag from 'oneslash-design-system/components/tag';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import StepList from 'oneslash-design-system/components/stepList';
import SourceCard from 'oneslash-design-system/components/sourceCard';
import Switch from 'oneslash-design-system/components/switch';
import { Cluster, Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';
const at = (time: string) => new Date(`2026-11-16T${time}:00Z`);

// The agent's marks, as the rule 'An agent says what it is' says.
function agentMeta(when: Date) {
  return (
    <>
      <Tag variant="contained" size="small" label="Agent" />
      <TimeStamp createdAt={when} dateFormat="absolute" data="time" />
      <Paragraph size="caption" tone="secondary" measure="none">Model name</Paragraph>
    </>
  );
}

export default function ProductDemoClickableApp() {
  // Only the areas the app has, each built from the parts the app uses. Nothing moves by itself.
  const [area, setArea] = useState('inbox');
  const [summary, setSummary] = useState(true);
  const [mentions, setMentions] = useState(false);

  const areas = [
    {
      id: 'inbox',
      label: 'Inbox',
      decoIcon: Inbox,
      panel: (
        <Stack gap="medium">
          <Heading level={3}>Inbox</Heading>
          <Message
            aria-label="Ben Ortiz"
            avatar={<UserImage userHandle="Ben Ortiz" decorative />}
            name="Ben Ortiz"
            meta={<TimeStamp createdAt={at('09:12')} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">Can someone check the plan table before Friday?</Paragraph>
          </Message>
          <Message
            aria-label="Mia Chen"
            avatar={<UserImage userHandle="Mia Chen" decorative />}
            name="Mia Chen"
            meta={<TimeStamp createdAt={at('10:40')} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">The launch email draft is in the shared folder.</Paragraph>
          </Message>
        </Stack>
      ),
    },
    {
      id: 'projects',
      label: 'Projects',
      decoIcon: FolderOpen,
      panel: (
        <Stack gap="medium">
          <Heading level={3}>Projects</Heading>
          <List
            marker="dot"
            items={['Pricing page, due Nov 20', 'Launch email, due Nov 18', 'Plan table, due Nov 19']}
          />
        </Stack>
      ),
    },
    {
      id: 'ask',
      label: 'Ask',
      decoIcon: Sparkles,
      panel: (
        <Stack gap="medium">
          <Heading level={3}>Ask</Heading>
          <Message
            aria-label="Dana Lee"
            avatar={<UserImage userHandle="Dana Lee" decorative />}
            name="Dana Lee"
            meta={<TimeStamp createdAt={at('14:30')} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">When does the new pricing page go live?</Paragraph>
          </Message>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={agentMeta(at('14:31'))}
            footer={
              // Plain cards: a demo on the site opens nothing.
              <Grid columns={2} gap="medium">
                <SourceCard icon={BookOpen} title="Launch plan" meta="Docs · Nov 14, 2026" />
                <SourceCard icon={MessageSquare} title="Pricing page date" meta="#launch · Nov 15, 2026" />
              </Grid>
            }
          >
            <Stack gap="medium">
              <StepList aria-label="Acme Agent's steps" steps={[{ label: 'Read the launch plan', status: 'done' }]} />
              <Paragraph measure="none">The new pricing page goes live on Nov 20, 2026.</Paragraph>
            </Stack>
          </Message>
        </Stack>
      ),
    },
    {
      id: 'settings',
      label: 'Settings',
      decoIcon: Settings,
      panel: (
        <Stack gap="medium">
          <Heading level={3}>Settings</Heading>
          <Switch label="Weekly summary" description="Every Friday, Acme sends what came in and what is still open." checked={summary} onChange={setSummary} />
          <Switch label="Mentions only" description="Tell me only when someone names me." checked={mentions} onChange={setMentions} />
        </Stack>
      ),
    },
  ];

  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="product-demo-clickable-app" name="Look around the app" statement="Pick an area to see what Acme shows there." />
        <Stack gap="large">
          <Cluster justify="end">
            <Tag variant="textOnly" size="small" label="Example" />
          </Cluster>
          <Surface padding="medium">
            <TabbedPanels id="acme-app" aria-label="Areas of the app" layout="side" items={areas} selected={area} onSelect={setArea} />
          </Surface>
        </Stack>
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple and Android an app has no product demo. The store page shows screenshots and an app preview video, with only what the app has.
