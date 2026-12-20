# Dashboard

A page that opens an app and says how things are going and what waits on the person.

For: an app

## Do

- Follow the rule 'A number shows its unit and never shows 0 for unknown'.
- Put the page in `AppShell`, with a `TitleBar` named 'Dashboard' and a 'Range' `SegmentedControl` as its `actions`, as the case 'Range switch' says. Set `actionsBelow` so the switch takes its own line under the title on a phone.
- Let the one range drive every number on the page, and name it in every heading and caption: 'this week'.
- Show the stat row as the case 'Stat row' says, and a share of a total as the case 'Breakdown of a total' says.
- Show a trend over the range as the case 'Chart' says, under the stat row, over the same range.
- Make each section a `SettingsSection`: a hairline, a title and its content. Do not put a section in a box.
- Put the list of what waits on the person in a section titled with its count and unit: '3 comments waiting on you'. Make each row a link.
- Show a list that can be longer than its section as the case 'Short list on a dashboard' says.
- Show `EmptyBox size="small"` in a section with nothing, as the rule 'An empty list says what will fill it' says: 'No questions from your agents this week'. Keep the section.
- Show a failed section as the case 'Load failure' says, inline with 'Try Again', and keep the rest of the page.
- Show a `Skeleton` or the tile's own loading state while the range changes. Do not show 0.

## Don't

- Do not draw a chart for one number or for a share. A trend over the range follows the case 'Chart'.
- Do not count different sections over different ranges.
- Do not replace the whole page when one section failed.
- Do not put more than four tiles in the stat row.
- Do not hide a section that has nothing, or leave it blank.
- Do not box the sections in cards.

## Option: Numbers first

Use when: The page reports how things went, for a lead who checks on a team.

Uses: `Alert`, `AppShell`, `BarChart`, `Button`, `Cluster`, `EmptyBox`, `Grid`, `List`, `MenuItem`, `Navigation`, `Paragraph`, `Progress`, `SegmentedControl`, `SettingsSection`, `Skeleton`, `Stack`, `StatTile`, `TitleBar`, `formatCount`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { FolderKanban, LayoutDashboard, MessageSquare } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import TitleBar from 'oneslash-design-system/components/titleBar';
import SegmentedControl from 'oneslash-design-system/components/segmentedControl';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import StatTile from 'oneslash-design-system/components/statTile';
import Progress from 'oneslash-design-system/components/progress';
import Skeleton from 'oneslash-design-system/components/skeleton';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import Paragraph from 'oneslash-design-system/components/paragraph';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import List from 'oneslash-design-system/components/list';
import BarChart from 'oneslash-design-system/components/barChart';
import { formatCount } from 'oneslash-design-system/components/formatNumber';
import { Cluster, Grid, Stack } from 'oneslash-design-system/components/layout';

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

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// 'Nov 14' for the day `back` days before Nov 16, 2026. Written from UTC, so the server and the browser agree.
function day(back: number) {
  const d = new Date(Date.UTC(2026, 10, 16 - back));
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}`;
}

// New comments per day, adding up to the tile above. The quarter is counted by week: 13 weeks, the last from Nov 10 to Nov 16.
const week = [152, 168, 149, 181, 190, 186, 214];
const month = [144, 157, 148, 162, 153, 145, 159, 150, 164, 155, 147, 160, 152, 166, 157, 149, 162, 153, 168, 159, 151, 164, 155, ...week];
const quarter = [1181, 1234, 1216, 1198, 1251, 1233, 1215, 1197, 1250, 1232, 1214, 1219, 1240];
const perDay: Record<Range, { label: string; value: number }[]> = {
  week: week.map((value, i) => ({ label: day(6 - i), value })),
  month: month.map((value, i) => ({ label: day(29 - i), value })),
  quarter: quarter.map((value, i) => ({ label: day(6 + (12 - i) * 7), value })),
};

// The summary says what changed, written from the same data the chart draws.
function summary(range: Range) {
  const points = perDay[range];
  const first = points[0];
  const last = points[points.length - 1];
  const when = (p: { label: string }) => (range === 'quarter' ? `in the week of ${p.label}` : `on ${p.label}`);
  const move = last.value > first.value ? 'rose' : last.value < first.value ? 'fell' : 'stayed';
  return move === 'stayed'
    ? `Comments stayed at ${formatCount(first.value)} from ${first.label} to ${last.label}.`
    : `Comments ${move} from ${formatCount(first.value)} ${when(first)} to ${formatCount(last.value)} ${when(last)}.`;
}

export default function DashboardNumbersFirst() {
  const [range, setRange] = useState<Range>('week');
  // The numbers load again when the range changes.
  const [loading, setLoading] = useState(false);
  // The projects section fails first, so the rest of the page shows that one section can fail alone.
  const [projectsFailed, setProjectsFailed] = useState(true);
  const [retrying, setRetrying] = useState(false);
  // The chart starts loaded. A real app sets this when the chart's request fails.
  const [trendFailed, setTrendFailed] = useState(false);
  const [trendRetrying, setTrendRetrying] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  const retryTimer = useRef<ReturnType<typeof setTimeout>>();
  const trendTimer = useRef<ReturnType<typeof setTimeout>>();

  // Stops the requests if the example goes away before they end.
  useEffect(() => () => {
    clearTimeout(timer.current);
    clearTimeout(retryTimer.current);
    clearTimeout(trendTimer.current);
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

  function tryTrendAgain() {
    if (trendRetrying) return;
    setTrendRetrying(true);
    trendTimer.current = setTimeout(() => {
      setTrendRetrying(false);
      setTrendFailed(false);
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

  // A trend over the range goes under the stat row, over the same range.
  const trend = (
    <SettingsSection key="trend" title={`Comments ${noun[range]}`} id="dashboard-trend">
      {trendFailed ? (
        <>
          {/* Only the chart failed, as the case 'Load failure' says. The rest of the page still shows. */}
          <Alert type="error" variant="inline" message="Could not load comments." autoDismiss={false} />
          <Cluster>
            <Button size="small" type="primary" state="enabled" label="Try Again" loading={trendRetrying} onClickButton={tryTrendAgain} />
          </Cluster>
        </>
      ) : (
        <BarChart
          id="dashboard-comments-per-day"
          title={range === 'quarter' ? 'Comments per week' : 'Comments per day'}
          summary={summary(range)}
          data={perDay[range]}
          unit="comments"
          labelHeader={range === 'quarter' ? 'Week of' : 'Date'}
          loading={loading}
          emptyText={`No comments ${noun[range]}`}
        />
      )}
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
        {statRow}
        {trend}
        {projects}
        {waiting}
        {questions}
      </Stack>
    </AppShell>
  );
}
```

