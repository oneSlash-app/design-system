'use client';
import { useEffect, useRef, useState } from 'react';
import { FolderKanban, LayoutDashboard, MessageSquare } from 'lucide-react';
import AppShell from '../../components/appShell';
import TitleBar from '../../components/titleBar';
import SegmentedControl from '../../components/segmentedControl';
import SettingsSection from '../../components/settingsSection';
import Navigation from '../../components/navigation';
import MenuItem from '../../components/menuItem';
import StatTile from '../../components/statTile';
import Progress from '../../components/progress';
import Skeleton from '../../components/skeleton';
import Alert from '../../components/alert';
import Button from '../../components/button';
import Paragraph from '../../components/paragraph';
import EmptyBox from '../../components/emptyBox';
import List from '../../components/list';
import { formatCount } from '../../components/formatNumber';
import { Cluster, Grid, Stack } from '../../components/layout';

type Range = 'week' | 'month' | 'quarter';
const ranges = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'quarter', label: 'Quarter' },
];

// A real app counts these on the server. One range drives every number on the page.
const data = {
  week: {
    stats: { comments: [1240, 1106], done: [312, 280], people: [18, 18], reply: [8_640_000, 9_200_000] },
    projects: [['Website', 540], ['Mobile App', 380], ['Docs', 320]],
    waiting: [
      ['Ben Carter asked for the new screens', '/comments/1'],
      ['Omar Reyes mentioned you in Launch plan', '/comments/2'],
      ['Review the pricing copy', '/comments/3'],
    ],
    questions: [],
  },
  month: {
    stats: { comments: [4820, 5210], done: [1190, 1004], people: [31, 27], reply: [7_800_000, 8_100_000] },
    projects: [['Website', 2010], ['Mobile App', 1500], ['Docs', 910], ['Help Center', 400]],
    waiting: [
      ['Ben Carter asked for the new screens', '/comments/1'],
      ['Omar Reyes mentioned you in Launch plan', '/comments/2'],
      ['Review the pricing copy', '/comments/3'],
      ['Confirm the release date', '/comments/4'],
      ['Approve the new onboarding text', '/comments/5'],
    ],
    questions: [['Is the new pricing public before Friday?', '/questions/1'], ['Who approves the final copy?', '/questions/2']],
  },
  quarter: {
    stats: { comments: [15_880, 12_410], done: [3950, 3210], people: [44, 36], reply: [7_200_000, 7_900_000] },
    projects: [['Website', 6100], ['Mobile App', 4800], ['Docs', 3100], ['Help Center', 1880]],
    waiting: [
      ['Ben Carter asked for the new screens', '/comments/1'],
      ['Omar Reyes mentioned you in Launch plan', '/comments/2'],
      ['Review the pricing copy', '/comments/3'],
      ['Confirm the release date', '/comments/4'],
    ],
    questions: [['Is the new pricing public before Friday?', '/questions/1'], ['Who approves the final copy?', '/questions/2'], ['Which logo should the launch page use?', '/questions/3']],
  },
} as const;

const noun: Record<Range, string> = { week: 'this week', month: 'this month', quarter: 'this quarter' };

