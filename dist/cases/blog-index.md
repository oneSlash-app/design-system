# Blog index

A visitor opens the blog to see what was written lately and to pick a post to read.

## Do

- Follow the case 'Page header': the title 'Blog' is the one level 1 heading, with a `lede` of one sentence about what the blog is for.
- Put the newest post first and say so nowhere. The order is the date.
- For `list`, make each row the date as a `TimeStamp` (`dateFormat="absolute"`, `data="date"`), the title as a `Link` and one line of `Paragraph` under it. A row is one link, so the title is the link and the line is not.
- For `cards`, use `LinkCard` with `image`, `title`, `description` and the date as `caption`, in `Grid columns={2}`. Give the cover `alt=""` when the title says what the post is about, because a cover's alt text joins the link's name.
- Show 12 posts to a page. Past 12, add `Pagination` with `getHref`, such as `(p) => '/blog?page=' + p`, so each page has an address that works without script. Name it 'Blog pages'.
- With no posts yet, say it in one line under the title: "No posts yet. Check back soon." Do not show an empty box.
- A search or a filter on the blog follows the cases 'Empty search' and 'Load failure'.

## Don't

- Do not show a post count or a count of readers.
- Do not mix a list and cards on one page. Pick the one that fits the posts.
- Do not put the whole text of a post in the index. One line is enough to choose.
- Do not use a picture of a person as a cover. A cover is a picture of the subject.
- Do not page by infinite scroll. A person cannot reach the footer, or come back to the same place.
- Do not use an `EmptyBox` for a blog with no posts. It is a page to read, not a screen to act on.

## Option: A list of posts, newest first

Use when: The posts have no pictures, and a person scans the titles and the dates.

Uses: `Link`, `PageHeader`, `PageShell`, `Pagination`, `Paragraph`, `Stack`, `TimeStamp`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import Link from 'oneslash-design-system/components/link';
import Paragraph from 'oneslash-design-system/components/paragraph';
import TimeStamp from 'oneslash-design-system/components/timeStamp';
import Pagination from 'oneslash-design-system/components/pagination';
import { Stack } from 'oneslash-design-system/components/layout';

// Made-up posts, newest first. A real site loads one page of them from its own data.
const posts = [
  { id: 'task-threads', date: '2026-11-12T12:00:00', title: 'How task threads work', line: 'A thread keeps one piece of work in one place.' },
  { id: 'pinning', date: '2026-11-05T12:00:00', title: 'Pin what people need to find again', line: 'Pins stay at the top of a channel until you remove them.' },
  { id: 'agent-sources', date: '2026-10-29T12:00:00', title: 'Why the agent names its sources', line: 'An answer you can check is an answer you can use.' },
  { id: 'notes-export', date: '2026-10-22T12:00:00', title: 'Take your notes with you', line: 'Export a note or a whole workspace as PDF.' },
  { id: 'members', date: '2026-10-15T12:00:00', title: 'Inviting people to a workspace', line: 'Invite by email and choose what each person can do.' },
  { id: 'plans', date: '2026-10-08T12:00:00', title: 'Choosing a plan', line: 'What each plan includes, and when to move up.' },
  { id: 'search', date: '2026-10-01T12:00:00', title: 'Finding an old message', line: 'Search reads messages, notes and files together.' },
  { id: 'channels', date: '2026-09-24T12:00:00', title: 'How channels work', line: 'Make a channel for each team or project.' },
  { id: 'billing', date: '2026-09-17T12:00:00', title: 'Where your invoices are', line: 'Download any invoice from the billing page.' },
  { id: 'dark-mode', date: '2026-09-10T12:00:00', title: 'Light, dark or follow the system', line: 'Pick a theme once and every page follows it.' },
  { id: 'shortcuts', date: '2026-09-03T12:00:00', title: 'Keyboard shortcuts worth learning', line: 'Five keys that save the most time.' },
  { id: 'welcome', date: '2026-08-27T12:00:00', title: 'Welcome to the Acme blog', line: 'What we will write about here.' },
  { id: 'roadmap', date: '2026-08-20T12:00:00', title: 'What we are building next', line: 'A short look at the next three months.' },
  { id: 'hello', date: '2026-08-13T12:00:00', title: 'Hello from the team', line: 'Who we are and why we started.' },
];

const PAGE_SIZE = 12;