## Option: Work first

Use when: The person starts their day here, so what waits on them comes before the numbers.

Uses: `Alert`, `AppShell`, `Button`, `Cluster`, `EmptyBox`, `Grid`, `List`, `MenuItem`, `Navigation`, `Paragraph`, `Progress`, `SegmentedControl`, `SettingsSection`, `Skeleton`, `Stack`, `StatTile`, `TitleBar`, `formatCount`

```tsx
'use client';
import { useEffect, useRef, useState } from 'react';
import { FolderKanban, LayoutDashboard, MessageSquare } from 'lucide-react';
import AppShell from 'oneslash-design-system/components/appShell';
import TitleBar from 'oneslash-design-system/components/titleBar';
import SegmentedControl from 'oneslash-design-system/components/segmentedControl';
import SettingsSection from 'oneslash-design-system/components/settingsSection';
import Navigation from 'oneslash-design-system/components/navigation';
import MenuItem from 'oneslash-design-system/components/menuItem';
import StatTile from 'oneslash-design-system/components/statTile';
import Progress from 'oneslash-design-system/components/progress';
import Skeleton from 'oneslash-design-system/components/skeleton';
import Alert from 'oneslash-design-system/components/alert';
import Button from 'oneslash-design-system/components/button';
import Paragraph from 'oneslash-design-system/components/paragraph';
import EmptyBox from 'oneslash-design-system/components/emptyBox';
import List from 'oneslash-design-system/components/list';
import { formatCount } from 'oneslash-design-system/components/formatNumber';
import { Cluster, Grid, Stack } from 'oneslash-design-system/components/layout';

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
```

## Native

On Apple use a `List` of `Section`s in a `NavigationStack`, with a `Picker` in the `.segmented` style in the toolbar. On Android use a `LazyColumn` with a `SingleChoiceSegmentedButtonRow` in the top bar. Draw a trend over the range with Swift Charts as the case 'Chart' says; on Android draw it on a `Canvas` or show the table.
