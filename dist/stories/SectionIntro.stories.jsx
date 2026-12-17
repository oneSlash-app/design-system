import React from "react";
import SectionIntro from "../components/sectionIntro";
import SiteSection from "../components/siteSection";
import SiteHeader from "../components/siteHeader";
import Paragraph from "../components/paragraph";
var meta = {
    title: "Components/SectionIntro",
    component: SectionIntro,
    parameters: { layout: "fullscreen" },
};
export default meta;
// The story frame pads its content; a section runs edge to edge, so it takes the padding back
var Bleed = function (_a) {
    var children = _a.children;
    return <div style={{ margin: "-1rem" }}>{children}</div>;
};
var text = [
    "We envision tools that work for you, not the other way around. Each Acme product solves one problem well.",
    "No bloat and no dark patterns. Dana Lee started Acme in 2020 to build clean design that respects your time.",
];
var more = text.map(function (t) { return (<Paragraph key={t} tone="secondary">
    {t}
  </Paragraph>); });
export var Beside = {
    render: function () { return (<Bleed>
      <SiteSection>
        <SectionIntro layout="beside" nameStyle="pill" name="About us" statement="Acme is a small studio that builds focused apps and agents.">
          {more}
        </SectionIntro>
      </SiteSection>
    </Bleed>); },
};
export var CenteredWithAQuietLine = {
    name: "Centered with a quiet line",
    render: function () { return (<Bleed>
      <SiteSection>
        <SectionIntro layout="centered" name="Our approach" statement="Acme builds tools that stay out of the way." quiet="Fewer settings. More done."/>
      </SiteSection>
    </Bleed>); },
};
export var PillName = {
    name: "Pill name",
    render: function () { return (<Bleed>
      <SiteSection>
        <SectionIntro nameStyle="pill" name="Our approach" statement="Acme builds tools that stay out of the way.">
          {more}
        </SectionIntro>
      </SiteSection>
    </Bleed>); },
};
export var RisingStatement = {
    name: "Rising statement",
    render: function () { return (<Bleed>
      <SiteSection>
        <SectionIntro name="Our approach" statement={["Less noise.", "More done."]} titleMotion="rise"/>
      </SiteSection>
    </Bleed>); },
};
// A tall section under a bar: the name sticks below the bar while the words scroll past. Shot for the look and driven by tests/interactions.spec.ts.
export var BesideInAGlowingSection = {
    name: "Beside in a glowing section",
    render: function () { return (<Bleed>
      <SiteHeader surface="clear" brand={{ href: "/", name: "Acme" }} links={[{ label: "Apps", href: "#apps" }]}/>
      <SiteSection frame="panel" glow="soft">
        <SectionIntro layout="beside" nameStyle="pill" name="About us" statement="Acme is a small studio that builds focused apps and agents.">
          {more}
          {more}
          {more}
          {more}
          {more}
        </SectionIntro>
      </SiteSection>
    </Bleed>); },
};
