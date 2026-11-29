'use client';
import Heading from '../../components/heading';
import Link from '../../components/link';
import MenuItem from '../../components/menuItem';
import Line from '../../components/line';
import { formatCount } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';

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
