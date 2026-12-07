# Product demo on a site

A page on the public site shows the product at work, so a visitor sees what it does before they sign up.

For: a marketing site

## Do

- Follow the rule 'A site promises only what the app does, in the app's words': show only the controls, labels and features the app has.
- Mark the demo as an example. Put a `Tag` 'Example' on a scripted demo, and say it in the caption of a picture.
- Use made-up people and made-up work in the demo, never a real customer.
- Put a picture in a `Figure` with a caption that says what it shows. Give the `Image` an `alt` that says the same for a screen reader.
- Build a scripted demo from the real parts, such as `Message`, `StepList` and `SourceCard`, in a `Surface`. Then it looks like the app and changes with it.
- Put one Button first, before the scenes and apart from them. It reads 'Pause' while the demo plays and 'Play' while it does not. This label says what a press does next, as 'Show Danger Zone' does. It is not a status, so it may change.
- Keep it the same Button when its label changes, so focus stays on it.
- Let the visitor pick a scene with a `SegmentedControl`. Picking a scene pauses the demo.
- Start a scripted demo stopped, with 'Play', when the visitor asks for reduced motion. It plays only when they press 'Play'.
- Show each scene for at least 6 seconds, so a visitor can read it.
- Keep the demo out of live regions, so a screen reader is not read each scene as it changes.
- Stop the timers when the demo leaves the page.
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

## Native

On Apple and Android an app has no product demo. The store page shows screenshots and an app preview video, with only what the app has.
