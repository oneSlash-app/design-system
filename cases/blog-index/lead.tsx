'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Card from '../../components/card';
import CardGrid from '../../components/cardGrid';
import Image from '../../components/image';
import Pagination from '../../components/pagination';
import { Stack } from '../../components/layout';

// Stand-ins for the covers. A real post has its own picture.
const cover = (fill: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 360'%3E%3Crect width='640' height='360' fill='${fill}'/%3E%3Crect x='80' y='80' width='300' height='200' rx='20' fill='%23ffffff'/%3E%3Crect x='420' y='120' width='140' height='140' rx='70' fill='%232f6b4f'/%3E%3C/svg%3E`;
const fills = ['%23eef2f6', '%23e6efe9', '%23f1ece4'];

// Made-up posts, newest first. A real site loads one page of them from its own data.
const posts = [
  { id: 'task-threads', date: 'Nov 12, 2026', title: 'How task threads work', line: 'One piece of work and all of its talk, in one thread.' },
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

// Page one is the newest post as a lead and nine more, so 10. Each later page has nine and no lead.
const FIRST_PAGE = 10;
const PAGE_SIZE = 9;

const pageStart = (page: number) => (page === 1 ? 0 : FIRST_PAGE + (page - 2) * PAGE_SIZE);
const pageEnd = (page: number) => (page === 1 ? FIRST_PAGE : pageStart(page) + PAGE_SIZE);

export default function BlogIndexLead() {
  const [page, setPage] = useState(1);
  const pageCount = 1 + Math.ceil((posts.length - FIRST_PAGE) / PAGE_SIZE);
  const shown = posts.slice(pageStart(page), pageEnd(page));
  const lead = page === 1 ? shown[0] : undefined;
  const rest = lead ? shown.slice(1) : shown;
  const picture = (post: (typeof posts)[number]) => (
    <Image src={cover(fills[posts.indexOf(post) % fills.length])} alt="" width={640} height={360} />
  );
  return (
    <PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Blog" lede="Notes from the team on how Acme works and why." />
        {/* Every post is a peer, so every title is a level 2 heading, the lead too. Page two has no lead and the same levels. */}
        <Stack gap="large">
          {lead && (
            <Card
              href={`#${lead.id}`}
              headingLevel={2}
              label={lead.date}
              title={lead.title}
              body={lead.line}
              picture={picture(lead)}
              picturePlacement="start"
            />
          )}
          <CardGrid columns={3}>
            {rest.map((post) => (
              <Card
                key={post.id}
                href={`#${post.id}`}
                headingLevel={2}
                label={post.date}
                title={post.title}
                body={post.line}
                picture={picture(post)}
                pictureRatio={16 / 9}
              />
            ))}
          </CardGrid>
        </Stack>
        {/* A real blog passes an address that works without script, such as '/blog?page=2'. The example keeps the page in its hash. */}
        <Pagination page={page} pageCount={pageCount} onPageChange={setPage} getHref={(p) => `#page-${p}`} aria-label="Blog pages" />
      </Stack>
    </PageShell>
  );
}
