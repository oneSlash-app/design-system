var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import OnThisPage from "../components/onThisPage";
import SiteHeader from "../components/siteHeader";
import PageShell from "../components/pageShell";
import Heading from "../components/heading";
import Paragraph from "../components/paragraph";
var meta = {
    title: "Components/OnThisPage",
    component: OnThisPage,
    parameters: { layout: "fullscreen" },
};
export default meta;
var Bleed = function (_a) {
    var children = _a.children;
    return <div style={{ margin: "-1rem" }}>{children}</div>;
};
var items = [
    { id: "overview", label: "Overview" },
    { id: "set-up", label: "Set up" },
    { id: "invite-people", label: "Invite people", level: 3 },
    { id: "billing", label: "Billing" },
    { id: "close-account", label: "Close your account" },
];
// The first sections are tall; the last two are short, so neither can ever scroll up to the top
var heights = ["70vh", "70vh", "70vh", "160px", "120px"];
var Sections = function () { return (<>
    {items.map(function (item, i) { return (<section key={item.id} style={{ minHeight: heights[i] }}>
        <Heading level={item.level === 3 ? 3 : 2} size={item.level === 3 ? "h6" : "h5"} id={item.id}>
          {item.label}
        </Heading>
        <Paragraph tone="secondary">Dana Lee set up Acme for the team. Ben Carter and Omar Reyes join next week.</Paragraph>
      </section>); })}
  </>); };
