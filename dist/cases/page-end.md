# Page end

A page has said what it had to say, and its last block decides what the visitor does next.

## Do

- Follow the rule 'A marketing page asks for one main action, in the same words everywhere'. The closing block uses the same labels as the header and the hero.
- For `cta-band`, use a `Surface` with a level 2 `Heading`, one line of lede and the page's actions: a primary 'Sign Up' and one secondary.
- Write the heading as a statement the visitor can say yes to, and the lede as the one doubt it removes.
- For `next-link`, use one `LinkCard` with the next page's title and a caption that says it is next: 'Next: Task threads'.
- Put the block after the last section and before the `SiteFooter`.

## Don't

- Do not use both blocks on one page. A page ends one way.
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
            <Paragraph tone="secondary" measure="lede">Start with a workspace for up to 3 members, free. Add more people when you need them.</Paragraph>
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
        <LinkCard href="#task-threads" title="How task threads work" caption="Next: Task threads" />
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple a screen ends with its content. A flow moves on with a `NavigationLink` or a toolbar button. On Android use the same with a navigation bar.
