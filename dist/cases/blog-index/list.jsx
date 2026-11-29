'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Link from '../../components/link';
import Paragraph from '../../components/paragraph';
import Pagination from '../../components/pagination';
import EmptyBox from '../../components/emptyBox';
import { Stack } from '../../components/layout';
// Made-up posts, newest first. A real site loads one page of them from its own data.
var posts = [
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
var PAGE_SIZE = 12;
export default function BlogIndexList() {
    var _a = useState(1), page = _a[0], setPage = _a[1];
    var pageCount = Math.ceil(posts.length / PAGE_SIZE);
    var shown = posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    return (<PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Blog" lede="Notes from the team on how Acme works and why."/>
        {shown.length === 0 ? (<EmptyBox size="large" text="No posts yet" secondText="New posts appear here."/>) : (<Stack gap="xlarge">
            {shown.map(function (post) { return (<Stack key={post.id} gap="small">
                <Paragraph tone="secondary" size="caption" measure="none">{post.date}</Paragraph>
                <Link href={"#".concat(post.id)} size="subtitle1">{post.title}</Link>
                <Paragraph tone="secondary" size="body2">{post.line}</Paragraph>
              </Stack>); })}
          </Stack>)}
        {/* A real blog passes an address that works without script, such as '/blog?page=2'. The example keeps the page in its hash. */}
        <Pagination page={page} pageCount={pageCount} onPageChange={setPage} getHref={function (p) { return "#page-".concat(p); }} aria-label="Blog pages"/>
      </Stack>
    </PageShell>);
}
