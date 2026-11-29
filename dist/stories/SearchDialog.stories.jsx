var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
import React, { useEffect, useRef, useState } from "react";
import SearchDialog from "../components/searchDialog";
import Button from "../components/button";
var meta = {
    title: "Components/SearchDialog",
    component: SearchDialog,
};
export default meta;
var entries = [
    { group: "Docs", id: "launch-plan", title: "Launch plan", excerpt: "The plan for the spring launch, with the dates and who owns each step.", href: "#launch-plan", iconName: "FileText", secondLabel: "Acme Design" },
    { group: "Docs", id: "pricing-notes", title: "Pricing notes", excerpt: "Free, Pro and Business, and what each plan includes.", href: "#pricing-notes", iconName: "FileText", secondLabel: "Acme Marketing" },
    { group: "Docs", id: "hiring-plan", title: "Hiring plan", excerpt: "Two designers and one engineer before the launch.", href: "#hiring-plan", iconName: "FileText", secondLabel: "Acme Engineering" },
    { group: "Docs", id: "cpp-client", title: "C++ (beta) client", excerpt: "Install the C++ (beta) client and sign in with an API key.", href: "#cpp-client", iconName: "FileText", secondLabel: "Acme Engineering" },
    { group: "Tasks", id: "press-kit", title: "Update the press kit", excerpt: "New screenshots for the launch plan.", href: "#press-kit", iconName: "SquareCheck", secondLabel: "Acme Design" },
    { group: "Tasks", id: "design-review", title: "Plan the design review", href: "#design-review", iconName: "SquareCheck", secondLabel: "Acme Design" },
    // Ids are unique within a group only: this channel shares its id with the doc above
    { group: "Channels", id: "launch-plan", title: "launch-plan", href: "#launch-channel", iconName: "Hash", secondLabel: "Acme Design" },
];
// Every word typed must appear in the title or the excerpt
function find(query) {
    var words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    var hits = entries.filter(function (e) { return words.every(function (w) { var _a; return "".concat(e.title, " ").concat((_a = e.excerpt) !== null && _a !== void 0 ? _a : "").toLowerCase().includes(w); }); });
    return ["Docs", "Tasks", "Channels"]
        .map(function (label) { return ({ label: label, items: hits.filter(function (e) { return e.group === label; }).map(function (_a) {
            var _g = _a.group, item = __rest(_a, ["group"]);
            return item;
        }) }); })
        .filter(function (g) { return g.items.length > 0; });
}
var recent = entries.slice(0, 3).map(function (_a) {
    var _g = _a.group, item = __rest(_a, ["group"]);
    return item;
});
// The caller's side: fetch on each change, show 'loading' while waiting, and drop a reply for an older query.
function SearchDemo(_a) {
    var initialQuery = _a.initialQuery, delay = _a.delay, failFirst = _a.failFirst, failAll = _a.failAll;
    var _b = useState(true), open = _b[0], setOpen = _b[1];
    var _c = useState(initialQuery), query = _c[0], setQuery = _c[1];
    var _d = useState(function () { return (initialQuery.trim() ? find(initialQuery) : []); }), groups = _d[0], setGroups = _d[1];
    var _e = useState(function () {
        return initialQuery.trim() ? (failAll || failFirst ? "error" : "done") : "idle";
    }), status = _e[0], setStatus = _e[1];
    var latest = useRef(0);
    var requests = useRef(failFirst && initialQuery.trim() ? 1 : 0);
    var timers = useRef([]);
    useEffect(function () { return function () { return timers.current.forEach(clearTimeout); }; }, []);
    function search(q) {
        var token = ++latest.current;
        if (!q.trim()) {
            setGroups([]);
            setStatus("idle");
            return;
        }
        setStatus("loading");
        var n = requests.current++;
        var wait = q.trim().toLowerCase().startsWith("slow") ? 2000 : delay;
        timers.current.push(setTimeout(function () {
            // A reply for an older query is dropped, so the results always answer what is in the field
            if (token !== latest.current)
                return;
            if (failAll || (failFirst && n === 0)) {
                setStatus("error");
                return;
            }
            setGroups(find(q));
            setStatus("done");
        }, wait));
    }
    return (<div>
      <Button size="medium" type="secondary" state="enabled" label="Search" decoIcon="Search" aria-haspopup="dialog" onClickButton={function () { return setOpen(true); }}/>
      <SearchDialog isOpen={open} onClose={function () { return setOpen(false); }} query={query} onQueryChange={function (q) {
            setQuery(q);
            search(q);
        }} groups={groups} status={status} onRetry={function () { return search(query); }} recent={recent} placeholder="Search docs, tasks and channels"/>
    </div>);
}
var argTypes = {
    initialQuery: { control: "text" },
    delay: { control: "number" },
    failFirst: { control: "boolean" },
    failAll: { control: "boolean" },
};
// Open on the first render with results for 'plan', grouped, the words marked.
export var Results = {
    args: { initialQuery: "plan", delay: 200, failFirst: false, failAll: false },
    argTypes: argTypes,
    render: function (args) { return <SearchDemo {...args}/>; },
};
// No results by default. Set failAll for the failure, or a long delay and type for 'Searching'.
export var States = {
    args: { initialQuery: "roadmap", delay: 200, failFirst: false, failAll: false },
    argTypes: argTypes,
    render: function (args) { return <SearchDemo {...args}/>; },
};
// For tests/interactions.spec.ts: the same caller, opened empty, args from the URL.
export var Probe = {
    tags: ["!dev", "!autodocs", "test-only"],
    args: { initialQuery: "", delay: 50, failFirst: false, failAll: false },
    render: function (args) { return <SearchDemo {...args}/>; },
};
