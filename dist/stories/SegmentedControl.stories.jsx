import React, { useState } from "react";
import SegmentedControl from "../components/segmentedControl";
var meta = {
    title: "Components/SegmentedControl",
    component: SegmentedControl,
    argTypes: {
        size: { control: "select", options: ["medium", "small", "tiny"] },
        "aria-label": { control: "text" },
        disabled: { control: "boolean" },
    },
    decorators: [function (Story) { return <div style={{ width: 360 }}><Story /></div>; }],
};
export default meta;
var options = [
    { value: "week", label: "Week" },
    { value: "month", label: "Month" },
    { value: "year", label: "Year" },
];
var Wrapper = function (args) {
    var _a = useState(args.value), value = _a[0], setValue = _a[1];
    return <SegmentedControl {...args} value={value} onChange={setValue}/>;
};
export var Default = {
    render: function (args) { return <Wrapper {...args}/>; },
    args: { options: options, value: "month", "aria-label": "Range" },
};
export var Small = {
    render: function (args) { return <Wrapper {...args}/>; },
    args: { options: options, value: "week", "aria-label": "Range", size: "small" },
};
export var Fit = {
    render: function (args) { return <Wrapper {...args}/>; },
    args: { options: options, value: "week", "aria-label": "Range", size: "small", width: "fit" },
};
// Shows its value and takes no press, e.g. a setting only an admin can change
export var Disabled = {
    render: function (args) { return <Wrapper {...args}/>; },
    args: { options: options, value: "month", "aria-label": "Range", size: "small", disabled: true },
};
