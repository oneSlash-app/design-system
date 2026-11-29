var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React, { useState } from "react";
import Pagination from "../components/pagination";
var meta = {
    title: "Components/Pagination",
    component: Pagination,
    argTypes: {
        page: { control: "number" },
        pageCount: { control: "number" },
        "aria-label": { control: "text" },
        variant: { control: "select", options: ["default", "compact"] },
        scrollTargetId: { control: "text" },
    },
    decorators: [function (Story) { return <div style={{ width: 360, padding: 16 }}><Story /></div>; }],
};
export default meta;
function Demo(props) {
    var _a = useState(props.page), page = _a[0], setPage = _a[1];
    return <Pagination {...props} page={page} onPageChange={setPage}/>;
}
export var Default = {
    args: { page: 3, pageCount: 12 },
    render: function (args) { return <Demo {...args}/>; },
};
export var Compact = {
    args: { page: 2, pageCount: 5, variant: "compact", "aria-label": "Invoice pages" },
    render: function (args) { return <Demo {...args}/>; },
};
// For tests/interactions.spec.ts only: starts on `page` of `pageCount` and prints every page it is asked for
function ProbeDemo(_a) {
    var first = _a.page, pageCount = _a.pageCount;
    var _b = useState(first), page = _b[0], setPage = _b[1];
    var _c = useState([]), calls = _c[0], setCalls = _c[1];
    return (<div>
      <button type="button">Before</button>
      <Pagination page={page} pageCount={pageCount} onPageChange={function (p) {
            setPage(p);
            setCalls(function (c) { return __spreadArray(__spreadArray([], c, true), [p], false); });
        }}/>
      <p data-testid="calls">{calls.join(",")}</p>
    </div>);
}
export var Probe = {
    tags: ["!dev", "!autodocs", "test-only"],
    args: { page: 1, pageCount: 500 },
    render: function (args) { return <ProbeDemo page={args.page} pageCount={args.pageCount}/>; },
};
// For tests/interactions.spec.ts only: the table (here a heading) is far below the controls, so a page change scrolls to it
function ScrollProbeDemo() {
    var _a = useState(1), page = _a[0], setPage = _a[1];
    return (<div>
      <Pagination page={page} pageCount={5} onPageChange={setPage} scrollTargetId="pagination-probe-table"/>
      <div style={{ height: 2400 }}/>
      <h2 id="pagination-probe-table">Table</h2>
      <div style={{ height: 2400 }}/>
    </div>);
}
export var ScrollProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <ScrollProbeDemo />; },
};
