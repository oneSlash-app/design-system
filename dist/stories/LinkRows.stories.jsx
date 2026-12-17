import React from "react";
import LinkRows from "../components/linkRows";
import SiteSection from "../components/siteSection";
var meta = {
    title: "Components/LinkRows",
    component: LinkRows,
    parameters: { layout: "fullscreen" },
};
export default meta;
// The story frame pads its content; a section runs edge to edge, so it takes the padding back
var Bleed = function (_a) {
    var children = _a.children;
    return <div style={{ margin: "-1rem" }}>{children}</div>;
};
var items = [
    { label: "See our products", href: "#products" },
    { label: "How we build", href: "#approach" },
    { label: "Get in touch", href: "#contact" },
];
export var Numbered = {
    render: function () { return (<Bleed>
      <SiteSection>
        <LinkRows items={items} aria-label="Page sections"/>
      </SiteSection>
    </Bleed>); },
};
export var WithoutNumbers = {
    name: "Without numbers",
    render: function () { return (<Bleed>
      <SiteSection>
        <LinkRows numbered={false} items={items} aria-label="Page sections"/>
      </SiteSection>
    </Bleed>); },
};
export var WithAnExternalLink = {
    name: "With an external link",
    render: function () { return (<Bleed>
      <SiteSection>
        <LinkRows aria-label="Find Acme" items={[
            { label: "Read the docs", href: "#docs" },
            { label: "Dana Lee on GitHub", href: "https://example.com/dana-lee", external: true },
            { label: "Get in touch", href: "#contact" },
        ]}/>
      </SiteSection>
    </Bleed>); },
};