export default function DashboardWorkFirst() {
  const [range, setRange] = useState<Range>('week');
  // The numbers load again when the range changes.
  const [loading, setLoading] = useState(false);
  // The projects section fails first, so the rest of the page shows that one section can fail alone.
  const [projectsFailed, setProjectsFailed] = useState(true);
  const [retrying, setRetrying] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const retryTimer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the requests if the example goes away before they end.
  useEffect(() => () => {
    clearTimeout(timer.current);
    clearTimeout(retryTimer.current);
  }, []);

  function changeRange(next: string) {
    clearTimeout(timer.current);
    setRange(next as Range);
    setLoading(true);
    // Stands in for the request to the server.
    timer.current = setTimeout(() => setLoading(false), 600);
  }

  function tryAgain() {
    if (retrying) return;
    setRetrying(true);
    retryTimer.current = setTimeout(() => {
      setRetrying(false);
      setProjectsFailed(false);
    }, 1200);
  }

  const d = data[range];
  const period = range;
  const projectTotal = d.projects.reduce((sum, p) => sum + p[1], 0);
  const waitingCount: number = d.waiting.length;

  const sidebar = (
    <Navigation aria-label="Main">
      <Paragraph size="body1" measure="none">Acme</Paragraph>
      {[
        { label: 'Dashboard', icon: LayoutDashboard, href: '/dashboard' },
        { label: 'Comments', icon: MessageSquare, href: '/comments' },
        { label: 'Projects', icon: FolderKanban, href: '/projects' },
      ].map(({ label, icon, href }) => (
        <MenuItem
          key={href}
          size="small"
          label={label}
          icon={icon}
          href={href}
          isSelected={href === '/dashboard'}
          aria-current={href === '/dashboard' ? 'page' : undefined}
          onClick={(event: { preventDefault: () => void }) => {
            // A real app lets the link go to its page. The example stays here.
            event.preventDefault();
          }}
        />
      ))}
    </Navigation>
  );

  const statRow = (
    <SettingsSection key="stats" title={`Numbers ${noun[range]}`} id="dashboard-stats">
      <Grid compact columns={4} from="lg">
        <StatTile label="New comments" value={d.stats.comments[0]} previous={d.stats.comments[1]} period={period} loading={loading} />
        <StatTile label="Marked done" value={d.stats.done[0]} previous={d.stats.done[1]} period={period} loading={loading} />
        <StatTile label="People engaged" value={d.stats.people[0]} previous={d.stats.people[1]} period={period} loading={loading} />
        <StatTile label="Average reply time" value={d.stats.reply[0]} format="duration" previous={d.stats.reply[1]} period={period} loading={loading} />
      </Grid>
    </SettingsSection>
  );

  const projects = (
    <SettingsSection key="projects" title="Projects" description={`${formatCount(projectTotal)} comments ${noun[range]}, by project`} id="dashboard-projects">
      {projectsFailed ? (
        <>
          {/* Only this section failed. The rest of the page still shows. */}
          <Alert type="error" variant="inline" message="Could not load projects." autoDismiss={false} />
          <Cluster>
            <Button size="small" type="primary" state="enabled" label="Try Again" loading={retrying} onClickButton={tryAgain} />
          </Cluster>
        </>
      ) : loading ? (
        <Skeleton variant="text" lines={3} label="Loading projects" />
      ) : (
        <List
          size="body2"
          items={d.projects.map(([name, count]) => (
            <Progress key={name} kind="share" label={name} value={count} max={projectTotal} unit="comments" />
          ))}
        />
      )}
    </SettingsSection>
  );

  const waiting = (
    <SettingsSection key="waiting" title={loading ? 'Waiting on you' : `${formatCount(waitingCount)} ${waitingCount === 1 ? 'comment' : 'comments'} waiting on you`} description={`Asked of you ${noun[range]}`} id="dashboard-waiting">
      {loading ? (
        <Skeleton variant="text" lines={3} label="Loading what waits on you" />
      ) : (
      <Stack gap="small">
        {d.waiting.map(([text, href]) => (
          <MenuItem
            key={href}
            size="medium"
            label={text}
            href={href}
            onClick={(event: { preventDefault: () => void }) => {
              // A real app lets the link go to its page. The example stays here.
              event.preventDefault();
            }}
          />
        ))}
      </Stack>
      )}
    </SettingsSection>
  );

  const questions = (
    <SettingsSection key="questions" title="Questions from your agents" id="dashboard-questions">
      {loading ? (
        <Skeleton variant="text" lines={2} label="Loading questions" />
      ) : d.questions.length === 0 ? (
        // A section with nothing keeps its place and says what will fill it.
        <EmptyBox size="small" text={`No questions from your agents ${noun[range]}`} secondText="Questions your agents ask you appear here." />
      ) : (
        <Stack gap="small">
          {d.questions.map(([text, href]) => (
            <MenuItem
              key={href}
              size="medium"
              label={text}
              href={href}
              onClick={(event: { preventDefault: () => void }) => {
                // A real app lets the link go to its page. The example stays here.
                event.preventDefault();
              }}
            />
          ))}
        </Stack>
      )}
    </SettingsSection>
  );

  return (
    <AppShell title="Dashboard" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Stack gap="xlarge">
        {/* One range drives every number below, and each heading says which one. */}
        {/* Below md the range switch takes its own line under the title. */}
        <TitleBar
          title="Dashboard"
          actionsBelow
          actions={<SegmentedControl size="small" width="fit" aria-label="Range" options={ranges} value={range} onChange={changeRange} />}
        />
        {waiting}
        {questions}
        {statRow}
        {projects}
      </Stack>
    </AppShell>
  );
}
