# Product steps

A page on the public site shows how to get started, one step at a time, with the screen for each step.

For: a marketing site

## Do

- Show three to five steps. Give each a short label that fits the column, and its own screen.
- Put the steps in `TabbedPanels` with `layout="side"`: the steps down the left, the screen beside them. On a phone the steps are a row that scrolls sideways.
- Move the steps with `useAutoAdvance`. It shows each step for at least 6 seconds, so a visitor can read it.
- Put one Button first, before the steps. It reads 'Pause' while the steps move and 'Play' while they do not. Keep it the same Button when its label changes, so focus stays on it.
- Pass the hook's `holdProps` to `TabbedPanels`. The steps hold while the pointer is over them or focus is inside them.
- Call `setIndex` when the visitor picks a step. It shows that step and pauses.
- Start the steps stopped, with 'Play', when the visitor asks for reduced motion. `useAutoAdvance` does this for you.
- Put a `Tag` 'Example' beside the Button. Use made-up people and work in the screens.

## Don't

- Do not show a step for less than 6 seconds.
- Do not pause on hover only. A keyboard or touch visitor cannot hover.
- Do not build the steps from elements with a button role. Use `TabbedPanels`, so arrow keys move between them.
- Do not show more than five steps, or a label too long for the column.
- Do not put the steps in a live region. A screen reader would read each step as it changes.

## Example: Steps beside a panel

Uses: `Button`, `Cluster`, `Grid`, `Heading`, `List`, `Message`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `SourceCard`, `Stack`, `StepList`, `Surface`, `TabbedPanels`, `Tag`, `TimeStamp`, `UserImage`, `useAutoAdvance`

```tsx
'use client';
import { Bot, BookOpen, Building2, FolderOpen, MessageSquare, Sparkles, Users } from 'lucide-react';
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
import Button from 'oneslash-design-system/components/button';
import List from 'oneslash-design-system/components/list';
import StepList from 'oneslash-design-system/components/stepList';
import SourceCard from 'oneslash-design-system/components/sourceCard';
import useAutoAdvance from 'oneslash-design-system/components/useAutoAdvance';
import { Cluster, Grid, PageSection, Stack } from 'oneslash-design-system/components/layout';

const agentName = 'Acme Agent';
const at = (time: string) => new Date(`2026-11-16T${time}:00Z`);

// Five steps with short labels. Each panel is the screen the visitor sees at that step, built from the app's parts.
const steps = [
  {
    id: 'workspace',
    label: 'Make a workspace',
    decoIcon: Building2,
    panel: (
      <Surface padding="medium">
        <Stack gap="medium">
          <Heading level={3}>Make a workspace</Heading>
          <Paragraph measure="none">Name it and pick its address. It takes a minute.</Paragraph>
          <List marker="dot" items={['Name: Acme', 'Address: acme.example', 'Owner: Dana Lee']} />
        </Stack>
      </Surface>
    ),
  },
  {
    id: 'invite',
    label: 'Invite your team',
    decoIcon: Users,
    panel: (
      <Surface padding="medium">
        <Stack gap="medium">
          <Heading level={3}>Invite your team</Heading>
          <Paragraph measure="none">Each person gets an email with a link to join.</Paragraph>
          <List marker="dot" items={['Ben Ortiz, member', 'Mia Chen, member', 'Sam Park, admin']} />
        </Stack>
      </Surface>
    ),
  },
  {
    id: 'connect',
    label: 'Connect your docs',
    decoIcon: FolderOpen,
    panel: (
      <Surface padding="medium">
        <Stack gap="medium">
          <Heading level={3}>Connect your docs</Heading>
          <Paragraph measure="none">Acme Agent reads only the folders you pick.</Paragraph>
          <Grid columns={2} gap="medium">
            <SourceCard icon={BookOpen} title="Launch plan" meta="Docs · Nov 14, 2026" />
            <SourceCard icon={BookOpen} title="Plans for 2027" meta="Docs · Nov 10, 2026" />
          </Grid>
        </Stack>
      </Surface>
    ),
  },
  {
    id: 'ask',
    label: 'Ask a question',
    decoIcon: MessageSquare,
    panel: (
      <Surface padding="medium">
        <Stack gap="medium">
          <Heading level={3}>Ask a question</Heading>
          <Message
            aria-label="Dana Lee"
            avatar={<UserImage userHandle="Dana Lee" decorative />}
            name="Dana Lee"
            meta={<TimeStamp createdAt={at('14:30')} dateFormat="absolute" data="time" />}
          >
            <Paragraph measure="none">When does the new pricing page go live?</Paragraph>
          </Message>
        </Stack>
      </Surface>
    ),
  },
  {
    id: 'answer',
    label: 'Check the answer',
    decoIcon: Sparkles,
    panel: (
      <Surface padding="medium">
        <Stack gap="medium">
          <Heading level={3}>Check the answer</Heading>
          <Message
            aria-label={`${agentName}, agent`}
            avatar={<UserImage userHandle={agentName} icon={Bot} decorative />}
            name={agentName}
            meta={
              <>
                <Tag variant="contained" size="small" label="Agent" />
                <TimeStamp createdAt={at('14:31')} dateFormat="absolute" data="time" />
              </>
            }
            footer={<SourceCard icon={MessageSquare} title="Pricing page date" meta="#launch · Nov 15, 2026" />}
          >
            <Stack gap="medium">
              <StepList aria-label="Acme Agent's steps" steps={[{ label: 'Read the launch plan', status: 'done' }]} />
              <Paragraph measure="none">The new pricing page goes live on Nov 20, 2026.</Paragraph>
            </Stack>
          </Message>
        </Stack>
      </Surface>
    ),
  },
];

export default function ProductStepsBeside() {
  // Each step shows for 6 seconds. The steps start stopped with reduced motion, and hold while the pointer is
  // over them or focus is inside them. Picking a step shows it and pauses.
  const { index, setIndex, playing, toggle, holdProps } = useAutoAdvance(steps.length);

  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="product-steps-beside" name="Get started" statement="Five steps from a new workspace to your first answer." />
        <Stack gap="large">
          {/* Pause or Play comes first, so a keyboard reaches it before the steps. It is one Button whose label
              says what a press does next, so focus stays on it when the label changes. */}
          <Cluster justify="between">
            <Button size="small" type="secondary" state="enabled" label={playing ? 'Pause' : 'Play'} onClickButton={toggle} />
            <Tag variant="textOnly" size="small" label="Example" />
          </Cluster>
          {/* No live region: a screen reader is not read each step as it changes. */}
          <TabbedPanels
            onPointerEnter={holdProps.onPointerEnter}
            onPointerLeave={holdProps.onPointerLeave}
            onFocus={holdProps.onFocus}
            onBlur={holdProps.onBlur}
            id="product-steps"
            aria-label="Steps to get started"
            layout="side"
            items={steps}
            selected={steps[index].id}
            onSelect={(id) => setIndex(steps.findIndex((s) => s.id === id))}
          />
        </Stack>
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple and Android an app has no steps on a site. The store page shows screenshots in order, each with a short line.
