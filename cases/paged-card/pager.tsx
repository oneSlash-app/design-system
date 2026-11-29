'use client';
import { useState } from 'react';
import Heading from '../../components/heading';
import Pagination from '../../components/pagination';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import { formatCount } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';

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
