'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronsUpDown, CircleHelp, CreditCard, LogIn, MousePointerClick, PanelTop, Search, Table, Tag } from 'lucide-react';
import SiteHeader from '../../components/siteHeader';
import SearchDialog, { type SearchGroup, type SearchResult } from '../../components/searchDialog';
import useHotkey from '../../components/useHotkey';
import Button from '../../components/button';
import PageShell from '../../components/pageShell';
import Heading from '../../components/heading';
import Paragraph from '../../components/paragraph';
import { Stack } from '../../components/layout';

type Entry = SearchResult & { group: 'Components' | 'Cases'; text: string };

// A real site asks its server, which has every page. These are the pages of a made-up docs site.
const entries: Entry[] = [
  { id: 'button', group: 'Components', title: 'Button', secondLabel: 'Components', href: '#button', icon: MousePointerClick, text: 'The control that starts an action, in four sizes.' },
  { id: 'tag', group: 'Components', title: 'Tag', secondLabel: 'Components', href: '#tag', icon: Tag, text: 'A short label for a state, such as Paid or Draft.' },
  { id: 'tabs', group: 'Components', title: 'Tabs', secondLabel: 'Components', href: '#tabs', icon: PanelTop, text: 'Switch between views of one thing on one page.' },
  { id: 'table', group: 'Components', title: 'Table', secondLabel: 'Components', href: '#table', icon: Table, text: 'Rows and columns that scroll inside their own region.' },
  { id: 'accordion', group: 'Components', title: 'Accordion', secondLabel: 'Components', href: '#accordion', icon: ChevronsUpDown, text: 'Headings that open a panel under them.' },
  { id: 'faq', group: 'Cases', title: 'FAQ', secondLabel: 'Cases', href: '#faq', icon: CircleHelp, text: 'Answer the questions a visitor asks before signing up.' },
  { id: 'pricing', group: 'Cases', title: 'Pricing section', secondLabel: 'Cases', href: '#pricing', icon: CreditCard, text: 'Show the plans side by side with one price each.' },
  { id: 'login', group: 'Cases', title: 'Login page', secondLabel: 'Cases', href: '#login', icon: LogIn, text: 'Let a person log in with an email or a provider.' },
  { id: 'tabbed', group: 'Cases', title: 'Tabbed panels', secondLabel: 'Cases', href: '#tabbed', icon: PanelTop, text: 'Four views of one thing, and a visitor reads one.' },
];

const SEARCH_MS = 300;

// A stand-in for the request. A real site calls its server here and may fail.
function searchPages(query: string, keep: (t: ReturnType<typeof setTimeout>) => void): Promise<SearchGroup[]> {
  return new Promise((resolve) => {
    keep(setTimeout(() => {
      const words = query.toLowerCase().split(/\s+/).filter(Boolean);
      const found = entries.filter((e) => words.every((w) => `${e.title} ${e.text}`.toLowerCase().includes(w)));
      const groups = (['Components', 'Cases'] as const)
        .map((label) => ({ label, items: found.filter((e) => e.group === label).map(({ group, text, ...item }) => ({ ...item, excerpt: text })) }))
        .filter((g) => g.items.length > 0);
      resolve(groups);
    }, SEARCH_MS));
  });
}

// Visited pages, most recent first. A real site keeps them for the person.
const recent: SearchResult[] = entries.slice(0, 3).map(({ group, text, ...item }) => item);

export default function SiteSearchDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [groups, setGroups] = useState<SearchGroup[]>([]);
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  // Each request has a number; only the newest one may answer.
  const latest = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  function run(next: string) {
    const id = ++latest.current;
    if (next.trim() === '') {
      setStatus('idle');
      setGroups([]);
      return;
    }
    setStatus('loading');
    // An older request's timer is cleared, so only one is ever pending and unmount clears it
    searchPages(next, (t) => {
      clearTimeout(timer.current);
      timer.current = t;
    })
      .then((found) => {
        // A reply for an older query is dropped
        if (id !== latest.current) return;
        setGroups(found);
        setStatus('done');
      })
      .catch(() => {
        if (id !== latest.current) return;
        setStatus('error');
      });
  }

  function change(next: string) {
    setQuery(next);
    run(next);
  }

  function show() {
    setQuery('');
    run('');
    setOpen(true);
  }

  // Cmd+K, or Ctrl+K on Windows, from anywhere on the page except a text field
  useHotkey('k', () => {
    if (!open) show();
  });

  return (
    <>
      {/* The Search Button is the main action of the bar, so it stays beside the brand at every width. */}
      <SiteHeader
        brand={{ href: '#top', name: 'Acme' }}
        links={[
          { label: 'Guides', href: '#guides' },
          { label: 'Components', href: '#components', current: true },
          { label: 'Cases', href: '#cases' },
        ]}
        phoneAction={
          <Button
            size="medium"
            type="secondary"
            state="enabled"
            label="Search"
            decoIcon={Search}
            aria-haspopup="dialog"
            aria-keyshortcuts="Meta+K Control+K"
            onClickButton={show}
          />
        }
        mainId="site-search-main"
      />
      <PageShell id="site-search-main" tabIndex={-1}>
        <Stack gap="large">
          <Heading level={1} size="h5">Components</Heading>
          <Paragraph tone="secondary" measure="none">Press Cmd+K, or Ctrl+K on Windows, to search every page.</Paragraph>
        </Stack>
      </PageShell>
      <SearchDialog
        isOpen={open}
        onClose={() => setOpen(false)}
        query={query}
        onQueryChange={change}
        groups={groups}
        status={status}
        onRetry={() => run(query)}
        recent={recent}
        placeholder="Search components and cases"
      />
    </>
  );
}
