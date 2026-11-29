import React, { useState } from "react";
import Calendar from "../components/calendar";
var meta = {
    title: "Components/Calendar",
    component: Calendar,
};
export default meta;
function InlineBox() {
    var _a = useState("2026-11-16"), value = _a[0], setValue = _a[1];
    return <Calendar id="start" aria-label="Start date" value={value} onChange={setValue} min="2026-11-03" max="2026-11-27"/>;
}
// On the page, not in a Popover. Days before Nov 3 and after Nov 27 cannot be picked.
export var Inline = {
    render: function () { return <InlineBox />; },
};
