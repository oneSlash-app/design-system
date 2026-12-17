# Hero

A marketing page opens by saying what the product is and asking for one thing.

For: a marketing site

## Do

- Follow the rule 'A marketing page asks for one main action, in the same words everywhere'.
- Use `PageHeader` with `level={1}`, an `eyebrow` that says what kind of product it is, a title and a lede. The page has one h1.
- Put the main action first, a primary `Button` labeled 'Sign Up', then one secondary action such as 'See How It Works'. Use `size="large"`.
- Put a short line under the actions that removes a doubt: 'Start on Free with 3 members. No card needed.'
- Put the two actions in a `Cluster`. On a phone they sit side by side, and the second moves to its own line when they do not fit.
- Center the words only when the heading is two lines or less and the lede three lines or less. Keep longer words left aligned.
- Let the title wrap. A long word breaks inside the column and nothing scrolls sideways.
- Name the picture for a screen reader: say what is in it. Use `Figure` with `crop`, so the picture keeps its shape at every width.
- Show the words first and the picture under them on a phone. `Grid columns={2}` stacks the two parts in the order you write them.
- Build `centered-words` and `window` with `Hero`. Build `centered` and `split` with `PageHeader`.
- Use `mark` for one large mark, the brand's, above the words.
- Use `pill` for one short news line above the title.
- Use `foot` for facts and a link down the page, and nothing else.
- Put a `Hero` with `height="window"` in a `SiteSection` with `spacing="none"`, so the section adds no space above and below. The hero sets its own height.
- Give that section `underHeader` and make it the first thing under the `SiteHeader`. Put it in a `PageShell` with `sections`, not inside the padding of a plain `PageShell`, or it sits below the bar.
- Follow the rule 'Motion stops for a reader who asks, and anything that starts by itself can be paused' for anything that moves.

## Don't

- Do not add a second primary Button to the hero, or a third action.
- Do not put a second h1 on the page.
- Do not swap the title's words with a timer. A title may rise in once, with `titleMotion`.
- Do not hide the main action under the picture on a phone.

## Option: Words in one column, left

Use when: The words carry the page: the product is easy to say and a picture would add little.

Uses: `Button`, `Cluster`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Button from 'oneslash-design-system/components/button';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

export default function LandingHeroCentered() {
  return (
    <PageShell>
      <Stack gap="xxlarge">
        {/* The only h1 on the page: level 1 is the default. */}
        <PageHeader
          level={1}
          eyebrow="Team workspace with an AI agent"
          title="A shared workspace for your team and its agent"
          lede="Plan the work in threads, keep notes the whole team can search, and ask the agent when you need an answer."
        />
        {/* The rule's one main action first, then one secondary. They wrap on a phone. */}
        <Stack gap="medium">
          <Cluster>
            <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
            <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
          </Cluster>
          <Paragraph tone="secondary" size="body2" measure="none">Start on Free with 3 members. No card needed.</Paragraph>
        </Stack>
      </Stack>
    </PageShell>
  );
}
```

## Option: Words beside a picture

Use when: A picture of the product explains it faster than words.

Uses: `Button`, `Cluster`, `Figure`, `Grid`, `Image`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Button from 'oneslash-design-system/components/button';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Figure from 'oneslash-design-system/components/figure';
import Image from 'oneslash-design-system/components/image';
import { Cluster, Grid, Stack } from 'oneslash-design-system/components/layout';

// A stand-in for a picture of the product. A real page passes a screenshot.
const appPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'%3E%3Crect width='640' height='480' fill='%23eef2f6'/%3E%3Crect width='170' height='480' fill='%23dfe7ef'/%3E%3Crect x='20' y='28' width='90' height='12' rx='6' fill='%23aab8c6'/%3E%3Crect x='20' y='72' width='120' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='20' y='100' width='100' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='20' y='128' width='110' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='200' y='28' width='180' height='14' rx='7' fill='%23aab8c6'/%3E%3Crect x='200' y='80' width='300' height='44' rx='10' fill='%23ffffff'/%3E%3Crect x='260' y='148' width='340' height='44' rx='10' fill='%232f6b4f'/%3E%3Crect x='200' y='216' width='260' height='44' rx='10' fill='%23ffffff'/%3E%3Crect x='200' y='400' width='400' height='40' rx='10' fill='%23ffffff'/%3E%3C/svg%3E";

export default function LandingHeroSplit() {
  return (
    <PageShell wide>
      {/* Two columns from md. On a phone the words come first and the picture sits under them. */}
      <Grid columns={2} gap="giant">
        <Stack gap="xxlarge">
          <PageHeader
            level={1}
            eyebrow="Team workspace with an AI agent"
            title="A shared workspace for your team and its agent"
            lede="Plan the work in threads, keep notes the whole team can search, and ask the agent when you need an answer."
          />
          <Stack gap="medium">
            <Cluster>
              <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
              <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
            </Cluster>
            <Paragraph tone="secondary" size="body2" measure="none">Start on Free with 3 members. No card needed.</Paragraph>
          </Stack>
        </Stack>
        <Figure crop={4 / 3}>
          <Image src={appPicture} alt="The Acme workspace: a list of channels beside a conversation with the agent" width={640} height={480} />
        </Figure>
      </Grid>
    </PageShell>
  );
}
```

