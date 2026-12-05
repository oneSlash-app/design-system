# Short list on a dashboard

A dashboard section lists things that wait on the person, such as questions or comments, and the list may be longer than the section.

For: an app

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Say the total in the title, as a number and its unit: '8 questions waiting on you'.
- Make every row a link to the thing it names, with a second line for when it was asked.
- Put `Pagination variant="compact"` in the title row when the list pages, named for the card: 'Pages of questions waiting on you'.
- Keep the page length the same on every page. `Pagination` shows nothing when there is one page.
- Show five rows and a 'See All Questions' `Link` after them when the list does not page. The link goes to the full list, the case 'Data table page'.
- Show `EmptyBox size="small"` when the list is empty, such as 'No questions waiting on you', with a `secondText` that says what will appear.
- Show the card as a hairline, a title and rows. Do not box it.

## Don't

- Do not page a long list on the dashboard. Show five rows and a link.
- Do not leave the pager unnamed. Name it for the card, so a screen reader hears 'Pages of questions waiting on you'.
- Do not write the page as '1/3'. `Pagination` writes '1 of 3' in a card and 'Page 1 of 3' elsewhere.
- Do not make a row that is not a link, or a link with no name.
- Do not scroll a list inside the card.

## Option: Pager in the title row

Use when: The list is short and stays on the dashboard, a few rows a page.

Uses: `Center`, `Cluster`, `Heading`, `Line`, `MenuItem`, `Pagination`, `Stack`, `formatCount`

```tsx
'use client';
import { useState } from 'react';
import Heading from 'oneslash-design-system/components/heading';
import Pagination from 'oneslash-design-system/components/pagination';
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
          <Heading level={2} size="h6">{`${formatCount(questions.length)} ${questions.length === 1 ? 'question' : 'questions'} waiting on you`}</Heading>
          <Pagination variant="compact" aria-label="Pages of questions waiting on you" page={page} pageCount={pageCount} onPageChange={setPage} />
        </Cluster>
        <Stack gap="small">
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
        </Stack>
      </Stack>
    </Center>
  );
}
```

## Option: Five rows and See All

Use when: The list is long, so the dashboard shows the newest five and a link to the full page.

Uses: `Center`, `Cluster`, `Heading`, `Line`, `Link`, `MenuItem`, `Stack`, `formatCount`

```tsx
'use client';
import Heading from 'oneslash-design-system/components/heading';
import Link from 'oneslash-design-system/components/link';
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
        <Heading level={2} size="h6">{formatCount(total)} questions waiting on you</Heading>
        <Stack gap="small">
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
        </Stack>
        {/* A real app links to the full list at '/questions', with its search and sorting. Link has no click handler to keep the example here, so it uses '#'. */}
        <Cluster>
          <Link href="#" size="body2">See All Questions</Link>
        </Cluster>
      </Stack>
    </Center>
  );
}
```

## Native

On Apple use a `Section` of a `List` with a `NavigationLink` for each row, and a `NavigationLink` named See All for the footer. On Android use a `LazyColumn` of clickable rows.
