'use client';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import SectionIntro from '../../components/sectionIntro';
import Link from '../../components/link';
import List from '../../components/list';
import Paragraph from '../../components/paragraph';
import { PageSection, Stack } from '../../components/layout';
// Many places, in groups. A real site builds this from its own list of pages.
var groups = [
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
    return (<PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Guides" lede="How to do each thing in Acme, one page for each."/>
        {groups.map(function (group) { return (<PageSection key={group.id} gap="xlarge">
            {/* The group's name is the level 2 heading. Each link has its line under it. */}
            <SectionIntro id={group.id} name={group.name}/>
            <List items={group.pages.map(function (p) { return (<Stack key={p.id} gap="small">
                  <Link href={"#".concat(p.id)} size="subtitle1">{p.title}</Link>
                  <Paragraph tone="secondary" size="body2" measure="none">{p.line}</Paragraph>
                </Stack>); })}/>
          </PageSection>); })}
      </Stack>
    </PageShell>);
}
