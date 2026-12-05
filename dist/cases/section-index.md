# Section index

A section of a site, such as the guides, has its own first page that shows the places inside it, so a person can pick one.

For: a marketing site

## Do

- Use `PageHeader` with `level={1}`: the section's name is the one level 1 heading, with a `lede` of one sentence.
- Put the places in a `Grid columns={3}` for `cards`: three across from the medium breakpoint, one on a phone. Make each a `LinkCard` with a `title` and a `description` of one short line.
- Write the title as the name of the page it goes to, and the description as what a person finds there, not as a call to action.
- Keep a card that leaves the site, a `LinkCard` with `external`, in a group of its own, so a person is not sent away by surprise.
- Group the places under level 2 `SectionIntro`s for `list`, and put the places of each group in a `List`, each a `Link` with `size="subtitle1"` and a `Paragraph` line under it. Put the places a new person needs first.
- Order the places the way a person does the work, not alphabetically, unless there are more than about twenty.
- Pass `image` to the `LinkCard` when a place has an image, with alt text that says what it shows, or `alt=""` when the title says it all.

## Don't

- Do not put more than about nine cards in a grid. A person cannot compare more, so use `list`.
- Do not repeat the section name in every title.
- Do not write a description that repeats its title.
- Do not make a card out of a place with nothing in it yet. Leave it out until it has a page.
- Do not wrap a `LinkCard` in a second link or put a Button inside it.

## Option: Cards with a line each

Use when: Up to about nine places, each with a short line that says what is there.

Uses: `Grid`, `LinkCard`, `PageHeader`, `PageShell`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import LinkCard from 'oneslash-design-system/components/linkCard';
import { Grid, Stack } from 'oneslash-design-system/components/layout';

// Six places, each with a line that says what is there. A real site lists its own pages.
const guides = [
  { id: 'start', title: 'Get started', line: 'Name your workspace and add the first people.' },
  { id: 'channels', title: 'Channels', line: 'One place for the talk about each subject.' },
  { id: 'tasks', title: 'Tasks', line: 'Give work an owner and a due date.' },
  { id: 'notes', title: 'Notes', line: 'Write a decision once and find it later.' },
  { id: 'agent', title: 'The agent', line: 'Ask a question and see the sources it used.' },
  { id: 'billing', title: 'Plans and billing', line: 'Change plan and download invoices.' },
];

export default function SectionIndexCards() {
  return (
    <PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Guides" lede="How to do each thing in Acme, one page for each." />
        {/* Three across from md, one on a phone. Every card is one link, named by its title and its line. */}
        <Grid columns={3}>
          {guides.map((g) => (
            <LinkCard key={g.id} href={`#${g.id}`} title={g.title} description={g.line} />
          ))}
        </Grid>
      </Stack>
    </PageShell>
  );
}
```

## Option: A list of links in groups

Use when: More places than nine, or names that say enough without a line of their own.

Uses: `Link`, `List`, `PageHeader`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`

```tsx
'use client';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import Link from 'oneslash-design-system/components/link';
import List from 'oneslash-design-system/components/list';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { PageSection, Stack } from 'oneslash-design-system/components/layout';

// Many places, in groups. A real site builds this from its own list of pages.
const groups = [
  {
    id: 'section-index-start',
    name: 'Start here',
    pages: [
      { id: 'workspace', title: 'Make a workspace', line: 'Name it and choose a plan.' },
      { id: 'invite', title: 'Invite people', line: 'Invite by email and choose what each person can do.' },
      { id: 'tour', title: 'A tour of Acme', line: 'Channels, tasks, notes and the agent in one page.' },
    ],
  },
  {
    id: 'section-index-work',
    name: 'Everyday work',
    pages: [
      { id: 'channels', title: 'Channels', line: 'One place for the talk about each subject.' },
      { id: 'threads', title: 'Threads', line: 'Reply to one message without filling the channel.' },
      { id: 'tasks', title: 'Tasks', line: 'Give work an owner and a due date.' },
      { id: 'notes', title: 'Notes', line: 'Write a decision once and find it later.' },
      { id: 'search', title: 'Search', line: 'Find a message, a note or a file from one box.' },
    ],
  },
  {
    id: 'section-index-admin',
    name: 'Run a workspace',
    pages: [
      { id: 'members', title: 'Members and roles', line: 'Who can read, write and change settings.' },
      { id: 'billing', title: 'Plans and billing', line: 'Change plan and download invoices.' },
      { id: 'export', title: 'Export your notes', line: 'Take a note or a whole workspace as PDF.' },
      { id: 'delete', title: 'Delete a workspace', line: 'What is removed, and what you can get back.' },
    ],
  },
];

export default function SectionIndexList() {
  return (
    <PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Guides" lede="How to do each thing in Acme, one page for each." />
        {groups.map((group) => (
          <PageSection key={group.id} gap="xlarge">
            {/* The group's name is the level 2 heading. Each link has its line under it. */}
            <SectionIntro id={group.id} name={group.name} />
            <List
              items={group.pages.map((p) => (
                <Stack key={p.id} gap="small">
                  <Link href={`#${p.id}`} size="subtitle1">{p.title}</Link>
                  <Paragraph tone="secondary" size="body2" measure="none">{p.line}</Paragraph>
                </Stack>
              ))}
            />
          </PageSection>
        ))}
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple use a `List` of `NavigationLink` rows with a subtitle, grouped in `Section`s. On Android use a `LazyColumn` of list items with supporting text, or a grid of cards for a few places.
