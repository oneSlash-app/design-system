import React from "react";
import SiteSection from "../components/siteSection";
import SiteHeader from "../components/siteHeader";
import Heading from "../components/heading";
import Paragraph from "../components/paragraph";
var meta = {
    title: "Components/SiteSection",
    component: SiteSection,
    parameters: { layout: "fullscreen" },
};
export default meta;
// The story frame pads its content; a section runs edge to edge, so it takes the padding back
var Bleed = function (_a) {
    var children = _a.children;
    return <div style={{ margin: "-1rem" }}>{children}</div>;
};
var Copy = function () { return (<div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
    <Heading level={2}>Plans that grow with Acme</Heading>
    <Paragraph tone="secondary">Dana Lee sets up the workspace once. Every team gets the same shared plan.</Paragraph>
  </div>); };
export var Open = {
    render: function () { return (<Bleed>
      <SiteSection id="plans">
        <Copy />
      </SiteSection>
    </Bleed>); },
};
export var Panel = {
    render: function () { return (<Bleed>
      <SiteSection frame="panel">
        <Copy />
      </SiteSection>
    </Bleed>); },
};
// Two stacked sections share one rail
export var Rails = {
    render: function () { return (<Bleed>
      <SiteSection frame="rails">
        <Copy />
      </SiteSection>
      <SiteSection frame="rails">
        <Copy />
      </SiteSection>
    </Bleed>); },
};
export var Inverse = {
    render: function () { return (<Bleed>
      <SiteSection>
        <Copy />
      </SiteSection>
      <SiteSection tone="inverse">
        <Copy />
      </SiteSection>
    </Bleed>); },
};
export var GlowSoft = {
    render: function () { return (<Bleed>
      <SiteSection glow="soft">
        <Copy />
      </SiteSection>
    </Bleed>); },
};
export var Rings = {
    render: function () { return (<Bleed>
      <SiteSection glow="rings">
        <Copy />
      </SiteSection>
    </Bleed>); },
};
// The shot is taken before the section scrolls into view, so the children show as the server drew them: all visible
export var Reveal = {
    render: function () { return (<Bleed>
      <SiteSection reveal>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div data-reveal="">
            <Heading level={2}>Plans that grow with Acme</Heading>
          </div>
          <div data-reveal="">
            <Paragraph tone="secondary">Dana Lee sets up the workspace once.</Paragraph>
          </div>
          <div data-reveal="">
            <Paragraph tone="secondary">Every team gets the same shared plan.</Paragraph>
          </div>
        </div>
      </SiteSection>
    </Bleed>); },
};
// A clear bar over a panel: the panel color shows behind the bar and the copy starts below it
export var UnderTheHeader = {
    name: "Under the header",
    render: function () { return (<Bleed>
      <SiteHeader surface="clear" brand={{ href: "/", name: "Acme" }} links={[{ label: "Plans", href: "#plans" }]}/>
      <SiteSection frame="panel" underHeader>
        <Copy />
      </SiteSection>
    </Bleed>); },
};
var tall = { height: 1600 };
// For tests/interactions.spec.ts only: a tall page with the section far down, eight children to reveal,
// a child taller than seven windows, and a sticky child. Pick the props with `&args=glow:soft;reveal:!true` in the story URL.
export var Scrolling = {
    tags: ["!dev", "!autodocs", "test-only"],
    args: { reveal: true, glow: "soft" },
    render: function (args) { return (<Bleed>
      <div style={tall}/>
      <SiteSection {...args} id="far">
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          <div id="stuck" style={{ position: "sticky", top: 40, alignSelf: "start" }}>
            <Heading level={2}>Sticks</Heading>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
            {[1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return (<div key={n} data-reveal="" data-testid={"item-".concat(n)} id={n === 1 ? "list" : undefined} style={{ height: 80 }}>
                <Paragraph>Step {n}</Paragraph>
              </div>); })}
          </div>
        </div>
        <div data-reveal="" data-testid="tall" style={{ height: 6000 }}/>
      </SiteSection>
      <div style={tall}/>
    </Bleed>); },
};
// For tests/interactions.spec.ts only: a reveal section at the top of the page, so its children are in view on load
export var InView = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <SiteSection reveal id="top">
        {[1, 2, 3].map(function (n) { return (<div key={n} data-reveal="" data-testid={"item-".concat(n)} style={{ height: 80 }}>
            <Paragraph>Step {n}</Paragraph>
          </div>); })}
      </SiteSection>
    </Bleed>); },
};
// For tests/interactions.spec.ts only: a reveal section with a reveal section inside it, both below the first screen
export var NestedReveal = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      <div style={tall}/>
      <SiteSection reveal id="outer">
        <div data-reveal="" data-testid="outer-1" style={{ height: 80 }}>
          <Paragraph>Outer</Paragraph>
        </div>
        <SiteSection reveal id="inner">
          {[1, 2].map(function (n) { return (<div key={n} data-reveal="" data-testid={"inner-".concat(n)} style={{ height: 80 }}>
              <Paragraph>Inner {n}</Paragraph>
            </div>); })}
        </SiteSection>
      </SiteSection>
      <div style={tall}/>
    </Bleed>); },
};
// Space inside a section, so the sections are tall enough to scroll past
var Room = function () { return <div style={{ height: 160 }}/>; };
// The middle section turns dark when its top reaches 25% from the window top. The shot is at the top, before it turns.
// Room below lets the tests scroll it past the top
export var ASectionThatTurns = {
    name: "A section that turns",
    render: function () { return (<Bleed>
      <SiteSection id="before">
        <Copy />
        <Room />
      </SiteSection>
      <SiteSection toneTurn id="turns">
        <Copy />
        <Room />
      </SiteSection>
      <SiteSection id="after">
        <Copy />
        <Room />
      </SiteSection>
      {/* Room to scroll the turning section past the top */}
      <div style={tall}/>
    </Bleed>); },
};
var Block = function (_a) {
    var n = _a.n, height = _a.height;
    return (<div data-testid={"block-".concat(n)} style={{ display: "flex", flexDirection: "column", gap: 8, height: height, marginBottom: 24 }}>
    <Heading level={3}>Step {n}</Heading>
    <Paragraph tone="secondary">Dana Lee adds the team, and Acme keeps the plan in one place.</Paragraph>
  </div>);
};
var fadeHeader = <SiteHeader surface="glass" brand={{ href: "/", name: "Acme" }} links={[{ label: "Plans", href: "#plans" }]}/>;
// Blocks blur and fade as they rise under the glass bar. The fade works on each child of the section, so the blocks
// are its children. The shot is at the top, where nothing fades
export var FadeUnderTheHeader = {
    name: "Fade under the header",
    render: function () { return (<Bleed>
      {fadeHeader}
      <SiteSection>
        <Copy />
      </SiteSection>
      <SiteSection fadeUnderHeader>
        {[1, 2, 3, 4, 5].map(function (n) { return (<Block key={n} n={n}/>); })}
      </SiteSection>
    </Bleed>); },
};
// For tests/interactions.spec.ts only: a short block and a block 800px tall, with room below to scroll them under the bar
export var FadeScrolling = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return (<Bleed>
      {fadeHeader}
      <SiteSection>
        <Copy />
      </SiteSection>
      <SiteSection fadeUnderHeader>
        <Block n={1} height={120}/>
        <Block n={2} height={800}/>
      </SiteSection>
      <div style={tall}/>
    </Bleed>); },
};
