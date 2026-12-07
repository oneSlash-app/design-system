'use client';
import { useEffect, useRef, useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import Heading from '../../components/heading';
import SegmentedControl from '../../components/segmentedControl';
import Link from '../../components/link';
import Paragraph from '../../components/paragraph';
import EmptyBox from '../../components/emptyBox';
import Button from '../../components/button';
import Surface from '../../components/surface';
import { Cluster, Stack } from '../../components/layout';
// A fixed set that the site's owner names. 'All' is first, and one choice is always on.
var categories = [
    { value: 'all', label: 'All' },
    { value: 'guides', label: 'Guides' },
    { value: 'updates', label: 'Updates' },
    { value: 'events', label: 'Events' },
];
// Made-up articles, newest first. A real site loads them from its own data. 'Events' has none yet.
var articles = [
    { id: 'task-threads', category: 'guides', kind: 'Guide', date: 'Nov 12, 2026', title: 'How task threads work', line: 'One piece of work and all of its talk, in one thread.' },
    { id: 'faster-search', category: 'updates', kind: 'Update', date: 'Nov 10, 2026', title: 'Search is twice as fast', line: 'Results now show as you type.' },
    { id: 'pinning', category: 'guides', kind: 'Guide', date: 'Nov 5, 2026', title: 'Pin what people need to find again', line: 'Pins stay at the top of a channel until you remove them.' },
    { id: 'export', category: 'updates', kind: 'Update', date: 'Oct 29, 2026', title: 'Export a workspace as PDF', line: 'Take every note with you in one file.' },
    { id: 'members', category: 'guides', kind: 'Guide', date: 'Oct 22, 2026', title: 'Inviting people to a workspace', line: 'Invite by email and choose what each person can do.' },
    { id: 'dark-mode', category: 'updates', kind: 'Update', date: 'Oct 15, 2026', title: 'Light, dark or follow the system', line: 'Pick a theme once and every page follows it.' },
    { id: 'plans', category: 'guides', kind: 'Guide', date: 'Oct 8, 2026', title: 'Choosing a plan', line: 'What each plan includes, and when to move up.' },
    { id: 'shortcuts', category: 'guides', kind: 'Guide', date: 'Oct 1, 2026', title: 'Keyboard shortcuts worth learning', line: 'Five keys that save the most time.' },
];
export default function CategoryFilterFew() {
    var _a;
    // A real site keeps the choice in the address, such as '?category=guides', so a link opens on the same category
    // and a reload keeps it. The example has no router, so it holds the choice in state.
    var _b = useState('all'), category = _b[0], setCategory = _b[1];
    var heading = useRef(null);
    // Where focus goes after the next render, once the element it goes to is on screen.
    var focusNext = useRef();
    useEffect(function () {
        var move = focusNext.current;
        focusNext.current = undefined;
        move === null || move === void 0 ? void 0 : move();
    });
    var shown = category === 'all' ? articles : articles.filter(function (a) { return a.category === category; });
    var current = (_a = categories.find(function (c) { return c.value === category; })) !== null && _a !== void 0 ? _a : categories[0];
    // 'Clear Filter' goes away with the empty text, so focus goes to the heading of the list.
    function clearFilter() {
        setCategory('all');
        focusNext.current = function () { var _a; return (_a = heading.current) === null || _a === void 0 ? void 0 : _a.focus(); };
    }
    return (<PageShell>
      <Stack gap="giant">
        <PageHeader level={1} title="Resources" lede="Guides, product updates and events from the Acme team."/>
        <Stack gap="xlarge">
          <Stack gap="medium">
            {/* The control sits beside the heading of the list it changes, as wide as its options. */}
            <Cluster justify="between">
              <Heading ref={heading} level={2} size="h5" tabIndex={-1}>Articles</Heading>
              <SegmentedControl size="small" width="fit" aria-label="Category" options={categories} value={category} onChange={setCategory}/>
            </Cluster>
            {/* A polite status: a screen reader hears the new count after each choice. */}
            <Paragraph role="status" tone="secondary" size="body2" measure="none">Showing {shown.length} of {articles.length}</Paragraph>
          </Stack>
          {shown.length > 0 ? (
        // The list changes in place. The page, the heading and the scroll position stay.
        <Stack gap="xlarge">
              {shown.map(function (a) { return (<Stack key={a.id} gap="small">
                  <Paragraph tone="secondary" size="caption" measure="none">{a.kind}, {a.date}</Paragraph>
                  <Link href={"#".concat(a.id)} size="subtitle1">{a.title}</Link>
                  <Paragraph tone="secondary" size="body2">{a.line}</Paragraph>
                </Stack>); })}
            </Stack>) : (
        // The case 'Empty search': what was looked for, and a way to clear it. Never the list's own empty text.
        <Surface minHeight="short" align="center">
              <EmptyBox size="large" icon="Search" text={"No articles match \"".concat(current.label, "\"")} secondText="Choose another category, or clear the filter." action={<Button size="medium" type="secondary" state="enabled" label="Clear Filter" onClickButton={clearFilter}/>}/>
            </Surface>)}
        </Stack>
      </Stack>
    </PageShell>);
}
