import React from "react";
import LineChart from "../components/lineChart";
var meta = {
    title: "Components/LineChart",
    component: LineChart,
    decorators: [
        function (Story) { return (<div style={{ maxWidth: "640px" }}>
        <Story />
      </div>); },
    ],
};
export default meta;
// Nov 3 to Nov 16, 2026
var days = Array.from({ length: 14 }, function (_, i) {
    var day = new Date(Date.UTC(2026, 10, 3 + i));
    return "".concat(day.toLocaleString("en-US", { month: "short", timeZone: "UTC" }), " ").concat(day.getUTCDate());
});
export var OneSeries = {
    render: function () { return (<LineChart id="one-series" title="Comments per day" summary="Comments rose from 31 on Nov 3 to 72 on Nov 16." labels={days} series={[{ name: "comments", values: [31, 35, 33, 40, 38, 44, 42, 47, 52, 49, 58, 61, 66, 72] }]}/>); },
};
// Nov 8 has no data for either series
export var TwoSeries = {
    tags: ["shell"],
    render: function () { return (<LineChart id="two-series" title="Tasks opened and done" summary="More tasks were opened than done on every day. Nov 8 has no data." labels={days} series={[
            { name: "opened", values: [24, 28, 26, 31, 35, null, 33, 38, 42, 40, 47, 58, 51, 55] },
            { name: "done", values: [15, 19, 22, 20, 26, null, 25, 29, 31, 34, 36, 41, 44, 46] },
        ]}/>); },
};
export var OnePoint = {
    render: function () { return (<LineChart id="one-point" title="Comments per day" summary="The first day counted, Nov 16, had 72 comments." labels={["Nov 16"]} series={[{ name: "comments", values: [72] }]}/>); },
};
export var Huge = {
    render: function () { return (<LineChart id="huge" title="Comments per day" summary="Comments stayed near 1.2 million a day from Nov 10 to Nov 16." labels={days.slice(7)} series={[{ name: "comments", values: [1180420, 1201903, 1195288, 1210775, 1222014, 1219640, 1234567] }]}/>); },
};
