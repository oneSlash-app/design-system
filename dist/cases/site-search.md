# Site search

A site has many pages, and a person wants to reach one by its name or by a word in it, from any page.

For: a marketing site

## Do

- Put a 'Search' `Button` with `decoIcon="Search"` in the `SiteHeader`, in `phoneAction`, so it stays in the bar at every width. Give it `aria-haspopup="dialog"` and `aria-keyshortcuts="Meta+K Control+K"`.
- Put Search before 'Sign Up' in `phoneAction` on a site with a main action, as an `IconButton` named 'Search', so both fit on a phone.
- Open the same dialog with Cmd+K, or Ctrl+K on Windows, using `useHotkey('k', …)`. The shortcut does nothing while a person types in a field. Say it on the page in words, as the case 'Quick switcher' does.
- Use `SearchDialog`. Keep the query and the results in your page and pass them in with `status`. Focus stays in the field; the arrow keys move the highlight, Enter follows the highlighted link and Escape closes it.
- Group the results under names such as 'Components' and 'Cases', and give each a `secondLabel` that says where it is and an `excerpt` of the text around the match. The words typed are marked in the title and the excerpt, as written, so 'c++ (beta)' is not read as a pattern.
- Set `status` to 'loading' when you ask and 'done' when the answer comes. After 300 ms the dialog says 'Searching' once and keeps the old results, marked `aria-busy`. A search that is faster than that shows no flash.
- Number each request and drop a reply for an older query. Keep timers in a ref and clear them on unmount.
- Show `recent` places before anything is typed, at most six, newest first.
- Let the dialog say what was searched when nothing matches, with 'Clear Search' that puts focus back in the field, as the case 'Empty search' says. Set `status` to 'error' when the request fails: it says 'Search is not working right now.' with 'Try Again'; pass `onRetry`.
- Use the case 'Quick switcher' instead inside an app, with workspaces, channels and people.

## Don't

- Do not put the Search Button in `actions`. On a phone it moves into the menu, which closes when it is chosen, so the dialog has no Button to give focus back to.
- Do not search on every key with no wait for the answer. Drop an answer that is out of date instead.
- Do not build the dialog, the list and the keys by hand. `SearchDialog` does the roles, the focus and the status.
- Do not write the match as a pattern. A person may type brackets or a plus sign.
- Do not show a spinner in place of the results. Keep the old results on screen while the new ones load.
- Do not close the dialog when 'Clear Search' is pressed. A person who cleared the words wants to search again.

## Example: Search in a dialog

Uses: `Button`, `Heading`, `PageShell`, `Paragraph`, `SearchDialog`, `SiteHeader`, `Stack`, `useHotkey`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { ChevronsUpDown, CircleHelp, CreditCard, LogIn, MousePointerClick, PanelTop, Search, Table, Tag } from 'lucide-react';
import SiteHeader from 'oneslash-design-system/components/siteHeader';
import SearchDialog, { type SearchGroup, type SearchResult } from 'oneslash-design-system/components/searchDialog';
import useHotkey from 'oneslash-design-system/components/useHotkey';
import Button from 'oneslash-design-system/components/button';
import PageShell from 'oneslash-design-system/components/pageShell';
import Heading from 'oneslash-design-system/components/heading';
import Paragraph from 'oneslash-design-system/components/paragraph';
import { Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use `searchable` on a `NavigationStack`, with `searchSuggestions` for recent places and `searchScopes` for the groups. On Android use a `SearchBar` with a `DockedSearchBar` or a full-screen search view.
