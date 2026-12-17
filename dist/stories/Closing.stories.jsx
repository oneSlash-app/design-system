import React from "react";
import Closing from "../components/closing";
import SiteSection from "../components/siteSection";
import Button from "../components/button";
var meta = {
    title: "Components/Closing",
    component: Closing,
    parameters: { layout: "fullscreen" },
};
export default meta;
var actions = (<>
    <Button size="large" type="primary" state="enabled" label="Sign Up" href="#sign-up"/>
    <Button size="large" type="secondary" state="enabled" label="See How It Works" href="#how-it-works"/>
  </>);
var base = {
    title: "Bring your team and its agent together",
    lead: "Start on Free with 3 members, and add people when you need them.",
    actions: actions,
};
// A plain mark for the story: a decorative picture, so it has an empty alt
var mark = (<img alt="" width={48} height={48} src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Crect width='48' height='48' rx='12' fill='%23888'/%3E%3C/svg%3E"/>);
// The story frame pads its content; a section runs edge to edge, so it takes the padding back
var Bleed = function (_a) {
    var children = _a.children;
    return <div style={{ margin: "-1rem" }}>{children}</div>;
};
export var Band = {
    render: function () { return (<div style={{ padding: 16 }}>
      <Closing {...base}/>
    </div>); },
};
export var Centered = {
    render: function () { return (<div style={{ padding: 16 }}>
      <Closing {...base} layout="centered"/>
    </div>); },
};
export var CenteredWithMarkAndNote = {
    render: function () { return (<div style={{ padding: 16 }}>
      <Closing {...base} layout="centered" mark={mark} note="No card needed."/>
    </div>); },
};
export var CenteredInSection = {
    render: function () { return (<Bleed>
      <SiteSection glow="soft">
        <Closing {...base} layout="centered" mark={mark} note="No card needed."/>
      </SiteSection>
    </Bleed>); },
};
