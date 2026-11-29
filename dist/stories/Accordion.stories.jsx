import React from "react";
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
// For tests/interactions.spec.ts only: under a sticky SiteHeader with a tall page above and below, so `#faq-refunds` has to scroll
export var DeepLink = {
    tags: ["!dev", "!autodocs", "test-only"],
    parameters: { layout: "fullscreen" },
    decorators: [],
    render: function () { return (<div style={{ margin: "-1rem" }}>
      <SiteHeader brand={{ href: "/", name: "Acme" }} links={[{ label: "Features", href: "#features" }]}/>
      <main id="main" tabIndex={-1} style={{ padding: 16 }}>
        <div style={{ height: 1400 }}>Tall page above</div>
        <Accordion id="faq" items={faq} linkable multiple={false}/>
        <div style={{ height: 1400 }}>Tall page below</div>
      </main>
    </div>); },
};