## Option: Centered words, the product below

Use when: The heading fits in two lines and the lede in three, and a picture of the product should follow the words.

Uses: `Button`, `Figure`, `Hero`, `Image`, `PageShell`, `SiteSection`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteSection from 'oneslash-design-system/components/siteSection';
import Hero from 'oneslash-design-system/components/hero';
import Button from 'oneslash-design-system/components/button';
import Figure from 'oneslash-design-system/components/figure';
import Image from 'oneslash-design-system/components/image';

// A stand-in for a picture of the product. A real page passes a screenshot.
const appPicture =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'%3E%3Crect width='640' height='480' fill='%23eef2f6'/%3E%3Crect width='170' height='480' fill='%23dfe7ef'/%3E%3Crect x='20' y='28' width='90' height='12' rx='6' fill='%23aab8c6'/%3E%3Crect x='20' y='72' width='120' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='20' y='100' width='100' height='10' rx='5' fill='%23c2cfdb'/%3E%3Crect x='200' y='28' width='180' height='14' rx='7' fill='%23aab8c6'/%3E%3Crect x='200' y='80' width='300' height='44' rx='10' fill='%23ffffff'/%3E%3Crect x='260' y='148' width='340' height='44' rx='10' fill='%232f6b4f'/%3E%3Crect x='200' y='216' width='260' height='44' rx='10' fill='%23ffffff'/%3E%3C/svg%3E";

export default function LandingHeroCenteredWords() {
  return (
    <PageShell wide>
      {/* The words are short enough to center. The picture follows them, under the rings. */}
      <SiteSection glow="rings">
        <Hero
          layout="centered"
          pill={{ label: 'New: task threads', href: '#task-threads' }}
          title="Your team and its agent, together"
          lede="Plan the work in threads, keep notes the whole team can search, and ask the agent when you need an answer."
          actions={
            <>
              <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
              <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
            </>
          }
          note="Start on Free with 3 members. No card needed."
          media={
            <Figure crop={4 / 3}>
              <Image src={appPicture} alt="The Acme workspace: a list of channels beside a conversation with the agent" width={640} height={480} />
            </Figure>
          }
        />
      </SiteSection>
    </PageShell>
  );
}
```

## Option: A window-tall hero in a panel

Use when: The page opens on one short line, with the rest of the page below the fold.

Uses: `Button`, `Cluster`, `Heading`, `Hero`, `PageShell`, `Paragraph`, `SiteHeader`, `SiteSection`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import SiteSection from 'oneslash-design-system/components/siteSection';
import Hero from 'oneslash-design-system/components/hero';
import Button from 'oneslash-design-system/components/button';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

export default function LandingHeroWindow() {
  return (
    <>
      <SiteHeader brand={{ href: '/', name: 'Acme' }} links={[{ label: 'Features', href: '#features' }, { label: 'Pricing', href: '/pricing' }]} surface="glass" mainId="window-main" />
      {/* PageShell with sections adds no padding, so the hero section is the first thing under the bar. */}
      <PageShell sections id="window-main" tabIndex={-1}>
        {/* A window hero sits in a section with spacing="none": the hero sets its own height, and the panel keeps its 8px inset. */}
        <SiteSection frame="panel" glow="soft" underHeader spacing="none">
          <Hero
            layout="left"
            height="window"
            titleSize="display"
            titleMotion="rise"
            pill={{ label: 'New: task threads', href: '/changelog/task-threads' }}
            title={['Your team and', 'its agent, together']}
            actions={<Button size="large" type="primary" state="enabled" label="Sign Up" href="/sign-up" />}
            foot={
              <Cluster>
                <Paragraph tone="secondary" size="body2" measure="none">Made by Dana Lee and the Acme team</Paragraph>
                <Button size="medium" type="tertiary" state="enabled" label="Scroll to features" href="#features" />
              </Cluster>
            }
          />
        </SiteSection>
        <SiteSection id="features" aria-labelledby="window-features">
          <Stack gap="large">
            <Heading level={2} size="h5" id="window-features">Everything in one place</Heading>
            <Paragraph tone="secondary" measure="lede">Plan the work in threads, keep notes the whole team can search, and ask the agent when you need an answer.</Paragraph>
          </Stack>
        </SiteSection>
      </PageShell>
    </>
  );
}
```

## Native

On Apple and Android an app has no hero. The first screen is the product, or a short sign-in.
