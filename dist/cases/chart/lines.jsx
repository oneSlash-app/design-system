'use client';
import { useEffect, useRef, useState } from 'react';
import TitleBar from '../../components/titleBar';
import SegmentedControl from '../../components/segmentedControl';
import SettingsSection from '../../components/settingsSection';
import LineChart from '../../components/lineChart';
import { formatCount } from '../../components/formatNumber';
import { Center, Stack } from '../../components/layout';
var ranges = [
    { value: 'week', label: 'Week' },
    { value: 'month', label: 'Month' },
    { value: 'quarter', label: 'Quarter' },
];
var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// 'Nov 14' for the day `back` days before Nov 16, 2026. Written from UTC, so the server and the browser agree.
function day(back) {
    var d = new Date(Date.UTC(2026, 10, 16 - back));
    return "".concat(months[d.getUTCMonth()], " ").concat(d.getUTCDate());
}
// A real app counts these on the server. Both lines count threads, so they share one unit and one scale.
var openedMonth = Array.from({ length: 30 }, function (_, i) { return 18 + Math.round(i * 0.9) + ((i * 5) % 7); });
var doneMonth = Array.from({ length: 30 }, function (_, i) { return 12 + Math.round(i * 0.8) + ((i * 3) % 5); });
var data = {
    week: { labels: Array.from({ length: 7 }, function (_, i) { return day(6 - i); }), opened: openedMonth.slice(23), done: doneMonth.slice(23) },
    month: { labels: Array.from({ length: 30 }, function (_, i) { return day(29 - i); }), opened: openedMonth, done: doneMonth },
    // The quarter is counted by week: 13 weeks, the last from Nov 10 to Nov 16.
    quarter: {
        labels: Array.from({ length: 13 }, function (_, i) { return day(6 + (12 - i) * 7); }),
        opened: [150, 162, 158, 171, 166, 180, 177, 189, 196, 204, 199, 221, 238],
        done: [131, 140, 149, 152, 160, 158, 169, 171, 180, 186, 192, 201, 214],
    },
};
var noun = { week: 'this week', month: 'this month', quarter: 'this quarter' };
// The summary says what changed, written from the same data the chart draws.
function summary(_a, range) {
    var labels = _a.labels, opened = _a.opened, done = _a.done;
    var when = function (i) { return (range === 'quarter' ? "in the week of ".concat(labels[i]) : "on ".concat(labels[i])); };
    var last = labels.length - 1;
    var move = function (list) { return (list[last] > list[0] ? 'rose' : list[last] < list[0] ? 'fell' : 'stayed'); };
    return "Threads opened ".concat(move(opened), " from ").concat(formatCount(opened[0]), " ").concat(when(0), " to ").concat(formatCount(opened[last]), " ").concat(when(last), ", and threads done ").concat(move(done), " from ").concat(formatCount(done[0]), " to ").concat(formatCount(done[last]), ".");
}
export default function ChartLines() {
    // A trend needs more than a few points, so this chart opens on the month.
    var _a = useState('month'), range = _a[0], setRange = _a[1];
    // The numbers load again when the range changes.
    var _b = useState(false), loading = _b[0], setLoading = _b[1];
    var timer = useRef();
    // Stops the request if the example goes away before it ends.
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    function changeRange(next) {
        clearTimeout(timer.current);
        setRange(next);
        setLoading(true);
        // Stands in for the request to the server.
        timer.current = setTimeout(function () { return setLoading(false); }, 600);
    }
    var counts = data[range];
    return (<Center width="page">
      <Stack gap="xlarge">
        {/* The dashboard's one range drives the chart too. Below md the switch takes its own line under the title. */}
        <TitleBar title="Dashboard" actionsBelow actions={<SegmentedControl size="small" width="fit" aria-label="Range" options={ranges} value={range} onChange={changeRange}/>}/>
        <SettingsSection title={"Threads ".concat(noun[range])} description={"Opened and marked done, ".concat(range === 'quarter' ? 'per week' : 'per day', ", from ").concat(counts.labels[0], " to Nov 16, 2026")} id="chart-lines-threads">
          {/* Two series in one unit. A third would go in a chart of its own. */}
          <LineChart id="chart-lines-opened-done" title={"Opened and done ".concat(noun[range])} summary={summary(counts, range)} labels={counts.labels} series={[
            { name: 'opened', values: counts.opened },
            { name: 'done', values: counts.done },
        ]} unit="threads" labelHeader={range === 'quarter' ? 'Week of' : 'Date'} loading={loading} emptyText={"No threads opened or done ".concat(noun[range])}/>
        </SettingsSection>
      </Stack>
    </Center>);
}
