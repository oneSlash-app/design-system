import React, { useLayoutEffect, useState } from "react";
import Accordion from "../components/accordion";
import SiteHeader from "../components/siteHeader";
import Paragraph from "../components/paragraph";
var meta = {
    title: "Components/Accordion",
    component: Accordion,
    argTypes: {
        multiple: { control: "boolean" },
        headingLevel: { control: "select", options: [2, 3, 4] },
        linkable: { control: "boolean" },
    },
    decorators: [function (Story) { return <div style={{ width: 560, maxWidth: "100%" }}><Story /></div>; }],
};
export default meta;
var faq = [
    {
        id: "plans",
        title: "What is the difference between the plans?",
        content: <Paragraph>Free is for trying Acme with a small team. Pro and Business add members, storage and AI agent responses.</Paragraph>,
    },
    {
        id: "refunds",
        title: "Can I get a refund?",
        content: <Paragraph>Write to hello@acme.example within 14 days of a charge and we will return it.</Paragraph>,
    },
    {
        id: "members",
        title: "How do I add a member?",
        content: <Paragraph>Open Settings, then Members, and send an invite by email. They join when they accept.</Paragraph>,
    },
    {
        id: "export",
        title: "Can I export my data?",
        content: <Paragraph>Yes. Settings has an Export button that sends a file to your email.</Paragraph>,
    },
];
export var Faq = {
    args: { id: "accordion-faq", items: faq, defaultOpen: ["plans"] },
};
export var OneOpen = {
    args: { id: "accordion-one-open", items: faq, multiple: false, defaultOpen: ["refunds"] },
};
export var Single = {
    args: { id: "accordion-single", items: faq.slice(0, 1) },
};
// Does what the browser does on a server-rendered page: jump to the #hash before any effect runs, so before the
// SiteHeader has set --os-header-offset. With scrolledOn the person then scrolls on, far from the heading.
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
var Page = function (_a) {
    var scrolledOn = _a.scrolledOn, jump = _a.jump;
    return (<div style={{ margin: "-1rem" }}>
    <SiteHeader brand={{ href: "/", name: "Acme" }} links={[{ label: "Features", href: "#features" }]}/>
    <main id="main" tabIndex={-1} style={{ padding: 16 }}>
      <div style={{ height: 1400 }}>Tall page above</div>
      <Accordion id="faq" items={faq} linkable multiple={false}/>
      <div style={{ height: 1400 }}>Tall page below</div>
    </main>
    {jump && <JumpToHash scrolledOn={scrolledOn}/>}
  </div>);
};
// For tests/interactions.spec.ts only: under a sticky SiteHeader with a tall page above and below, so `#faq-refunds` has to scroll
export var DeepLink = {
    tags: ["!dev", "!autodocs", "test-only"],
    parameters: { layout: "fullscreen" },
    decorators: [],
    render: function () { return <Page />; },
};
// For tests/interactions.spec.ts only: the browser's own jump to the #hash happens first, as on a server-rendered page
export var DeepLinkJumped = {
    tags: ["!dev", "!autodocs", "test-only"],
    parameters: { layout: "fullscreen" },
    decorators: [],
    render: function () { return <Page jump/>; },
};
// For tests/interactions.spec.ts only: jumped, then scrolled to the end of the page (a restored scroll position)
export var DeepLinkScrolledOn = {
    tags: ["!dev", "!autodocs", "test-only"],
    parameters: { layout: "fullscreen" },
    decorators: [],
    render: function () { return <Page jump scrolledOn/>; },
};
var reviews = [
    { id: "security", title: "Security", preview: "The new route checks the session but not the workspace, so any signed-in person can read it.", text: "Check that the person belongs to the workspace before you return the file." },
    { id: "design", title: "Design", preview: "The empty state has no action. Add a Button that starts the first export.", text: "Add a Button that starts the first export." },
];
// A closed item shows one line of its panel; an open item leaves secondTitle off
function PreviewBox() {
    var _a = useState(["security"]), open = _a[0], setOpen = _a[1];
    return (<Accordion id="accordion-second-title" open={open} onOpenChange={setOpen} items={reviews.map(function (review) { return ({
            id: review.id,
            title: review.title,
            secondTitle: open.includes(review.id) ? undefined : review.preview,
            content: <Paragraph>{review.text}</Paragraph>,
        }); })}/>);
}
export var SecondTitle = {
    render: function () { return <PreviewBox />; },
};