// The marker beside the current heading, on a page in two columns
export var LongPage = {
    render: function () { return (<Bleed>
      <div style={{ display: "flex", gap: "32px", padding: "32px", alignItems: "flex-start" }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Sections />
        </div>
        <div style={{ position: "sticky", top: "32px", width: "220px", flexShrink: 0 }}>
          <OnThisPage items={items}/>
        </div>
      </div>
    </Bleed>); },
};
// For tests/interactions.spec.ts only: PageShell's aside from xl, a long page with a short last section
export var Probe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <PageShell id="main" aside={<OnThisPage items={items}/>}>
        <Sections />
      </PageShell>
    </Bleed>); },
};
// For tests/interactions.spec.ts only: PageShell's aside on the left (asideSide="start") from xl
export var AsideStartProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <PageShell id="main" asideSide="start" aside={<OnThisPage items={items}/>}>
        <Sections />
      </PageShell>
    </Bleed>); },
};
// For tests/interactions.spec.ts only: a SiteHeader above PageShell's aside and OnThisPage
export var HeaderProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <SiteHeader brand={{ href: "/", name: "Acme" }} links={[{ label: "Docs", href: "#docs", current: true }, { label: "Pricing", href: "#pricing" }]}/>
      <PageShell id="main" tabIndex={-1} aside={<OnThisPage items={items}/>}>
        <style>{"h2, h3 { scroll-margin-top: var(--os-header-offset, 0px); }"}</style>
        <Sections />
      </PageShell>
    </Bleed>); },
};
// Does what the browser does on a server-rendered page: jump to the #hash before any effect runs, so before
// SiteHeader has set --os-header-offset (a layout effect runs before every passive effect)
// With scrolledOn, the person then scrolls to the end, still before the header publishes
// With scrolledBy, the person scrolls that far from the heading instead
var JumpToHash = function (_a) {
    var _b = _a.scrolledOn, scrolledOn = _b === void 0 ? false : _b, _c = _a.scrolledBy, scrolledBy = _c === void 0 ? 0 : _c;
    var jumped = useRef(false);
    useLayoutEffect(function () {
        var _a;
        // The browser jumps once, also when StrictMode runs effects twice
        if (jumped.current)
            return;
        jumped.current = true;
        var id = decodeURIComponent(window.location.hash.slice(1));
        if (id)
            (_a = document.getElementById(id)) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: "start", behavior: "instant" });
        if (scrolledOn)
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
        if (scrolledBy)
            window.scrollBy({ top: scrolledBy, behavior: "instant" });
    }, [scrolledOn, scrolledBy]);
    return null;
};
// For tests/interactions.spec.ts only: HeaderProbe opened with a #hash, with the headings on the page before the header publishes
export var HashProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <SiteHeader brand={{ href: "/", name: "Acme" }} links={[{ label: "Docs", href: "#docs", current: true }, { label: "Pricing", href: "#pricing" }]}/>
      <PageShell id="main" tabIndex={-1} aside={<OnThisPage items={items}/>}>
        <style>{"h2, h3 { scroll-margin-top: var(--os-header-offset, 0px); }"}</style>
        <Sections />
      </PageShell>
      <JumpToHash />
    </Bleed>); },
};
// For tests/interactions.spec.ts only: HashProbe, but scrolled on past the #hash heading before the header publishes
export var HashScrolledProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <SiteHeader brand={{ href: "/", name: "Acme" }} links={[{ label: "Docs", href: "#docs", current: true }, { label: "Pricing", href: "#pricing" }]}/>
      <PageShell id="main" tabIndex={-1} aside={<OnThisPage items={items}/>}>
        <style>{"h2, h3 { scroll-margin-top: var(--os-header-offset, 0px); }"}</style>
        <Sections />
      </PageShell>
      <JumpToHash scrolledOn/>
    </Bleed>); },
};
// For tests/interactions.spec.ts only: Probe with the address replaced and the heading kept in view. Scroll anchoring
// is off, as in a browser without it, so only OnThisPage can hold the heading when something loads above it
export var KeepProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <style>{"html, body { overflow-anchor: none; }"}</style>
      <PageShell id="main" aside={<OnThisPage items={items} history="replace" keepInView/>}>
        <Sections />
      </PageShell>
    </Bleed>); },
};
var months = [
    { id: "november", label: "November 2026" },
    { id: "october", label: "October 2026" },
    { id: "september", label: "September 2026" },
    { id: "august", label: "August 2026" },
    { id: "july", label: "July 2026" },
];
var headerLinks = [{ label: "Docs", href: "#docs" }, { label: "Changelog", href: "#changelog", current: true }];
// Four tall months, then one too short to ever reach the line under the row
var Months = function (_a) {
    var ownMargin = _a.ownMargin, _b = _a.entry, entry = _b === void 0 ? false : _b;
    return (<>
    {months.map(function (month, i) { return (<section key={month.id} style={{ minHeight: i < 4 ? "110vh" : "160px" }}>
        {ownMargin ? (<h2 id={month.id} style={{ scrollMarginTop: ownMargin }}>{month.label}</h2>) : (<Heading level={2} size="h5" id={month.id}>{month.label}</Heading>)}
        <Paragraph tone="secondary">Dana Lee set up Acme for the team. Ben Carter joins next week.</Paragraph>
        <Paragraph tone="secondary">Lists load faster, and a filter stays on when you come back to the page.</Paragraph>
        {entry && month.id === "september" && (<div style={{ paddingTop: "200px" }}>
            <Heading level={3} size="h6" id="filters">Filters stay on</Heading>
          </div>)}
      </section>); })}
  </>);
};
var ScrollTo = function (_a) {
    var id = _a.id;
    useEffect(function () { var _a; return (_a = document.getElementById(id)) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: "start", behavior: "instant" }); }, [id]);
    return null;
};
// One line under the header, at every width. Scrolled to October, so the row is stuck and October is marked
export var Row = {
    tags: ["shell", "!autodocs"],
    render: function () { return (<Bleed>
      <SiteHeader brand={{ href: "/", name: "Acme" }} links={headerLinks}/>
      <PageShell id="main" tabIndex={-1}>
        <div>
          <OnThisPage layout="row" aria-label="Months" items={months}/>
          <Months />
        </div>
      </PageShell>
      <ScrollTo id="october"/>
    </Bleed>); },
};
// With an entry under September, which the row does not draw
var probeItems = __spreadArray(__spreadArray(__spreadArray([], months.slice(0, 3), true), [{ id: "filters", label: "Filters stay on", level: 3 }], false), months.slice(3), true);
var RowProbePage = function (_a) {
    var header = _a.header, jump = _a.jump, scrolledOn = _a.scrolledOn, strict = _a.strict, aside = _a.aside, ownMargin = _a.ownMargin;
    var _b = useState(header === "shown"), hasHeader = _b[0], setHasHeader = _b[1];
    var _c = useState(false), tallHeader = _c[0], setTallHeader = _c[1];
    var _d = useState(true), hasRow = _d[0], setHasRow = _d[1];
    var _e = useState(probeItems), items = _e[0], setItems = _e[1];
    var page = (<Bleed>
      {jump && <JumpToHash scrolledBy={scrolledOn}/>}
      {hasHeader && (<SiteHeader brand={{ href: "/", name: "Acme" }} links={headerLinks} nav={tallHeader ? <div style={{ height: "40px" }}/> : undefined}/>)}
      <PageShell id="main" tabIndex={-1} aside={aside ? "Notes" : undefined}>
        <div>
          {hasRow && <OnThisPage layout="row" aria-label="Months" items={items}/>}
          <Months ownMargin={ownMargin || undefined} entry/>
        </div>
      </PageShell>
      <div style={{ position: "fixed", bottom: 0, right: 0, zIndex: 20 }}>
        <button onClick={function () { return setHasHeader(true); }}>Add header</button>
        <button onClick={function () { return setHasHeader(false); }}>Remove header</button>
        <button onClick={function () { return setTallHeader(true); }}>Grow header</button>
        <button onClick={function () { return setHasRow(false); }}>Remove row</button>
        <button onClick={function () { return setItems(probeItems.slice(0, 3)); }}>Fewer months</button>
      </div>
    </Bleed>);
    return strict ? <React.StrictMode>{page}</React.StrictMode> : page;
};
// For tests/interactions.spec.ts only: the row under a SiteHeader, with four tall months and a short one
export var RowProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    args: { header: "shown", jump: false, scrolledOn: 0, strict: false, aside: false, ownMargin: "" },
    render: function (args) { return <RowProbePage {...args}/>; },
};
// For tests/interactions.spec.ts only: the row inside an element that scrolls, on a page that also has a header
export var RowRootProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <SiteHeader brand={{ href: "/", name: "Acme" }} links={headerLinks}/>
      <div id="pane" style={{ height: "500px", overflowY: "auto" }}>
        <OnThisPage layout="row" aria-label="Months" items={months} root="pane"/>
        <Months />
      </div>
    </Bleed>); },
};
