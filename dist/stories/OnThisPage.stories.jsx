import React, { useLayoutEffect } from "react";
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
var JumpToHash = function (_a) {
    var _b = _a.scrolledOn, scrolledOn = _b === void 0 ? false : _b;
    useLayoutEffect(function () {
        var _a;
        var id = decodeURIComponent(window.location.hash.slice(1));
        if (id)
            (_a = document.getElementById(id)) === null || _a === void 0 ? void 0 : _a.scrollIntoView({ block: "start", behavior: "instant" });
        if (scrolledOn)
            window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" });
    }, [scrolledOn]);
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
