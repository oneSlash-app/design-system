# Page end

A page has said what it had to say, and its last block decides what the visitor does next.

For: a marketing site

## Do

- Follow the rule 'A marketing page asks for one main action, in the same words everywhere'. The closing block uses the same labels as the header and the hero.
- Use a `Surface` for `cta-band`, with a level 2 `Heading`, one line of lede and the page's actions: a primary 'Sign Up' and one secondary.
- Write the heading as a statement the visitor can say yes to, and the lede as the one doubt it removes.
- Use one `LinkCard` for `next-link`, with the next page's title and a caption that says it is next: 'Next: Task threads'.
- Put the block after the last section and before the `SiteFooter`.
- Use `Closing layout="centered"` inside `SiteSection glow="soft"` for `centered`.
- Use two `LinkCard`s in `Grid columns={2}` for `newer-older`, the newer post first. Each `title` is the post's name, and the `caption` is 'Newer' or 'Older'. The newest post has only an older card and the oldest only a newer one, so leave the missing card out.

## Don't

- Do not use two of these on one page. A page ends one way.
- Do not add a new action that the header and the hero do not have.
- Do not close a reading page on a sign-up banner.
- Do not name the link 'Next'. Name the page.

## Option: Closing call to action

Use when: A marketing page closes on its main action.

Uses: `Button`, `Cluster`, `Heading`, `PageShell`, `Paragraph`, `Stack`, `Surface`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import Surface from 'oneslash-design-system/components/surface';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import Button from 'oneslash-design-system/components/button';
import { Cluster, Stack } from 'oneslash-design-system/components/layout';

export default function PageEndCtaBand() {
  return (
    <PageShell>
      {/* The last block of the page: one statement, one line, and the same actions as the header and the hero. */}
      <Surface padding="xlarge">
        <Stack gap="xlarge">
          <Stack gap="medium">
            <Heading level={2} size="h4">Bring your team and its agent together</Heading>
            <Paragraph tone="secondary" measure="lede">Start on Free with 3 members, and add people when you need them.</Paragraph>
          </Stack>
          <Cluster>
            <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
            <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
          </Cluster>
        </Stack>
      </Surface>
    </PageShell>
  );
}
```

## Option: Link to the next page

Use when: A reading page leads to the next thing to read.

Uses: `LinkCard`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Paragraph from 'oneslash-design-system/components/paragraph';
import LinkCard from 'oneslash-design-system/components/linkCard';
import { Stack } from 'oneslash-design-system/components/layout';

export default function PageEndNextLink() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="xxlarge">
          <PageHeader level={1} title="How channels work" lede="A channel is a place for one subject. Everyone in it sees every message." />
          <Paragraph tone="secondary">Make a channel for each team or project. Pin the messages people need to find again. Turn a message into a task when it needs an owner.</Paragraph>
        </Stack>
        {/* A reading page ends by pointing to the next page to read, and not to a sign-up. */}
        <LinkCard href="#task-threads" title="Task threads" caption="Next: Task threads" />
      </Stack>
    </PageShell>
  );
}
```

## Option: Centered closing words

Use when: A short closing line and its actions should stand alone at the end, over a soft glow.

Uses: `Button`, `Closing`, `PageShell`, `SiteSection`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import SiteSection from 'oneslash-design-system/components/siteSection';
import Closing from 'oneslash-design-system/components/closing';
import Button from 'oneslash-design-system/components/button';

export default function PageEndCentered() {
  return (
    <PageShell>
      {/* The last block of the page: short words and the same actions as the header and the hero, over a soft glow. */}
      <SiteSection glow="soft">
        <Closing
          layout="centered"
          title="Bring your team and its agent together"
          lede="Start on Free with 3 members, and add people when you need them."
          actions={
            <>
              <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up" />
              <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works" />
            </>
          }
          note="No card needed."
        />
      </SiteSection>
    </PageShell>
  );
}
```

## Option: The newer post and the older one

Use when: Posts are read in date order, and neither neighbor matters more.

Uses: `Grid`, `LinkCard`, `PageHeader`, `PageShell`, `Paragraph`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Paragraph from 'oneslash-design-system/components/paragraph';
import LinkCard from 'oneslash-design-system/components/linkCard';
import { Grid, Stack } from 'oneslash-design-system/components/layout';

export default function PageEndNewerOlder() {
  return (
    <PageShell>
      <Stack gap="giant">
        <Stack gap="xxlarge">
          <PageHeader level={1} title="Take your notes with you" lede="Export a note or a whole workspace as PDF." />
          <Paragraph tone="secondary">Open a note and choose Export. To take everything, open the workspace settings and export it all at once. The files keep the names of the notes, so you can find one later.</Paragraph>
        </Stack>
        {/* The posts on each side of this one by date, the newer one first. The newest post has only an older card and the oldest only a newer one. */}
        <Grid columns={2}>
          <LinkCard href="#agent-sources" title="Why the agent names its sources" caption="Newer" />
          <LinkCard href="#members" title="Inviting people to a workspace" caption="Older" />
        </Grid>
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple a screen ends with its content. A flow moves on with a `NavigationLink` or a toolbar button. On Android use the same with a navigation bar.
