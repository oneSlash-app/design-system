'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import SectionIntro from '../../components/sectionIntro';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import TabPanel from '../../components/tabPanel';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import List from '../../components/list';
import { PageSection, Stack } from '../../components/layout';
// Four views of one thing, and a visitor reads one. The first is the one most visitors need.
var views = [
    { id: 'channels', label: 'Channels', title: 'One place for each subject', line: 'A channel holds the talk about one team or project.', points: ['Everyone in a channel sees every message.', 'Pin the messages people need again.', 'Turn a message into a task when it needs an owner.'] },
    { id: 'tasks', label: 'Tasks', title: 'A task and its talk together', line: 'A task keeps its owner, its status and its talk together.', points: ['Give a task one owner and one due date.', 'Reply in the task, not in the channel.', 'Close the task when the work is done.'] },
    { id: 'notes', label: 'Notes', title: 'Notes the whole team can search', line: 'Write a decision once and find it later.', points: ['Link a note to the task it came from.', 'Search every note from one box.', 'Export a note to PDF on Pro and Business.'] },
    { id: 'agent', label: 'Agent', title: 'Answers with their sources', line: 'Ask the agent a question in any channel or task.', points: ['It says which notes and messages it used.', 'It never reads a channel you are not in.', 'Each reply counts as one AI agent response.'] },
];
export default function TabbedPanelsTabs() {
    var _a = useState('channels'), selected = _a[0], setSelected = _a[1];
    return (<PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="how-it-works" name="How it works" statement="Four parts, each for one kind of work."/>
        <Stack gap="xlarge">
          {/* Title Case, one short word each. The tablist is named by the section's heading, and each Tab controls its panel. */}
          <TabsContainer aria-labelledby="how-it-works">
            {views.map(function (v) { return (<Tab key={v.id} id={"tabbed-panels-tab-".concat(v.id)} controls={"tabbed-panels-panel-".concat(v.id)} size="small" label={v.label} isSelected={v.id === selected} onClickTab={function () { return setSelected(v.id); }}/>); })}
          </TabsContainer>
          {/* Every panel is in the page. Only the selected one shows. */}
          {views.map(function (v) { return (<TabPanel key={v.id} id={"tabbed-panels-panel-".concat(v.id)} labelledBy={"tabbed-panels-tab-".concat(v.id)} selected={v.id === selected}>
              <Stack gap="medium">
                <Heading level={3} size="h5">{v.title}</Heading>
                <Paragraph tone="secondary" measure="none">{v.line}</Paragraph>
                <List items={v.points} marker="dot"/>
              </Stack>
            </TabPanel>); })}
        </Stack>
      </PageSection>
    </PageShell>);
}
