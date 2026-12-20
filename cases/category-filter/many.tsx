'use client';
import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Heading from '../../components/heading';
import TabsContainer from '../../components/tabsContainer';
import Tab from '../../components/tab';
import TabPanel from '../../components/tabPanel';
import Link from '../../components/link';
import Paragraph from '../../components/paragraph';
import EmptyBox from '../../components/emptyBox';
import Button from '../../components/button';
import Surface from '../../components/surface';
import { Stack } from '../../components/layout';

// A fixed set that the site's owner names, each one short word in Title Case. 'All' is first, and one is always on.
const categories = [
  { value: 'all', label: 'All' },
  { value: 'guides', label: 'Guides' },
  { value: 'updates', label: 'Updates' },
  { value: 'stories', label: 'Stories' },
  { value: 'videos', label: 'Videos' },
  { value: 'events', label: 'Events' },
];

// Made-up articles, newest first. A real site loads them from its own data. 'Events' has none yet.
const articles = [
  { id: 'task-threads', category: 'guides', kind: 'Guide', date: 'Nov 12, 2026', title: 'How task threads work', line: 'One piece of work and all of its talk, in one thread.' },
  { id: 'faster-search', category: 'updates', kind: 'Update', date: 'Nov 10, 2026', title: 'Search is twice as fast', line: 'Results now show as you type.' },
  { id: 'studio-north', category: 'stories', kind: 'Story', date: 'Nov 6, 2026', title: 'How a studio of six plans its week', line: 'One channel for each client, and one task for each job.' },
  { id: 'pinning', category: 'guides', kind: 'Guide', date: 'Nov 5, 2026', title: 'Pin what people need to find again', line: 'Pins stay at the top of a channel until you remove them.' },
  { id: 'tour', category: 'videos', kind: 'Video', date: 'Nov 3, 2026', title: 'Acme in four minutes', line: 'A short tour of channels, tasks and notes.' },
  { id: 'export', category: 'updates', kind: 'Update', date: 'Oct 29, 2026', title: 'Export a workspace as PDF', line: 'Take every note with you in one file.' },
  { id: 'members', category: 'guides', kind: 'Guide', date: 'Oct 22, 2026', title: 'Inviting people to a workspace', line: 'Invite by email and choose what each person can do.' },
  { id: 'agent-video', category: 'videos', kind: 'Video', date: 'Oct 20, 2026', title: 'Asking the agent a question', line: 'How it answers, and how it names its sources.' },
  { id: 'dark-mode', category: 'updates', kind: 'Update', date: 'Oct 15, 2026', title: 'Light, dark or follow the system', line: 'Pick a theme once and every page follows it.' },
  { id: 'support-team', category: 'stories', kind: 'Story', date: 'Oct 12, 2026', title: 'A support team that answers in an hour', line: 'What changed when every request became a task.' },
  { id: 'plans', category: 'guides', kind: 'Guide', date: 'Oct 8, 2026', title: 'Choosing a plan', line: 'What each plan includes, and when to move up.' },
  { id: 'setup-video', category: 'videos', kind: 'Video', date: 'Oct 1, 2026', title: 'Set up a workspace', line: 'From the first channel to the first invite.' },
];

const inCategory = (value: string) => (value === 'all' ? articles : articles.filter((a) => a.category === value));

export default function CategoryFilterMany() {
  // A real site keeps the choice in the address, such as '?category=guides', so a link opens on the same category
  // and a reload keeps it. The example has no router, so it holds the choice in state.
  const [category, setCategory] = useState('all');
  const heading = useRef<HTMLHeadingElement>(null);
  // Where focus goes after the next render, once the element it goes to is on screen.
  const focusNext = useRef<() => void>();

  useEffect(() => {
    const move = focusNext.current;
    focusNext.current = undefined;
    move?.();
  });

  // 'Clear Filter' goes away with the empty text, so focus goes to the heading of the list.
  function clearFilter() {
    setCategory('all');
    focusNext.current = () => heading.current?.focus();
  }

  return (
    <PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Resources" lede="Guides, product updates, customer stories, videos and events from the Acme team." />
        <Stack gap="xlarge">
          <Stack gap="medium">
            <Heading ref={heading} id="category-filter-many-heading" level={2} size="h5" tabIndex={-1}>Articles</Heading>
            {/* Small tabs, as the case 'Tabbed panels' says. On a phone the row scrolls inside itself and the page does not.
                The tablist is named by the heading, and each Tab controls its panel. */}
            <TabsContainer aria-labelledby="category-filter-many-heading">
              {categories.map((c) => (
                <Tab key={c.value} id={`category-filter-many-tab-${c.value}`} controls={`category-filter-many-panel-${c.value}`} size="small" label={c.label} isSelected={c.value === category} onClickTab={() => setCategory(c.value)} />
              ))}
            </TabsContainer>
            {/* A polite status: a screen reader hears the new count after each choice. */}
            <Paragraph role="status" tone="secondary" size="body2" measure="none">Showing {inCategory(category).length} of {articles.length}</Paragraph>
          </Stack>
          {/* Every panel is in the page. Only the selected one shows. */}
          {categories.map((c) => {
            const shown = inCategory(c.value);
            return (
              <TabPanel key={c.value} id={`category-filter-many-panel-${c.value}`} labelledBy={`category-filter-many-tab-${c.value}`} selected={c.value === category}>
                {shown.length > 0 ? (
                  <Stack gap="xlarge">
                    {shown.map((a) => (
                      <Stack key={a.id} gap="small">
                        <Paragraph tone="secondary" size="caption" measure="none">{a.kind}, {a.date}</Paragraph>
                        <Link href={`#${a.id}`} size="subtitle1">{a.title}</Link>
                        <Paragraph tone="secondary" size="body2">{a.line}</Paragraph>
                      </Stack>
                    ))}
                  </Stack>
                ) : (
                  // The case 'Empty search': what was looked for, and a way to clear it. Never the list's own empty text.
                  <Surface minHeight="short" align="center">
                    <EmptyBox
                      size="large"
                      icon={Search}
                      text={`No articles match "${c.label}"`}
                      secondText="Choose another category, or clear the filter."
                      action={<Button size="medium" type="secondary" state="enabled" label="Clear Filter" onClickButton={clearFilter} />}
                    />
                  </Surface>
                )}
              </TabPanel>
            );
          })}
        </Stack>
      </Stack>
    </PageShell>
  );
}
