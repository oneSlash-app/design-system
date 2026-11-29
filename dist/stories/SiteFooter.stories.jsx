import React from "react";
import SiteFooter from "../components/siteFooter";
var meta = {
    title: "Components/SiteFooter",
    component: SiteFooter,
    parameters: { layout: "fullscreen" },
};
export default meta;
var Bleed = function (_a) {
    var children = _a.children;
    return <div style={{ margin: "-1rem" }}>{children}</div>;
};
var brand = { href: "/", name: "Acme" };
var columns = [
    {
        title: "Product",
        links: [
            { label: "Features", href: "#features" },
            { label: "Pricing", href: "#pricing" },
            { label: "Changelog", href: "#changelog" },
        ],
    },
    {
        title: "Company",
        links: [
            { label: "About", href: "#about" },
            { label: "Careers", href: "#careers" },
            { label: "Contact", href: "#contact" },
        ],
    },
    {
        title: "Resources",
        links: [
            { label: "Documentation", href: "#documentation" },
            { label: "Status", href: "https://status.example.com", external: true },
        ],
    },
    {
        title: "Legal",
        links: [
            { label: "Privacy", href: "#privacy" },
            { label: "Terms of Use", href: "#terms" },
        ],
    },
];
// Also shot at 375px by tests/stories.spec.ts (the "shell" tag): two columns across
export var Columns = {
    tags: ["shell"],
    render: function () { return (<Bleed>
      <SiteFooter brand={brand} columns={columns} legal="© 2026 Acme"/>
    </Bleed>); },
};
export var Simple = {
    tags: ["shell"],
    render: function () { return (<Bleed>
      <SiteFooter links={[
            { label: "Privacy", href: "#privacy" },
            { label: "Terms of Use", href: "#terms" },
            { label: "Status", href: "https://status.example.com", external: true },
            { label: "Contact", href: "#contact" },
        ]} legal="© 2026 Acme"/>
    </Bleed>); },
};
