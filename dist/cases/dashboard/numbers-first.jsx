'use client';
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { useEffect, useRef, useState } from 'react';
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
import BarChart from '../../components/barChart';
import { formatCount } from '../../components/formatNumber';
import { Cluster, Grid, Stack } from '../../components/layout';
var ranges = [
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'quarter', label: 'Quarter' },
];
// A real app counts these on the server. One range drives every number on the page.
var data = {
    week: {
        stats: { comments: [1240, 1106], done: [312, 280], people: [18, 18], reply: [8640000, 9200000] },
        projects: [['Website', 540], ['Mobile App', 380], ['Docs', 320]],
        waiting: [
            ['Ben Carter asked for the new screens', '/comments/1'],
            ['Omar Reyes mentioned you in Launch plan', '/comments/2'],
            ['Review the pricing copy', '/comments/3'],
        ],
        questions: [],
    },
    month: {
        stats: { comments: [4820, 5210], done: [1190, 1004], people: [31, 27], reply: [7800000, 8100000] },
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
        stats: { comments: [15880, 12410], done: [3950, 3210], people: [44, 36], reply: [7200000, 7900000] },
        projects: [['Website', 6100], ['Mobile App', 4800], ['Docs', 3100], ['Help Center', 1880]],
        waiting: [
            ['Ben Carter asked for the new screens', '/comments/1'],
            ['Omar Reyes mentioned you in Launch plan', '/comments/2'],
            ['Review the pricing copy', '/comments/3'],
            ['Confirm the release date', '/comments/4'],
        ],
        questions: [['Is the new pricing public before Friday?', '/questions/1'], ['Who approves the final copy?', '/questions/2'], ['Which logo should the launch page use?', '/questions/3']],
    },
};
var noun = { week: 'this week', month: 'this month', quarter: 'this quarter' };
var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// 'Nov 14' for the day `back` days before Nov 16, 2026. Written from UTC, so the server and the browser agree.
function day(back) {
    var d = new Date(Date.UTC(2026, 10, 16 - back));
    return "".concat(months[d.getUTCMonth()], " ").concat(d.getUTCDate());
}
// New comments per day, adding up to the tile above. The quarter is counted by week: 13 weeks, the last from Nov 10 to Nov 16.
var week = [152, 168, 149, 181, 190, 186, 214];
var month = __spreadArray([144, 157, 148, 162, 153, 145, 159, 150, 164, 155, 147, 160, 152, 166, 157, 149, 162, 153, 168, 159, 151, 164, 155], week, true);
var quarter = [1181, 1234, 1216, 1198, 1251, 1233, 1215, 1197, 1250, 1232, 1214, 1219, 1240];
var perDay = {
    week: week.map(function (value, i) { return ({ label: day(6 - i), value: value }); }),
    month: month.map(function (value, i) { return ({ label: day(29 - i), value: value }); }),
    quarter: quarter.map(function (value, i) { return ({ label: day(6 + (12 - i) * 7), value: value }); }),
};
// The summary says what changed, written from the same data the chart draws.
function summary(range) {
    var points = perDay[range];
    var first = points[0];
    var last = points[points.length - 1];
    var when = function (p) { return (range === 'quarter' ? "in the week of ".concat(p.label) : "on ".concat(p.label)); };
    var move = last.value > first.value ? 'rose' : last.value < first.value ? 'fell' : 'stayed';
    return move === 'stayed'
        ? "Comments stayed at ".concat(formatCount(first.value), " from ").concat(first.label, " to ").concat(last.label, ".")
        : "Comments ".concat(move, " from ").concat(formatCount(first.value), " ").concat(when(first), " to ").concat(formatCount(last.value), " ").concat(when(last), ".");
}
export default function DashboardNumbersFirst() {
    var _a = useState('week'), range = _a[0], setRange = _a[1];
    // The numbers load again when the range changes.
    var _b = useState(false), loading = _b[0], setLoading = _b[1];
    // The projects section fails first, so the rest of the page shows that one section can fail alone.
    var _c = useState(true), projectsFailed = _c[0], setProjectsFailed = _c[1];
    var _d = useState(false), retrying = _d[0], setRetrying = _d[1];
    // The chart starts loaded. A real app sets this when the chart's request fails.
    var _e = useState(false), trendFailed = _e[0], setTrendFailed = _e[1];
    var _f = useState(false), trendRetrying = _f[0], setTrendRetrying = _f[1];
    var _g = useState(false), navOpen = _g[0], setNavOpen = _g[1];
    var timer = useRef();
    var retryTimer = useRef();
    var trendTimer = useRef();
    // Stops the requests if the example goes away before they end.
    useEffect(function () { return function () {
        clearTimeout(timer.current);
        clearTimeout(retryTimer.current);
        clearTimeout(trendTimer.current);
    }; }, []);
    function changeRange(next) {
        clearTimeout(timer.current);
        setRange(next);
        setLoading(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () { return setLoading(false); }, 600);
    }
    function tryAgain() {
        if (retrying)
            return;
        setRetrying(true);
        retryTimer.current = setTimeout(function () {
            setRetrying(false);
            setProjectsFailed(false);
        }, 1200);
    }
    function tryTrendAgain() {
        if (trendRetrying)
            return;
        setTrendRetrying(true);
        trendTimer.current = setTimeout(function () {
            setTrendRetrying(false);
            setTrendFailed(false);
        }, 1200);
    }
    var d = data[range];
    var period = range;
    var projectTotal = d.projects.reduce(function (sum, p) { return sum + p[1]; }, 0);
    var waitingCount = d.waiting.length;
    var sidebar = (<Navigation aria-label="Main">
      <Paragraph size="body1" measure="none">Acme</Paragraph>
      {[
            ['Dashboard', 'LayoutDashboard', '/dashboard'],
            ['Comments', 'MessageSquare', '/comments'],
            ['Projects', 'FolderKanban', '/projects'],
        ].map(function (_a) {
            var label = _a[0], icon = _a[1], href = _a[2];
            return (<MenuItem key={href} size="small" label={label} iconName={icon} href={href} isSelected={href === '/dashboard'} aria-current={href === '/dashboard' ? 'page' : undefined} onClick={function (event) {
                    // A real app lets the link go to its page. The example stays here.
                    event.preventDefault();
                }}/>);
        })}
    </Navigation>);
    var statRow = (<SettingsSection key="stats" title={"Numbers ".concat(noun[range])} id="dashboard-stats">
      <Grid compact columns={4} from="lg">
        <StatTile label="New comments" value={d.stats.comments[0]} previous={d.stats.comments[1]} period={period} loading={loading}/>
        <StatTile label="Marked done" value={d.stats.done[0]} previous={d.stats.done[1]} period={period} loading={loading}/>
        <StatTile label="People engaged" value={d.stats.people[0]} previous={d.stats.people[1]} period={period} loading={loading}/>
        <StatTile label="Average reply time" value={d.stats.reply[0]} format="duration" previous={d.stats.reply[1]} period={period} loading={loading}/>
      </Grid>
    </SettingsSection>);
    // A trend over the range goes under the stat row, over the same range.
    var trend = (<SettingsSection key="trend" title={"Comments ".concat(noun[range])} id="dashboard-trend">
      {trendFailed ? (<>
          {/* Only the chart failed, as the case 'Load failure' says. The rest of the page still shows. */}
          <Alert type="error" variant="inline" message="Could not load comments." autoDismiss={false}/>
          <Cluster>
            <Button size="small" type="primary" state="enabled" label="Try Again" loading={trendRetrying} onClickButton={tryTrendAgain}/>
          </Cluster>
        </>) : (<BarChart id="dashboard-comments-per-day" title={range === 'quarter' ? 'Comments per week' : 'Comments per day'} summary={summary(range)} data={perDay[range]} unit="comments" labelHeader={range === 'quarter' ? 'Week of' : 'Date'} loading={loading} emptyText={"No comments ".concat(noun[range])}/>)}
    </SettingsSection>);
    var projects = (<SettingsSection key="projects" title="Projects" description={"".concat(formatCount(projectTotal), " comments ").concat(noun[range], ", by project")} id="dashboard-projects">
      {projectsFailed ? (<>
          {/* Only this section failed. The rest of the page still shows. */}
          <Alert type="error" variant="inline" message="Could not load projects." autoDismiss={false}/>
          <Cluster>
            <Button size="small" type="primary" state="enabled" label="Try Again" loading={retrying} onClickButton={tryAgain}/>
          </Cluster>
        </>) : loading ? (<Skeleton variant="text" lines={3} label="Loading projects"/>) : (<List size="body2" items={d.projects.map(function (_a) {
                var name = _a[0], count = _a[1];
                return (<Progress key={name} kind="share" label={name} value={count} max={projectTotal} unit="comments"/>);
            })}/>)}
    </SettingsSection>);
    var waiting = (<SettingsSection key="waiting" title={loading ? 'Waiting on you' : "".concat(formatCount(waitingCount), " ").concat(waitingCount === 1 ? 'comment' : 'comments', " waiting on you")} description={"Asked of you ".concat(noun[range])} id="dashboard-waiting">
      {loading ? (<Skeleton variant="text" lines={3} label="Loading what waits on you"/>) : (<Stack gap="small">
        {d.waiting.map(function (_a) {
                var text = _a[0], href = _a[1];
                return (<MenuItem key={href} size="medium" label={text} href={href} onClick={function (event) {
                        // A real app lets the link go to its page. The example stays here.
                        event.preventDefault();
                    }}/>);
            })}
      </Stack>)}
    </SettingsSection>);
    var questions = (<SettingsSection key="questions" title="Questions from your agents" id="dashboard-questions">
      {loading ? (<Skeleton variant="text" lines={2} label="Loading questions"/>) : d.questions.length === 0 ? (
        // A section with nothing keeps its place and says what will fill it.
        <EmptyBox size="small" text={"No questions from your agents ".concat(noun[range])} secondText="Questions your agents ask you appear here."/>) : (<Stack gap="small">
          {d.questions.map(function (_a) {
                var text = _a[0], href = _a[1];
                return (<MenuItem key={href} size="medium" label={text} href={href} onClick={function (event) {
                        // A real app lets the link go to its page. The example stays here.
                        event.preventDefault();
                    }}/>);
            })}
        </Stack>)}
    </SettingsSection>);
    return (<AppShell title="Dashboard" navOpen={navOpen} onNavOpenChange={setNavOpen} sidebar={sidebar}>
      <Stack gap="xlarge">
        {/* One range drives every number below, and each heading says which one. */}
        {/* Below md the range switch takes its own line under the title. */}
        <TitleBar title="Dashboard" actionsBelow actions={<SegmentedControl size="small" width="fit" aria-label="Range" options={ranges} value={range} onChange={changeRange}/>}/>
        {statRow}
        {trend}
        {projects}
        {waiting}
        {questions}
      </Stack>
    </AppShell>);
}
