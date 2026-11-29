import React, { useEffect, useState } from "react";
import SiteHeader from "../components/siteHeader";
import Button from "../components/button";
import Paragraph from "../components/paragraph";
var meta = {
    title: "Components/SiteHeader",
    component: SiteHeader,
    parameters: { layout: "fullscreen" },
};
export default meta;
// The story frame pads its content; a site header is the top of a page, so it takes the padding back
var Bleed = function (_a) {
    var children = _a.children;
    return <div style={{ margin: "-1rem" }}>{children}</div>;
};
// A square mark for Acme, inline so the story needs no network
var logo = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='28' viewBox='0 0 96 28'%3E%3Crect width='28' height='28' rx='7' fill='%23336' /%3E%3Ctext x='36' y='21' font-family='sans-serif' font-size='18' font-weight='700' fill='%23336'%3EAcme%3C/text%3E%3C/svg%3E";
var brand = { href: "/", name: "Acme", src: logo, width: 96, height: 28 };
var links = [
    { label: "Features", href: "#features", current: true },
    { label: "Pricing", href: "#pricing" },
    { label: "Documentation", href: "#documentation" },
    { label: "Changelog", href: "#changelog" },
    { label: "Company", href: "#company" },
];
// Log In is secondary: in the menu below md. Sign Up is the main action: in the bar at every width.
var actions = <Button size="medium" type="tertiary" state="enabled" label="Log In" href="#log-in"/>;
var phoneAction = <Button size="medium" type="primary" state="enabled" label="Sign Up" href="#sign-up"/>;
var longLinks = [
    { label: "Product Features", href: "#features", current: true },
    { label: "Pricing and Plans", href: "#pricing" },
    { label: "Documentation", href: "#documentation" },
    { label: "Release Changelog", href: "#changelog" },
    { label: "About the Company", href: "#company" },
];
var Page = function () { return (<div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}>
    <Paragraph tone="secondary">Ship the launch plan this week. Ben Carter has the new screens.</Paragraph>
  </div>); };
// Also shot at 375px by tests/stories.spec.ts (the "shell" tag): the brand, Menu and one action in the bar
export var Links = {
    tags: ["shell"],
    render: function () { return (<Bleed>
      <SiteHeader brand={brand} links={links} actions={actions} phoneAction={phoneAction}/>
      <Page />
    </Bleed>); },
};
// Opens the menu once the page is up, so the story shows it
var OpenMenu = function (_a) {
    var children = _a.children;
    useEffect(function () {
        var _a;
        (_a = document.querySelector('button[aria-label="Menu"]')) === null || _a === void 0 ? void 0 : _a.click();
    }, []);
    return <>{children}</>;
};
// Shot at 375px only (the "phone" tag): the menu open, with the links and the other action
export var Phone = {
    tags: ["phone"],
    render: function () { return (<Bleed>
      <OpenMenu>
        <SiteHeader brand={brand} links={links} actions={actions} phoneAction={phoneAction}/>
        <Page />
      </OpenMenu>
    </Bleed>); },
};
// Shot at 768px only (the "tablet" tag): the full bar from md, with long labels
export var LongLabels = {
    tags: ["tablet"],
    render: function () { return (<Bleed>
      <SiteHeader brand={brand} links={longLinks} actions={actions} phoneAction={phoneAction}/>
      <Page />
    </Bleed>); },
};
// For tests/interactions.spec.ts only: five links with long labels and two actions, checked at 375px and 768px
export var Probe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <SiteHeader brand={brand} links={longLinks} actions={actions} phoneAction={phoneAction}/>
      <main id="main" tabIndex={-1}>
        <Page />
      </main>
    </Bleed>); },
};
// For tests/interactions.spec.ts only: a Button that removes the header, so the test sees --os-header-offset go with it
export var UnmountProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function Render() {
        var _a = useState(true), shown = _a[0], setShown = _a[1];
        return (<Bleed>
        {shown && <SiteHeader brand={brand} links={links}/>}
        <Button size="medium" type="secondary" state="enabled" label="Remove Header" onClickButton={function () { return setShown(false); }}/>
      </Bleed>);
    },
};
