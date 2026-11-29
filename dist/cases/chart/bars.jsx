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
import TitleBar from '../../components/titleBar';
import SegmentedControl from '../../components/segmentedControl';
import SettingsSection from '../../components/settingsSection';
import BarChart from '../../components/barChart';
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
// A real app counts these on the server. The last seven days are the week.
var week = [40, 46, 38, 52, 58, 61, 72];
var month = __spreadArray(__spreadArray([], Array.from({ length: 23 }, function (_, i) { return 28 + Math.round(i * 0.8) + ((i * 7) % 5) * 3; }), true), week, true);
// The quarter is counted by week: 13 weeks, the last from Nov 10 to Nov 16.
var quarter = [236, 251, 228, 262, 270, 249, 281, 290, 276, 302, 311, 334, 367];
var data = {
    week: week.map(function (value, i) { return ({ label: day(6 - i), value: value }); }),
    month: month.map(function (value, i) { return ({ label: day(29 - i), value: value }); }),
    quarter: quarter.map(function (value, i) { return ({ label: day(6 + (12 - i) * 7), value: value }); }),
};
var noun = { week: 'this week', month: 'this month', quarter: 'this quarter' };
// The summary says what changed, written from the same data the chart draws. A day with no data (null)
// is left out, never read as 0: the summary runs from the first day with data to the last.
function summary(points, range) {
    var known = points.filter(function (p) { return p.value !== null; });
    if (known.length === 0)
        return "No comments were counted ".concat(noun[range], ".");
    var first = known[0];
    var last = known[known.length - 1];
    var when = function (p) { return (range === 'quarter' ? "in the week of ".concat(p.label) : "on ".concat(p.label)); };
    if (known.length === 1)
        return "Comments were counted only ".concat(when(first), ": ").concat(formatCount(first.value), ".");
    var move = last.value > first.value ? 'rose' : last.value < first.value ? 'fell' : 'stayed';
    return move === 'stayed'
        ? "Comments stayed at ".concat(formatCount(first.value), " from ").concat(first.label, " to ").concat(last.label, ".")
        : "Comments ".concat(move, " from ").concat(formatCount(first.value), " ").concat(when(first), " to ").concat(formatCount(last.value), " ").concat(when(last), ".");
}
export default function ChartBars() {
    var _a = useState('week'), range = _a[0], setRange = _a[1];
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
    var points = data[range];
    // The total adds the days with data, and says so when a day has none.
    var total = points.reduce(function (sum, p) { var _a; return sum + ((_a = p.value) !== null && _a !== void 0 ? _a : 0); }, 0);
    var gap = points.some(function (p) { return p.value === null; });
    return (<Center width="page">
      <Stack gap="xlarge">
        {/* The dashboard's one range drives the chart too. Below md the switch takes its own line under the title. */}
        <TitleBar title="Dashboard" actionsBelow actions={<SegmentedControl size="small" width="fit" aria-label="Range" options={ranges} value={range} onChange={changeRange}/>}/>
        <SettingsSection title={"Comments ".concat(noun[range])} description={"".concat(formatCount(total), " comments ").concat(gap ? 'on the days with data ' : '', "from ").concat(points[0].label, " to Nov 16, 2026")} id="chart-bars-comments">
          <BarChart id="chart-bars-per-day" title={range === 'quarter' ? 'Comments per week' : 'Comments per day'} summary={summary(points, range)} data={points} unit="comments" labelHeader={range === 'quarter' ? 'Week of' : 'Date'} loading={loading} emptyText={"No comments ".concat(noun[range])}/>
        </SettingsSection>
      </Stack>
    </Center>);
}
