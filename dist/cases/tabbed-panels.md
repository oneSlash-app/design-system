# Tabbed panels

A page shows several views of one thing, and a visitor reads one of them at a time.

## Do

- Put the section's name in `SectionIntro`, so the section has a level 2 heading. Give the panel's title a level 3 `Heading`.
- Use `TabsContainer` with one `Tab` for each view. Write each label in Title Case, as one short word.
- Keep the selected tab in state and show its panel under the tabs. Put the view most visitors need first: it is the one panel in the page before the script runs.
- Keep two to five tabs. On a phone the row scrolls inside itself and the page does not.
- Give every panel the same shape: a title, a line and a short `List`, so the page does not jump when a visitor changes tab.
- For more than five views, or views everyone must read, use stacked sections, each with its own level 2 heading.
- Use `SegmentedControl` instead when the choice changes a value, as the case 'Range switch' says.

## Don't

- Do not hide something a visitor must read behind a tab.
- Do not use tabs to move between pages. A link to each page is the better choice.
- Do not give a tab an icon or a long label. It will not fit on a phone.
- Do not change the tab on a timer.
- Do not nest tabs inside a panel.

## Example: Tabs over one panel

Uses: `Heading`, `List`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`, `Tab`, `TabsContainer`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import TabsContainer from 'oneslash-design-system/components/tabsContainer';
import Tab from 'oneslash-design-system/components/tab';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import { PageSection, Stack } from 'oneslash-design-system/components/layout';

// Five views of one thing, and a visitor reads one. The first is the one most visitors need.
const views = [
  { id: 'channels', label: 'Channels', title: 'One place for each subject', line: 'A channel holds the talk about one team or project.', points: ['Everyone in a channel sees every message.', 'Pin the messages people need again.', 'Turn a message into a task when it needs an owner.'] },
  { id: 'tasks', label: 'Tasks', title: 'One thread for each task', line: 'A task keeps its owner, its status and its talk together.', points: ['Give a task one owner and one due date.', 'Reply in the task, not in the channel.', 'Close the task when the work is done.'] },
  { id: 'notes', label: 'Notes', title: 'Notes the whole team can search', line: 'Write a decision once and find it later.', points: ['Link a note to the task it came from.', 'Search every note from one box.', 'Export a note to PDF on Pro and Business.'] },
  { id: 'files', label: 'Files', title: 'A file next to its talk', line: 'Add a file to a channel or a task and it stays with that talk.', points: ['Each plan has its own storage limit.', 'Open a file without leaving the thread.', 'Remove a file to make room.'] },
  { id: 'agent', label: 'Agent', title: 'Answers with their sources', line: 'Ask the agent a question in any channel or task.', points: ['It says which notes and messages it used.', 'It reads only what you can read.', 'Each reply counts as one AI agent response.'] },
];

export default function TabbedPanelsTabs() {
  const [selected, setSelected] = useState('channels');
  const view = views.find((v) => v.id === selected) ?? views[0];
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="how-it-works" name="How it works" statement="Five parts, each for one kind of work." />
        <Stack gap="xlarge">
          {/* Title Case, one short word each. Five tabs are wider than a phone, so the row scrolls inside itself and the page does not. */}
          <TabsContainer>
            {views.map((v) => (
              <Tab key={v.id} label={v.label} isSelected={v.id === selected} onClickTab={() => setSelected(v.id)} />
            ))}
          </TabsContainer>
          <Stack gap="medium">
            <Heading level={3} size="h5">{view.title}</Heading>
            <Paragraph tone="secondary" measure="none">{view.line}</Paragraph>
            <List items={view.points} marker="dot" />
          </Stack>
        </Stack>
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple use a segmented `Picker` for two to five views, and a `TabView` only for the app's own areas. On Android use a `TabRow`.
