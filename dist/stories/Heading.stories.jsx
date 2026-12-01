import React from "react";
import Heading from "../components/heading";
import Button from "../components/button";
var meta = {
    title: "Components/Heading",
    component: Heading,
};
export default meta;
// `level` is the element in the page's outline; `size` is how large it looks
export var Level1 = {
    args: { level: 1, size: "h4", children: "Account settings" },
};
function RefProbeView() {
    var ref = React.useRef(null);
    return (<div>
      <Button size="medium" type="primary" state="enabled" label="Go to step" onClickButton={function () { var _a; return (_a = ref.current) === null || _a === void 0 ? void 0 : _a.focus({ preventScroll: true }); }}/>
      <Heading level={2} tabIndex={-1} ref={ref} className="outline-none">
        Step two
      </Heading>
      <Button size="medium" type="secondary" state="enabled" label="After"/>
    </div>);
}
// For tests/interactions.spec.ts only: a button moves focus to the heading through its ref
export var RefProbe = {
    tags: ["!dev", "!autodocs", "test-only"],
    render: function () { return <RefProbeView />; },
};
// `size="subtitle2"` is the smallest heading. The element still follows `level`.
export var Subtitle2 = {
    args: { level: 4, size: "subtitle2", children: "Notification rules" },
};