export default function BlogIndexList() {
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(posts.length / PAGE_SIZE);
  const shown = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Blog" lede="Notes from the team on how Acme works and why." />
        {shown.length === 0 ? (
          <Paragraph tone="secondary">No posts yet. Check back soon.</Paragraph>
        ) : (
          <Stack gap="xlarge">
            {shown.map((post) => (
              <Stack key={post.id} gap="small">
                <TimeStamp createdAt={post.date} dateFormat="absolute" data="date" />
                <Link href={`#${post.id}`} size="subtitle1">{post.title}</Link>
                <Paragraph tone="secondary" size="body2">{post.line}</Paragraph>
              </Stack>
            ))}
          </Stack>
        )}
        {/* A real blog passes an address that works without script, such as '/blog?page=2'. The example keeps the page in its hash. */}
        <Pagination page={page} pageCount={pageCount} onPageChange={setPage} getHref={(p) => `#page-${p}`} aria-label="Blog pages" />
      </Stack>
    </PageShell>
  );
}
```

## Option: Cards with a cover

Use when: Every post has a cover picture, and the picture helps a person choose.

Uses: `Grid`, `LinkCard`, `PageHeader`, `PageShell`, `Pagination`, `Stack`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import PageHeader from 'oneslash-design-system/components/pageHeader';
import LinkCard from 'oneslash-design-system/components/linkCard';
import Pagination from 'oneslash-design-system/components/pagination';
import { Grid, Stack } from 'oneslash-design-system/components/layout';

// Stand-ins for the covers. A real post has its own picture.
const cover = (fill: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='${fill}'/%3E%3Crect x='80' y='80' width='300' height='200' rx='20' fill='%23ffffff'/%3E%3Crect x='420' y='120' width='140' height='140' rx='70' fill='%232f6b4f'/%3E%3C/svg%3E`;
const fills = ['%23eef2f6', '%23e6efe9', '%23f1ece4'];

// Made-up posts, newest first. A real site loads one page of them from its own data.
const posts = [
  { id: 'task-threads', date: 'Nov 12, 2026', title: 'How task threads work', line: 'A thread keeps one piece of work in one place.' },
  { id: 'pinning', date: 'Nov 5, 2026', title: 'Pin what people need to find again', line: 'Pins stay at the top of a channel until you remove them.' },
  { id: 'agent-sources', date: 'Oct 29, 2026', title: 'Why the agent names its sources', line: 'An answer you can check is an answer you can use.' },
  { id: 'notes-export', date: 'Oct 22, 2026', title: 'Take your notes with you', line: 'Export a note or a whole workspace as PDF.' },
  { id: 'members', date: 'Oct 15, 2026', title: 'Inviting people to a workspace', line: 'Invite by email and choose what each person can do.' },
  { id: 'plans', date: 'Oct 8, 2026', title: 'Choosing a plan', line: 'What each plan includes, and when to move up.' },
  { id: 'search', date: 'Oct 1, 2026', title: 'Finding an old message', line: 'Search reads messages, notes and files together.' },
  { id: 'channels', date: 'Sep 24, 2026', title: 'How channels work', line: 'Make a channel for each team or project.' },
  { id: 'billing', date: 'Sep 17, 2026', title: 'Where your invoices are', line: 'Download any invoice from the billing page.' },
  { id: 'dark-mode', date: 'Sep 10, 2026', title: 'Light, dark or follow the system', line: 'Pick a theme once and every page follows it.' },
  { id: 'shortcuts', date: 'Sep 3, 2026', title: 'Keyboard shortcuts worth learning', line: 'Five keys that save the most time.' },
  { id: 'welcome', date: 'Aug 27, 2026', title: 'Welcome to the Acme blog', line: 'What we will write about here.' },
  { id: 'roadmap', date: 'Aug 20, 2026', title: 'What we are building next', line: 'A short look at the next three months.' },
  { id: 'hello', date: 'Aug 13, 2026', title: 'Hello from the team', line: 'Who we are and why we started.' },
];

const PAGE_SIZE = 12;

export default function BlogIndexCards() {
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(posts.length / PAGE_SIZE);
  const shown = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return (
    <PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Blog" lede="Notes from the team on how Acme works and why." />
        <Grid columns={2}>
          {shown.map((post, i) => (
            <LinkCard
              key={post.id}
              href={`#${post.id}`}
              title={post.title}
              description={post.line}
              caption={post.date}
              image={{ src: cover(fills[(page * 12 + i) % fills.length]), alt: '' }}
            />
          ))}
        </Grid>
        {/* A real blog passes an address that works without script, such as '/blog?page=2'. The example keeps the page in its hash. */}
        <Pagination page={page} pageCount={pageCount} onPageChange={setPage} getHref={(p) => `#page-${p}`} aria-label="Blog pages" />
      </Stack>
    </PageShell>
  );
}
```

## Native

On Apple use a `List` of `NavigationLink`s for posts, or a `LazyVGrid` of cards for covers. On Android use a `LazyColumn` or `LazyVerticalGrid`.
