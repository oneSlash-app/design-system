import React, { useEffect, useRef, useState } from "react";
import Switch from "../components/switch";
import Paragraph from "../components/paragraph";
var meta = {
    title: "Components/Switch",
    component: Switch,
    argTypes: {
        label: { control: "text" },
        description: { control: "text" },
        checked: { control: "boolean" },
        disabled: { control: "boolean" },
        busy: { control: "boolean" },
        error: { control: "text" },
    },
    decorators: [function (Story) { return <div style={{ width: 360 }}><Story /></div>; }],
};
export default meta;
var SwitchWrapper = function (args) {
    var _a = useState(!!args.checked), checked = _a[0], setChecked = _a[1];
    return <Switch {...args} checked={checked} onChange={setChecked}/>;
};
export var Default = {
    render: function (args) { return <SwitchWrapper {...args}/>; },
    args: { id: "switch-default", label: "Email alerts", checked: true },
};
export var WithDescription = {
    render: function (args) { return <SwitchWrapper {...args}/>; },
    args: {
        id: "switch-description",
        label: "Weekly summary",
        description: "A short email every Monday with last week's activity.",
        checked: false,
    },
};
export var Busy = {
    render: function (args) { return <SwitchWrapper {...args}/>; },
    args: { id: "switch-busy", label: "Email alerts", checked: true, busy: true },
};
export var Error = {
    render: function (args) { return <SwitchWrapper {...args}/>; },
    args: {
        id: "switch-error",
        label: "Email alerts",
        checked: false,
        error: "Could not save. Try again.",
    },
};
export var Disabled = {
    render: function (args) { return <SwitchWrapper {...args}/>; },
    args: { id: "switch-disabled", label: "Email alerts", checked: true, disabled: true },
};
// For tests/interactions.spec.ts: the parent sets `busy`, then keeps the new value or, when `fails`,
// puts `checked` back and sets `error`. The Switch itself stays controlled.
function ProbeBox(_a) {
    var fails = _a.fails;
    var _b = useState(false), checked = _b[0], setChecked = _b[1];
    var _c = useState(false), busy = _c[0], setBusy = _c[1];
    var _d = useState(), error = _d[0], setError = _d[1];
    var _e = useState(0), calls = _e[0], setCalls = _e[1];
    var timer = useRef(undefined);
    useEffect(function () { return function () { return clearTimeout(timer.current); }; }, []);
    var change = function (next) {
        setCalls(function (n) { return n + 1; });
        setError(undefined);
        setBusy(true);
        setChecked(next);
        timer.current = setTimeout(function () {
            setBusy(false);
            if (fails) {
                setChecked(!next);
                setError("Could not save. Try again.");
            }
        }, 300);
    };
    return (<div style={{ width: 360 }}>
      <Switch id="probe-switch" label="Email alerts" checked={checked} busy={busy} error={error} onChange={change}/>
      <Paragraph>
        Calls: <output data-testid="calls">{calls}</output>
      </Paragraph>
    </div>);
}
export var Probe = {
    // For tests/interactions.spec.ts only: hidden from the sidebar and the docs, and skipped by the visual gate
    tags: ["!dev", "!autodocs", "test-only"],
    args: { fails: false },
    render: function (args) { return <ProbeBox {...args}/>; },
};
