import React, { useState } from "react";
import useAutoAdvance from "../components/useAutoAdvance";
import Button from "../components/button";
import Surface from "../components/surface";
import Paragraph from "../components/paragraph";
var steps = ["Connect", "Invite", "Ship"];
// For tests/interactions.spec.ts: three steps that move on a timer. 'Pause'/'Play' sits outside the held area,
// as it does in a demo; pointer over or focus inside the Surface holds the timer.
// 'Dismiss' takes itself away, so a test can remove the element that has focus.
function ProbeBox(_a) {
    var interval = _a.interval, paused = _a.paused, _b = _a.count, count = _b === void 0 ? steps.length : _b;
    var _c = useAutoAdvance(count, { interval: interval, paused: paused }), index = _c.index, setIndex = _c.setIndex, playing = _c.playing, toggle = _c.toggle, holdProps = _c.holdProps;
    var _d = useState(false), dismissed = _d[0], setDismissed = _d[1];
    return (<div style={{ width: 360 }}>
      <Button size="small" type="secondary" state="enabled" label={playing ? "Pause" : "Play"} onClickButton={toggle}/>
      <div data-testid="held" {...holdProps}>
        <Surface padding="small">
          {steps.slice(0, count).map(function (s, i) { return (<Button key={s} size="small" type="tertiary" state={i === index ? "selected" : "enabled"} label={s} onClickButton={function () { return setIndex(i); }}/>); })}
          {!dismissed && <Button size="small" type="tertiary" state="enabled" label="Dismiss" onClickButton={function () { return setDismissed(true); }}/>}
        </Surface>
      </div>
      <Paragraph>
        Step: <output data-testid="step">{index}</output>
      </Paragraph>
    </div>);
}
// 'Remove' takes the probe away, so a test can check that no timer is left behind
function Holder(args) {
    var _a = useState(true), shown = _a[0], setShown = _a[1];
    return (<>
      {shown && <ProbeBox {...args}/>}
      <Button size="small" type="secondary" state="enabled" label="Remove" onClickButton={function () { return setShown(false); }}/>
    </>);
}
var meta = {
    title: "Hooks/useAutoAdvance",
    tags: ["!dev", "!autodocs", "test-only"],
};
export default meta;
export var Probe = {
    args: { interval: 6000, paused: false, count: 3 },
    render: function (args) { return <Holder {...args}/>; },
};
