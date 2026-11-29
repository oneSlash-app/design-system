'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import { PageSection, Stack } from '../../components/layout';
// Five views of one thing, and a visitor reads one. The first is the one most visitors need.
var views = [
    { id: 'channels', label: 'Channels', title: 'One place for each subject', line: 'A channel holds the talk about one team or project.', points: ['Everyone in a channel sees every message.', 'Pin the messages people need again.', 'Turn a message into a task when it needs an owner.'] },
    { id: 'tasks', label: 'Tasks', title: 'One thread for each task', line: 'A task keeps its owner, its status and its talk together.', points: ['Give a task one owner and one due date.', 'Reply in the task, not in the channel.', 'Close the task when the work is done.'] },
    { id: 'notes', label: 'Notes', title: 'Notes the whole team can search', line: 'Write a decision once and find it later.', points: ['Link a note to the task it came from.', 'Search every note from one box.', 'Export a note to PDF on Pro and Business.'] },
    { id: 'files', label: 'Files', title: 'A file next to its talk', line: 'Add a file to a channel or a task and it stays with that talk.', points: ['Each plan has its own storage limit.', 'Open a file without leaving the thread.', 'Remove a file to make room.'] },
    { id: 'agent', label: 'Agent', title: 'Answers with their sources', line: 'Ask the agent a question in any channel or task.', points: ['It says which notes and messages it used.', 'It reads only what you can read.', 'Each reply counts as one AI agent response.'] },
];
export default function TabbedPanelsTabs() {
    var _a;
    var _b = useState('channels'), selected = _b[0], setSelected = _b[1];
    var view = (_a = views.find(function (v) { return v.id === selected; })) !== null && _a !== void 0 ? _a : views[0];
    return (<PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="how-it-works" name="How it works" statement="Five parts, each for one kind of work."/>
        <Stack gap="xlarge">
          {/* Title Case, one short word each. Five tabs are wider than a phone, so the row scrolls inside itself and the page does not. */}
          <TabsContainer>
            {views.map(function (v) { return (<Tab key={v.id} label={v.label} isSelected={v.id === selected} onClickTab={function () { return setSelected(v.id); }}/>); })}
          </TabsContainer>
          <Stack gap="medium">
            <Heading level={3} size="h5">{view.title}</Heading>
            <Paragraph tone="secondary" measure="none">{view.line}</Paragraph>
            <List items={view.points} marker="dot"/>
          </Stack>
        </Stack>
      </PageSection>
    </PageShell>);
}
