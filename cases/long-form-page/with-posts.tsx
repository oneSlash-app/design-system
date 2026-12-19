'use client';
import { useState } from 'react';
import PageShell from '../../components/pageShell';
import PageHeader from '../../components/pageHeader';
import SectionIntro from '../../components/sectionIntro';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import TextField from '../../components/textField';
import Figure from '../../components/figure';
import Image from '../../components/image';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import LinkCard from '../../components/linkCard';
import { Cluster, Grid, PageSection, Stack } from '../../components/layout';

// A stand-in for the hero picture. A real page passes its own.
const hero =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1280 720'%3E%3Crect width='1280' height='720' fill='%23f1ece4'/%3E%3Crect x='200' y='110' width='880' height='300' rx='24' fill='%23ffffff'/%3E%3Crect x='250' y='170' width='620' height='20' rx='10' fill='%23aab8c6'/%3E%3Crect x='250' y='225' width='720' height='16' rx='8' fill='%23c2cfdb'/%3E%3Crect x='250' y='265' width='560' height='16' rx='8' fill='%23c2cfdb'/%3E%3Crect x='200' y='450' width='420' height='160' rx='24' fill='%232f6b4f'/%3E%3Crect x='660' y='450' width='420' height='160' rx='24' fill='%23dfe7ef'/%3E%3C/svg%3E";

// Made-up posts, newest first. A real site loads them from its own data.
const posts = [
  { id: 'task-threads', date: 'Nov 12, 2026', title: 'How task threads work' },
  { id: 'pinning', date: 'Nov 5, 2026', title: 'Pin what people need to find again' },
  { id: 'agent-sources', date: 'Oct 29, 2026', title: 'Why the agent names its sources' },
  { id: 'notes-export', date: 'Oct 22, 2026', title: 'Take your notes with you' },
  { id: 'members', date: 'Oct 15, 2026', title: 'Inviting people to a workspace' },
  { id: 'plans', date: 'Oct 8, 2026', title: 'Choosing a plan' },
  { id: 'search', date: 'Oct 1, 2026', title: 'Finding an old message' },
  { id: 'channels', date: 'Sep 24, 2026', title: 'How channels work' },
  { id: 'billing', date: 'Sep 17, 2026', title: 'Where your invoices are' },
  { id: 'dark-mode', date: 'Sep 10, 2026', title: 'Light, dark or follow the system' },
  { id: 'shortcuts', date: 'Sep 3, 2026', title: 'Keyboard shortcuts worth learning' },
  { id: 'welcome', date: 'Aug 27, 2026', title: 'Welcome to the Acme blog' },
  { id: 'roadmap', date: 'Aug 20, 2026', title: 'What we are building next' },
  { id: 'hello', date: 'Aug 13, 2026', title: 'Hello from the team' },
];

// The open post. Its neighbors by date are the ones beside it in the list.
const index = posts.findIndex((post) => post.id === 'agent-sources');
const open = posts[index];
const newer = posts[index - 1];
const older = posts[index + 1];

export default function LongFormPageWithPosts() {
  const [query, setQuery] = useState('');
  const words = query.trim().toLowerCase();
  const shown = posts.filter((post) => post.title.toLowerCase().includes(words));
  return (
    <PageShell
      id="long-form-page-top"
      asideSide="start"
      aside={
        <Navigation aria-label="Posts">
          <Stack gap="medium">
            {/* Inside the Navigation, whose padding leaves room for the focus outline. The aside scrolls, so it cuts off what reaches past its edge. */}
            <TextField
              id="long-form-page-filter"
              type="search"
              size="small"
              aria-label="Filter posts"
              placeholder="Filter posts"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {shown.length > 0 && (
              <Stack gap="small">
                {shown.map((post) => (
                  <MenuItem
                    key={post.id}
                    size="small"
                    href={`#${post.id}`}
                    label={post.title}
                    isSelected={post === open}
                    aria-current={post === open ? 'page' : undefined}
                  />
                ))}
              </Stack>
            )}
            {/* Always on the page, so a screen reader hears its words when they change */}
            <Paragraph role="status" tone="secondary" size="body2" measure="none">{shown.length === 0 ? `No posts match "${query.trim()}"` : ''}</Paragraph>
          </Stack>
        </Navigation>
      }
    >
      <Stack gap="giant">
        <PageHeader
          level={1}
          title={open.title}
          lede="An answer you can check is an answer you can use."
          facts={[
            { label: 'Published', value: open.date },
            { label: 'Reading time', value: '3 minutes' },
            { label: 'Author', value: 'Ben Carter' },
          ]}
        />
        <Figure crop={16 / 9} caption="An answer, with the note and the message it came from.">
          <Image src={hero} alt="An answer in a channel, with two sources under it" width={1280} height={720} />
        </Figure>
        <PageSection>
          <SectionIntro id="long-form-page-trust" name="Trust comes from checking" statement="People do not trust an answer because it sounds right.">
            <Paragraph>They trust it when they can open the note it came from and read the line for themselves. So every answer names the notes and the messages it used.</Paragraph>
          </SectionIntro>
        </PageSection>
        <PageSection>
          <SectionIntro id="long-form-page-no-source" name="When there is no source">
            <Paragraph>Sometimes the workspace has no answer. Then the agent says so and names where it looked.</Paragraph>
            <Paragraph>That is more useful than a guess. You know the answer is not written down yet, and you can ask the person who knows.</Paragraph>
          </SectionIntro>
        </PageSection>
        {/* The end of the post. The newest post has only an older card and the oldest only a newer one, so a missing card is left out. */}
        <Stack gap="xlarge">
          <Grid columns={2}>
            {newer && <LinkCard href={`#${newer.id}`} title={newer.title} caption="Newer" />}
            {older && <LinkCard href={`#${older.id}`} title={older.title} caption="Older" />}
          </Grid>
          {/* The id is on the whole page, so the next Tab starts from the top too. With a SiteHeader, put it on what holds the header and the page. */}
          <Cluster>
            <Link href="#long-form-page-top">Back to top</Link>
          </Cluster>
        </Stack>
      </Stack>
    </PageShell>
  );
}
