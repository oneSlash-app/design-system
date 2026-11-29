'use client';
import Heading from '../../components/heading';
import SettingsSection from '../../components/settingsSection';
import List from '../../components/list';
import UserImage from '../../components/userImage';
import Paragraph from '../../components/paragraph';
import Link from '../../components/link';
import { formatChange, formatCount } from '../../components/formatNumber';
import { Center, Cluster, Stack } from '../../components/layout';

// A real app counts these on the server, largest first. `previous` is last week's count.
// The table example has a tie for second; this list has none, since its numbers are the ranks.
const people = [
  { name: 'Omar Reyes', comments: 58, previous: 52 },
  { name: 'Ben Carter', comments: 42, previous: 0 },
  { name: 'Mia Park', comments: 37, previous: 41 },
  { name: 'Dana Lee', comments: 30, previous: 30 },
  { name: 'Leo Grant', comments: 21, previous: 14 },
  { name: 'Ana Silva', comments: 9, previous: 12 },
];

const top = people.slice(0, 5);

export default function LeaderboardRanked() {
  return (
    <Center width="page">
      <Stack gap="xlarge">
        <Heading level={1} size="h5">Dashboard</Heading>
        <SettingsSection title="Most active this week" description="Comments each person left from Nov 10 to Nov 16, 2026" id="leaderboard-ranked-people">
          <Stack gap="large">
            {/* The list's numbers are the ranks. The count and the change say the rest, so there are no bars. */}
            <List
              marker="number"
              items={top.map((p) => (
                <Cluster key={p.name} justify="between" gap="small">
                  <Cluster gap="small">
                    <UserImage userHandle={p.name} decorative size={24} />
                    <Paragraph measure="none">{p.name}</Paragraph>
                  </Cluster>
                  <Cluster gap="small">
                    <Paragraph measure="none">{`${formatCount(p.comments)} ${p.comments === 1 ? 'comment' : 'comments'}`}</Paragraph>
                    <Paragraph size="body2" tone="secondary" measure="none">{formatChange(p.comments, p.previous, 'week').text}</Paragraph>
                  </Cluster>
                </Cluster>
              ))}
            />
            {/* A real app goes to the table of everyone. */}
            <Link href="/people" size="body2">See All People</Link>
          </Stack>
        </SettingsSection>
      </Stack>
    </Center>
  );
}
