# Card with a short list

A dashboard section lists things that wait on the person, such as questions or comments, and the list may be longer than the section.

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Say the total in the title, as a number and its unit: '8 waiting on you'.
- Make every row a link to the thing it names, with a second line for when it was asked.
- With the pager, put `Pagination variant="compact"` in the title row, named for the card: 'Unanswered questions pages'.
- Keep the page length the same on every page. `Pagination` shows nothing when there is one page.
- Without the pager, show five rows and a 'See All' `Link` after them, to a full page with a table.
- Show one line when the list is empty, such as 'No questions waiting on you.' Do not show an empty card.
- Show the card as a hairline, a title and rows. Do not box it.

## Don't

- Do not page a long list on the dashboard. Show five rows and a link.
- Do not name the pager buttons only Previous and Next. The page text names the card.
- Do not write the page as '1/3'. Write 'Page 1 of 3'.
- Do not make a row that is not a link, or a link with no name.
- Do not scroll a list inside the card.

## Option: Pager in the title row

Use when: The list is short and stays on the dashboard, a few rows a page.

Uses: `Center`, `Cluster`, `Heading`, `Line`, `MenuItem`, `Navigation`, `Pagination`, `Stack`, `formatCount`

```tsx
'use client';
import { useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Pagination from 'oneslash-design-system/components/pagination';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import { formatCount } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the server.
const questions = [
  { id: 'q1', text: 'Which logo file should the launch page use?', when: 'Asked 2 hours ago' },
  { id: 'q2', text: 'Is the new pricing public before Friday?', when: 'Asked 4 times, 5 hours ago' },
  { id: 'q3', text: 'Who approves the final copy for the home page?', when: 'Asked yesterday' },
  { id: 'q4', text: 'Should the export include archived projects?', when: 'Asked yesterday' },
  { id: 'q5', text: 'What is the limit for a free workspace?', when: 'Asked 2 times, 2 days ago' },
  { id: 'q6', text: 'Can a guest see the activity log?', when: 'Asked 3 days ago' },
  { id: 'q7', text: 'Which time zone do the reports use?', when: 'Asked 4 days ago' },
  { id: 'q8', text: 'Does a deleted comment count as marked done?', when: 'Asked 5 days ago' },
];

const PER_PAGE = 4;

export default function PagedCardPager() {
  const [page, setPage] = useState(1);
  const pageCount = Math.ceil(questions.length / PER_PAGE);
  const rows = questions.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <Center width="page">
      <Stack gap="medium">
        <Line />
        {/* The total is in the title, and the pager is in the title row, named for the card. */}
        <Cluster justify="between">
          <Heading level={2} size="h6">{formatCount(questions.length)} waiting on you</Heading>
          <Pagination variant="compact" aria-label="Unanswered questions pages" page={page} pageCount={pageCount} onPageChange={setPage} />
        </Cluster>
        <Navigation aria-label="Unanswered questions">
          {rows.map((q) => (
            <MenuItem
              key={q.id}
              size="medium"
              label={q.text}
              secondLabel={q.when}
              href={`/questions/${q.id}`}
              onClick={(event: { preventDefault: () => void }) => {
                // A real app lets the link go to the question's page. The example stays here.
                event.preventDefault();
              }}
            />
          ))}
        </Navigation>
      </Stack>
    </Center>
  );
}
```

## Option: Five rows and See All

Use when: The list is long, so the dashboard shows the newest five and a link to the full page.

Uses: `Center`, `Cluster`, `Heading`, `Line`, `Link`, `MenuItem`, `Navigation`, `Stack`, `formatCount`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import Link from 'oneslash-design-system/components/link';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import Line from 'oneslash-design-system/components/line';
import { formatCount } from 'oneslash-design-system/components/formatNumber';
import { Center, Cluster, Stack } from 'oneslash-design-system/components/layout';

// A real app reads these from the server: the newest five, and how many there are in all.
const total = 142;
const questions = [
  { id: 'q1', text: 'Which logo file should the launch page use?', when: 'Asked 2 hours ago' },
  { id: 'q2', text: 'Is the new pricing public before Friday?', when: 'Asked 4 times, 5 hours ago' },
  { id: 'q3', text: 'Who approves the final copy for the home page?', when: 'Asked yesterday' },
  { id: 'q4', text: 'Should the export include archived projects?', when: 'Asked yesterday' },
  { id: 'q5', text: 'What is the limit for a free workspace?', when: 'Asked 2 times, 2 days ago' },
];

export default function PagedCardSeeAll() {
  return (
    <Center width="page">
      <Stack gap="medium">
        <Line />
        <Heading level={2} size="h6">{formatCount(total)} waiting on you</Heading>
        <Navigation aria-label="Newest unanswered questions">
          {questions.map((q) => (
            <MenuItem
              key={q.id}
              size="medium"
              label={q.text}
              secondLabel={q.when}
              href={`/questions/${q.id}`}
              onClick={(event: { preventDefault: () => void }) => {
                // A real app lets the link go to the question's page. The example stays here.
                event.preventDefault();
              }}
            />
          ))}
        </Navigation>
        {/* The full list, with its search and sorting, is its own page. */}
        <Cluster>
          <Link href="/questions" size="body2">See All</Link>
        </Cluster>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a `Section` of a `List` with a `NavigationLink` for each row, and a `NavigationLink` named See All for the footer. On Android use a `LazyColumn` of clickable rows.
