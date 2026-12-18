# Tabbed panels

A page shows several views of one thing, and a visitor reads one of them at a time.

For: a marketing site

## Do

- Put the section's name in `SectionIntro`, so the section has a level 2 heading. Give the panel's title a level 3 `Heading`.
- Use `TabsContainer` with one `Tab` for each view. Write each label in Title Case, as one short word, and use `size="small"` so four fit on a phone. Side tabs in a product demo are the exception: an icon and a short phrase in sentence case.
- Give each `Tab` an `id` and `controls`, and put each view in a `TabPanel` named by its Tab. Every panel is in the page; only the selected one shows. Name the tablist with `aria-labelledby` on `TabsContainer`.
- Keep the selected tab in state. Put the view most visitors need first.
- Keep two to five tabs, and four when you can: they fit on a phone. A fifth scrolls inside the row and the page does not.
- Give every panel the same shape: a title, a line and a short `List`, so the page does not jump when a visitor changes tab.
- Use stacked sections, each with its own level 2 heading, for more than five views or for views everyone must read.
- Use `SegmentedControl` instead when the choice changes a value, as the case 'Range switch' says.
- Follow the case 'Category filter on an index' when the tabs narrow one index. That row may hold more than five.
- `TabbedPanels` puts the Tabs and panels together. Use `layout="side"` for steps or app areas beside the panel.

## Don't

- Do not hide something a visitor must read behind a tab.
- Do not use these tabs for a site's sections or an app's areas. Those are `Tab`s with `href`, as the cases 'Site header' and 'Settings page' say. The one exception is a product demo, which may show an app's areas as side tabs, as the case 'Product demo on a site' says.
- Do not give a tab an icon or a long label. It will not fit on a phone. Side tabs in a product demo may have an icon and a short phrase in sentence case, as the cases 'Product demo on a site' and 'Product steps' say, because on a phone they are a row that scrolls.
- Do not change the tab on a timer. The one exception is a product demo with a 'Pause' Button first, as the case 'Product steps' says, with each step shown for at least 6 seconds.
- Do not nest tabs inside a panel.

## Example: Tabs over one panel

Uses: `Heading`, `List`, `PageSection`, `PageShell`, `Paragraph`, `SectionIntro`, `Stack`, `Tab`, `TabPanel`, `TabsContainer`

```tsx
'use client';
import { useState } from 'react';
import PageShell from 'oneslash-design-system/components/pageShell';
import SectionIntro from 'oneslash-design-system/components/sectionIntro';
import TabsContainer from 'oneslash-design-system/components/tabsContainer';
import Tab from 'oneslash-design-system/components/tab';
import TabPanel from 'oneslash-design-system/components/tabPanel';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import List from 'oneslash-design-system/components/list';
import { PageSection, Stack } from 'oneslash-design-system/components/layout';

// Four views of one thing, and a visitor reads one. The first is the one most visitors need.
const views = [
  { id: 'channels', label: 'Channels', title: 'One place for each subject', line: 'A channel holds the talk about one team or project.', points: ['Everyone in a channel sees every message.', 'Pin the messages people need again.', 'Turn a message into a task when it needs an owner.'] },
  { id: 'tasks', label: 'Tasks', title: 'A task and its talk together', line: 'A task keeps its owner, its status and its talk together.', points: ['Give a task one owner and one due date.', 'Reply in the task, not in the channel.', 'Close the task when the work is done.'] },
  { id: 'notes', label: 'Notes', title: 'Notes the whole team can search', line: 'Write a decision once and find it later.', points: ['Link a note to the task it came from.', 'Search every note from one box.', 'Export a note to PDF on Pro and Business.'] },
  { id: 'agent', label: 'Agent', title: 'Answers with their sources', line: 'Ask the agent a question in any channel or task.', points: ['It says which notes and messages it used.', 'It never reads a channel you are not in.', 'Each reply counts as one AI agent response.'] },
];

export default function TabbedPanelsTabs() {
  const [selected, setSelected] = useState('channels');
  return (
    <PageShell>
      <PageSection gap="xxlarge">
        <SectionIntro id="how-it-works" name="How it works" statement="Four parts, each for one kind of work." />
        <Stack gap="xlarge">
          {/* Title Case, one short word each. The tablist is named by the section's heading, and each Tab controls its panel. */}
          <TabsContainer aria-labelledby="how-it-works">
            {views.map((v) => (
              <Tab key={v.id} id={`tabbed-panels-tab-${v.id}`} controls={`tabbed-panels-panel-${v.id}`} size="small" label={v.label} isSelected={v.id === selected} onClickTab={() => setSelected(v.id)} />
            ))}
          </TabsContainer>
          {/* Every panel is in the page. Only the selected one shows. */}
          {views.map((v) => (
            <TabPanel key={v.id} id={`tabbed-panels-panel-${v.id}`} labelledBy={`tabbed-panels-tab-${v.id}`} selected={v.id === selected}>
              <Stack gap="medium">
                <Heading level={3} size="h5">{v.title}</Heading>
                <Paragraph tone="secondary" measure="none">{v.line}</Paragraph>
                <List items={v.points} marker="dot" />
              </Stack>
            </TabPanel>
          ))}
        </Stack>
      </PageSection>
    </PageShell>
  );
}
```

## Native

On Apple use a segmented `Picker` for two to five views, and a `TabView` only for the app's own areas. On Android use a `TabRow`.
